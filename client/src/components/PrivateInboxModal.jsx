import { useState, useEffect, useRef } from 'react';
import {
  Dialog, Box, Typography, Avatar, List, ListItem, ListItemAvatar,
  ListItemText, TextField, IconButton, CircularProgress, Badge, Tooltip
} from '@mui/material';
import { Send, ArrowBack, Image as ImageIcon, Close } from '@mui/icons-material';
import { privateApi } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { usePrivateChatStore } from '../store/chatStore';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { getRankInfo } from '../constants/ranks';
import RankIcon from './RankIcon';
import { getMediaUrl } from '../utils/media.js';

dayjs.extend(relativeTime);

export default function PrivateInboxModal({ open, onClose, initialTargetUser = null, onOpenProfile }) {
  const { user } = useAuthStore();
  const { conversations, privateTyping, setConversationMessages, markConvRead } = usePrivateChatStore();
  const { sendPrivate, sendPrivateTyping } = useSocket();

  const [view, setView] = useState('list');
  const [inboxList, setInboxList] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [file, setFile] = useState(null);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [loadingConv, setLoadingConv] = useState(false);

  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);

  // ── Derived: active conversation messages from store ─────────────────────
  const partnerId = activePartner?._id || activePartner?.userId || activePartner?.partnerId;
  const storeConv = partnerId ? conversations[partnerId] : null;
  const messages = storeConv?.messages || [];

  // ── Auto-scroll to bottom ─────────────────────────────────────────────────
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // ── Open / load on modal open ─────────────────────────────────────────────
  useEffect(() => {
    if (open) {
      if (initialTargetUser) {
        openConversation(initialTargetUser);
      } else {
        loadInbox();
      }
    }
  }, [open, initialTargetUser]);

  // ── Mark conversation as active so new messages update it ────────────────
  useEffect(() => {
    if (partnerId) {
      usePrivateChatStore.getState().setActiveConv(partnerId);
      markConvRead(partnerId);
    }
    return () => {
      usePrivateChatStore.getState().setActiveConv(null);
    };
  }, [partnerId]);

  const loadInbox = async () => {
    setView('list');
    setActivePartner(null);
    setLoadingInbox(true);
    try {
      const res = await privateApi.getInbox();
      setInboxList(res.data.conversations);
    } catch {
      toast.error('Failed to load inbox');
    } finally {
      setLoadingInbox(false);
    }
  };

  const openConversation = async (partner) => {
    const pid = partner._id || partner.userId || partner.partnerId;
    setActivePartner(partner);
    setView('chat');
    setLoadingConv(true);
    try {
      const res = await privateApi.getConversation(pid);
      setConversationMessages(pid, res.data.messages);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoadingConv(false);
    }
  };

  const handleTyping = (e) => {
    setMessageText(e.target.value);
    if (!partnerId) return;
    sendPrivateTyping(partnerId, true);
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => sendPrivateTyping(partnerId, false), 2000);
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if ((!messageText.trim() && !file) || !partnerId) return;

    if (file) {
      try {
        const fd = new FormData();
        fd.append('image', file);
        const res = await privateApi.uploadImage(fd);
        sendPrivate(partnerId, messageText.trim(), res.data.uploadId, true);
        setFile(null);
        setMessageText('');
      } catch {
        toast.error('Failed to send image');
      }
    } else {
      sendPrivate(partnerId, messageText.trim());
      setMessageText('');
    }
    sendPrivateTyping(partnerId, false);
    clearTimeout(typingTimerRef.current);
  };

  // ── Typing indicator ──────────────────────────────────────────────────────
  const isPartnerTyping = partnerId && privateTyping[partnerId];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        backdrop: {
          sx: {
            background: 'rgba(5, 5, 12, 0.78)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          },
        },
      }}
      PaperProps={{
        sx: {
          background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.94) 0%, rgba(14, 14, 22, 0.97) 100%)',
          backdropFilter: 'blur(32px) saturate(200%)',
          WebkitBackdropFilter: 'blur(32px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.5), 0 24px 70px -10px rgba(0, 0, 0, 0.85)',
          height: { xs: '90vh', sm: '82vh' },
          display: 'flex',
          flexDirection: 'column',
          borderRadius: { xs: '22px', sm: '26px' },
          color: '#fff',
          overflow: 'hidden',
          m: { xs: 1.5, sm: 2 },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.6,
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.2,
          flexShrink: 0,
        }}
      >
        {view === 'chat' ? (
          <>
            <IconButton
              onClick={loadInbox}
              size="small"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                background: 'rgba(255, 255, 255, 0.08)',
                mr: 0.5,
                '&:hover': { background: 'rgba(255, 255, 255, 0.16)' },
              }}
            >
              <ArrowBack sx={{ fontSize: 18 }} />
            </IconButton>
            <Box
              sx={{ position: 'relative', cursor: 'pointer' }}
              onClick={() => onOpenProfile && onOpenProfile(activePartner)}
            >
              <Avatar
                src={activePartner?.avatar ? getMediaUrl(activePartner.avatar) : undefined}
                sx={{
                  width: 36,
                  height: 36,
                  border: `2px solid ${getRankInfo(activePartner?.rank).color}`,
                  boxShadow: `0 0 10px ${getRankInfo(activePartner?.rank).color}50`,
                }}
              >
                {activePartner?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box
                sx={{
                  position: 'absolute',
                  bottom: -1,
                  right: -1,
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#22c55e',
                  border: '2px solid #0f0f17',
                  boxShadow: '0 0 6px #22c55e',
                }}
              />
            </Box>
            <Box>
              <Typography
                variant="body2"
                fontWeight={700}
                sx={{
                  color: getRankInfo(activePartner?.rank).color,
                  lineHeight: 1.2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6,
                  fontSize: '0.9rem',
                }}
              >
                <RankIcon rank={activePartner?.rank} size={18} /> {activePartner?.username}
              </Typography>
              {isPartnerTyping ? (
                <Typography variant="caption" sx={{ color: '#818cf8', fontSize: '0.68rem', fontWeight: 600 }}>
                  typing...
                </Typography>
              ) : (
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.68rem' }}>
                  Private Channel
                </Typography>
              )}
            </Box>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(168, 85, 247, 0.2))',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography sx={{ fontSize: '1rem', lineHeight: 1 }}>💬</Typography>
            </Box>
            <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#fff', fontSize: '0.95rem' }}>
              Private Inbox
            </Typography>
          </Box>
        )}
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: 'rgba(255, 255, 255, 0.7)',
            background: 'rgba(255, 255, 255, 0.08)',
            ml: 'auto',
            '&:hover': { background: 'rgba(255, 255, 255, 0.16)', color: '#fff' },
          }}
        >
          <Close sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* Content */}
      {view === 'list' ? (
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          {loadingInbox ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <CircularProgress sx={{ color: '#818cf8' }} />
            </Box>
          ) : inboxList.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '20px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography sx={{ fontSize: '1.8rem' }}>💌</Typography>
              </Box>
              <Typography color="rgba(255,255,255,0.7)" fontWeight={600}>
                No messages yet
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)', maxWidth: 260 }}>
                Click on any user profile in chat or feed to start a 1-on-1 private conversation.
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 1 }}>
              {inboxList.map((cov) => {
                const rankInfo = getRankInfo(cov.partner?.rank);
                return (
                  <ListItem
                    key={cov.partnerId}
                    button
                    onClick={() => openConversation({ ...cov.partner, _id: cov.partnerId })}
                    sx={{
                      borderRadius: '16px',
                      mb: 0.8,
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: 'rgba(255, 255, 255, 0.08)',
                        borderColor: 'rgba(99, 102, 241, 0.3)',
                        transform: 'translateX(3px)',
                      },
                      py: 1.4,
                      px: 2,
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        color="error"
                        badgeContent={cov.unreadCount}
                        max={99}
                        sx={{
                          '& .MuiBadge-badge': {
                            boxShadow: '0 0 10px rgba(239,68,68,0.7)',
                            fontWeight: 700,
                          },
                        }}
                      >
                        <Avatar
                          src={cov.partner?.avatar ? getMediaUrl(cov.partner.avatar) : undefined}
                          sx={{
                            border: `2px solid ${rankInfo.color}`,
                            boxShadow: `0 0 10px ${rankInfo.color}35`,
                          }}
                        >
                          {cov.partner?.username?.[0]?.toUpperCase()}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                          <Typography
                            variant="body2"
                            fontWeight={cov.unreadCount > 0 ? 800 : 600}
                            sx={{ color: rankInfo.color, display: 'flex', alignItems: 'center', gap: 0.6, fontSize: '0.88rem' }}
                          >
                            <RankIcon rank={cov.partner?.rank} size={18} /> {cov.partner?.username}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)', maxWidth: 260, display: 'block', mt: 0.2 }} noWrap>
                          {cov.lastMessage?.hasFile ? '📷 Image attachment' : cov.lastMessage?.content}
                        </Typography>
                      }
                    />
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.7rem' }}>
                      {dayjs(cov.lastMessage?.createdAt).fromNow(true)}
                    </Typography>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>
      ) : (
        <>
          {/* Messages Area */}
          <Box
            ref={scrollRef}
            sx={{
              flex: 1,
              overflowY: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.2,
              '&::-webkit-scrollbar': { width: '4px' },
              '&::-webkit-scrollbar-thumb': { background: 'rgba(255, 255, 255, 0.15)', borderRadius: '4px' },
            }}
          >
            {loadingConv ? (
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress sx={{ color: '#818cf8' }} />
              </Box>
            ) : messages.length === 0 ? (
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 1 }}>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontWeight: 600 }} variant="body2">
                  No messages yet
                </Typography>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.4)' }} variant="caption">
                  Say hello and break the ice! 👋
                </Typography>
              </Box>
            ) : (
              messages.map((msg) => {
                const fromId = (msg.from?._id || msg.from)?.toString();
                const isOwn = fromId === user?._id?.toString();
                const rankInfo = getRankInfo(msg.from?.rank);
                return (
                  <Box
                    key={msg._id}
                    sx={{
                      display: 'flex',
                      gap: 1,
                      flexDirection: isOwn ? 'row-reverse' : 'row',
                      alignItems: 'flex-end',
                    }}
                  >
                    {!isOwn && (
                      <Avatar
                        src={msg.from?.avatar ? getMediaUrl(msg.from.avatar) : undefined}
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: 12,
                          cursor: 'pointer',
                          border: `1.5px solid ${rankInfo.color}`,
                          boxShadow: `0 0 8px ${rankInfo.color}35`,
                          flexShrink: 0,
                        }}
                        onClick={() => onOpenProfile && onOpenProfile(msg.from)}
                      >
                        {msg.from?.username?.[0]?.toUpperCase()}
                      </Avatar>
                    )}
                    <Box sx={{ maxWidth: '75%' }}>
                      {msg.hasFile && msg.fileId && (
                        <Box sx={{ mb: 0.6, borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                          <img
                            src={getMediaUrl(msg.fileId.url || msg.fileId.fileName)}
                            src={getMediaUrl(typeof msg.fileId === 'object' ? (msg.fileId.url || msg.fileId.fileName) : msg.fileId)}
                            alt="attachment"
                            style={{ maxWidth: 240, maxHeight: 240, display: 'block', objectFit: 'contain' }}
                          />
                        </Box>
                      )}
                      {msg.content && (
                        <Box
                          sx={{
                            px: 1.8,
                            py: 1.1,
                            borderRadius: isOwn ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                            background: isOwn
                              ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.95), rgba(168, 85, 247, 0.95))'
                              : 'rgba(255, 255, 255, 0.07)',
                            backdropFilter: 'blur(16px)',
                            border: `1px solid ${isOwn ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)'}`,
                            boxShadow: isOwn
                              ? 'inset 0 1px 1px rgba(255,255,255,0.35), 0 4px 16px rgba(99,102,241,0.35)'
                              : 'inset 0 1px 1px rgba(255,255,255,0.1), 0 2px 8px rgba(0,0,0,0.3)',
                            color: '#fff',
                            wordBreak: 'break-word',
                          }}
                        >
                          <Typography variant="body2" sx={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
                            {msg.content}
                          </Typography>
                        </Box>
                      )}
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          textAlign: isOwn ? 'right' : 'left',
                          mt: 0.4,
                          fontSize: '0.65rem',
                          color: 'rgba(255, 255, 255, 0.4)',
                        }}
                      >
                        {dayjs(msg.createdAt).format('h:mm A')}
                      </Typography>
                    </Box>
                  </Box>
                );
              })
            )}

            {/* Typing indicator */}
            {isPartnerTyping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1, py: 0.5 }}>
                <Typography variant="caption" sx={{ color: '#818cf8', fontStyle: 'italic', fontSize: '0.75rem' }}>
                  {activePartner?.username} is typing...
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.4 }}>
                  {[0, 1, 2].map((i) => (
                    <Box
                      key={i}
                      sx={{
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: '#818cf8',
                        animation: 'pulse 1s ease-in-out infinite',
                        animationDelay: `${i * 0.2}s`,
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>

          {/* Image preview */}
          {file && (
            <Box
              sx={{
                px: 2,
                py: 0.8,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                background: 'rgba(255, 255, 255, 0.04)',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <ImageIcon sx={{ fontSize: 18, color: '#818cf8' }} />
              <Typography variant="caption" color="#fff" sx={{ flex: 1, fontWeight: 600 }} noWrap>
                {file.name}
              </Typography>
              <IconButton size="small" onClick={() => setFile(null)} sx={{ color: '#f87171', p: 0.3 }}>
                <Close sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          )}

          {/* Input */}
          <Box
            component="form"
            onSubmit={handleSend}
            sx={{
              p: 1.5,
              background: 'rgba(255, 255, 255, 0.02)',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              gap: 1,
              alignItems: 'center',
              flexShrink: 0,
              pb: 'max(12px, env(safe-area-inset-bottom, 12px))',
            }}
          >
            <Tooltip title="Send image">
              <IconButton
                size="small"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  borderRadius: '12px',
                  p: 1,
                  '&:hover': { color: '#818cf8', background: 'rgba(99, 102, 241, 0.15)' },
                }}
              >
                <ImageIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <input
              type="file"
              ref={fileInputRef}
              hidden
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <TextField
              fullWidth
              size="small"
              placeholder="Type a private message..."
              value={messageText}
              onChange={handleTyping}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              multiline
              maxRows={3}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(255, 255, 255, 0.06)',
                  borderRadius: '16px',
                  fontSize: '0.85rem',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  '& fieldset': { border: 'none' },
                  '&:hover': { border: '1px solid rgba(255, 255, 255, 0.22)' },
                  '&.Mui-focused': { border: '1px solid #6366f1', boxShadow: '0 0 12px rgba(99,102,241,0.25)' },
                },
              }}
            />
            <IconButton
              type="submit"
              disabled={!messageText.trim() && !file}
              sx={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: 'white',
                borderRadius: '14px',
                width: 40,
                height: 40,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
                '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' },
                '&:disabled': { opacity: 0.35, color: 'rgba(255,255,255,0.4)' },
              }}
            >
              <Send sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </>
      )}
    </Dialog>
  );
}
