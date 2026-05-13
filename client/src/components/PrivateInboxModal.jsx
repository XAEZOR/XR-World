import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog, Box, Typography, Avatar, List, ListItem, ListItemAvatar,
  ListItemText, TextField, IconButton, Divider, CircularProgress, Badge, Tooltip
} from '@mui/material';
import { Send, ArrowBack, Image as ImageIcon, Close } from '@mui/icons-material';
import { privateApi } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { usePrivateChatStore } from '../store/chatStore';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import { getRankInfo } from '../constants/ranks';
import { useThemeStore } from '../store/themeStore';
import RankIcon from './RankIcon';
import { getMediaUrl } from '../utils/media.js';


export default function PrivateInboxModal({ open, onClose, initialTargetUser = null, onOpenProfile }) {
  const { user } = useAuthStore();
  const { conversations, privateTyping, setConversationMessages, markConvRead } = usePrivateChatStore();
  const { sendPrivate, sendPrivateTyping } = useSocket();
  const { theme } = useThemeStore();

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
      PaperProps={{ sx: { background: 'var(--bg-800)', height: '82vh', display: 'flex', flexDirection: 'column', borderRadius: 2, color: 'var(--text-primary)' } }}
    >
      {/* Header */}
      <Box sx={{ px: 2, py: 1.5, background: 'var(--bg-900)', display: 'flex', alignItems: 'center', gap: 1, borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {view === 'chat' ? (
          <>
            <IconButton onClick={loadInbox} size="small" sx={{ color: '#a1a1aa', mr: 0.5 }}>
              <ArrowBack sx={{ fontSize: 18 }} />
            </IconButton>
            <Box sx={{ position: 'relative', cursor: 'pointer' }}
              onClick={() => onOpenProfile && onOpenProfile(activePartner)}>
              <Avatar
                src={activePartner?.avatar ? getMediaUrl(activePartner.avatar) : undefined}
                sx={{ width: 32, height: 32, border: `2px solid ${getRankInfo(activePartner?.rank).color}` }}
              >
                {activePartner?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ position: 'absolute', bottom: -1, right: -1, width: 9, height: 9, borderRadius: '50%', background: '#22c55e', border: '1px solid #111113' }} />
            </Box>
            <Box>
              <Typography variant="body2" fontWeight={700} sx={{ color: getRankInfo(activePartner?.rank).color, lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <RankIcon rank={activePartner?.rank} size={18} /> {activePartner?.username}
              </Typography>
              {isPartnerTyping && (
                <Typography variant="caption" sx={{ color: '#6366f1', fontSize: '0.65rem' }}>
                  typing...
                </Typography>
              )}
            </Box>
          </>
        ) : (
          <Typography variant="subtitle1" fontWeight={700} color="var(--text-primary)">💬 Private Inbox</Typography>
        )}
        <IconButton onClick={onClose} size="small" sx={{ color: '#a1a1aa', ml: 'auto' }}>
          <Close sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* Content */}
      {view === 'list' ? (
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          {loadingInbox ? (
            <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
          ) : inboxList.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No messages yet.</Typography>
              <Typography variant="caption" color="text.secondary">Click a user's avatar in the chat to start a conversation.</Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {inboxList.map((cov) => {
                const rankInfo = getRankInfo(cov.partner?.rank);
                return (
                  <ListItem
                    key={cov.partnerId}
                    button
                    onClick={() => openConversation({ ...cov.partner, _id: cov.partnerId })}
                    sx={{ borderBottom: '1px solid var(--border)', '&:hover': { background: 'var(--bg-700)' }, py: 1.5 }}
                  >
                    <ListItemAvatar>
                      <Badge color="error" badgeContent={cov.unreadCount} max={99}>
                        <Avatar
                          src={cov.partner?.avatar ? getMediaUrl(cov.partner.avatar) : undefined}
                          sx={{ border: `2px solid ${rankInfo.color}` }}
                        >
                          {cov.partner?.username?.[0]?.toUpperCase()}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography variant="body2" fontWeight={cov.unreadCount > 0 ? 800 : 500}
                            sx={{ color: rankInfo.color, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <RankIcon rank={cov.partner?.rank} size={18} /> {cov.partner?.username}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 260 }}>
                          {cov.lastMessage?.hasFile ? '📷 Image' : cov.lastMessage?.content}
                        </Typography>
                      }
                    />
                    <Typography variant="caption" color="text.secondary">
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
          {/* Messages area */}
          <Box ref={scrollRef} sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {loadingConv ? (
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
              </Box>
            ) : messages.length === 0 ? (
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 1 }}>
                <Typography color="text.secondary" variant="body2">No messages yet</Typography>
                <Typography color="text.secondary" variant="caption">Say hello! 👋</Typography>
              </Box>
            ) : (
              messages.map((msg) => {
                const fromId = (msg.from?._id || msg.from)?.toString();
                const isOwn = fromId === user?._id?.toString();
                const rankInfo = getRankInfo(msg.from?.rank);
                return (
                  <Box key={msg._id} sx={{
                    display: 'flex', gap: 1, flexDirection: isOwn ? 'row-reverse' : 'row', alignItems: 'flex-end'
                  }}>
                    {!isOwn && (
                      <Avatar
                        src={msg.from?.avatar ? getMediaUrl(msg.from.avatar) : undefined}
                        sx={{ width: 26, height: 26, fontSize: 11, cursor: 'pointer', border: `1px solid ${rankInfo.color}`, flexShrink: 0 }}
                        onClick={() => onOpenProfile && onOpenProfile(msg.from)}
                      >
                        {msg.from?.username?.[0]?.toUpperCase()}
                      </Avatar>
                    )}
                    <Box sx={{ maxWidth: '72%' }}>
                      {msg.hasFile && msg.fileId && (
                        <Box sx={{ mb: 0.5, borderRadius: 2, overflow: 'hidden' }}>
                          <img
                            src={getMediaUrl(msg.fileId.url || msg.fileId.fileName)}
                            alt="attachment"
                            style={{ maxWidth: 240, maxHeight: 240, display: 'block', objectFit: 'contain', borderRadius: 8 }}
                          />
                        </Box>
                      )}
                      {msg.content && (
                        <Box sx={{
                          px: 1.5, py: 1, borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                          background: isOwn
                            ? (theme === 'whatsapp' ? 'var(--bg-600)' : 'linear-gradient(135deg, #6366f1, #4f46e5)')
                            : 'var(--bg-700)',
                          color: isOwn
                            ? (theme === 'whatsapp' ? 'var(--text-primary)' : 'white')
                            : 'var(--text-primary)',
                          wordBreak: 'break-word',
                          border: theme === 'whatsapp' ? '1px solid rgba(0,0,0,0.05)' : 'none',
                          boxShadow: theme === 'whatsapp' ? '0 1px 0.5px rgba(0,0,0,0.13)' : 'none'
                        }}>
                          <Typography variant="body2" sx={{ fontSize: '0.875rem', lineHeight: 1.5 }}>
                            {msg.content}
                          </Typography>
                        </Box>
                      )}
                      <Typography variant="caption" color="text.secondary"
                        sx={{ display: 'block', textAlign: isOwn ? 'right' : 'left', mt: 0.3, fontSize: '0.65rem' }}>
                        {dayjs(msg.createdAt).format('h:mm A')}
                      </Typography>
                    </Box>
                  </Box>
                );
              })
            )}
            {/* Typing indicator */}
            {isPartnerTyping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1 }}>
                <Typography variant="caption" sx={{ color: '#6366f1', fontStyle: 'italic' }}>
                  {activePartner?.username} is typing...
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.3 }}>
                  {[0, 1, 2].map((i) => (
                    <Box key={i} sx={{
                      width: 5, height: 5, borderRadius: '50%', background: '#6366f1',
                      animation: 'pulse 1s ease-in-out infinite',
                      animationDelay: `${i * 0.2}s`,
                    }} />
                  ))}
                </Box>
              </Box>
            )}
          </Box>

          {/* Image preview */}
          {file && (
            <Box sx={{ px: 2, py: 0.5, display: 'flex', alignItems: 'center', gap: 1, background: 'var(--bg-900)', borderTop: '1px solid var(--border)' }}>
              <ImageIcon sx={{ fontSize: 16, color: '#6366f1' }} />
              <Typography variant="caption" color="var(--text-primary)" sx={{ flex: 1 }} noWrap>{file.name}</Typography>
              <IconButton size="small" onClick={() => setFile(null)} sx={{ color: '#ef4444', p: 0.25 }}>
                <Close sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          )}

          {/* Input */}
          <Box component="form" onSubmit={handleSend}
            sx={{ p: 1.5, background: 'var(--bg-900)', borderTop: '1px solid var(--border)', display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
            <Tooltip title="Send image">
              <IconButton size="small" onClick={() => fileInputRef.current?.click()}
                sx={{ color: '#a1a1aa', '&:hover': { color: '#6366f1' } }}>
                <ImageIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <input type="file" ref={fileInputRef} hidden accept="image/*"
              onChange={(e) => setFile(e.target.files[0])} />
            <TextField
              fullWidth size="small" placeholder="Type a message..."
              value={messageText}
              onChange={handleTyping}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
              multiline maxRows={3}
              sx={{ '.MuiOutlinedInput-root': { background: 'var(--bg-700)', borderRadius: 2, fontSize: '0.875rem', color: 'var(--text-primary)' } }}
            />
            <IconButton
              type="submit"
              disabled={!messageText.trim() && !file}
              sx={{
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: 'white', borderRadius: 2, width: 36, height: 36,
                '&:hover': { background: 'linear-gradient(135deg, #818cf8, #6366f1)' },
                '&:disabled': { opacity: 0.4 },
              }}
            >
              <Send sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </>
      )}
    </Dialog>
  );
}
