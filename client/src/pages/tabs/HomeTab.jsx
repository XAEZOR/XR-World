import { useState, useRef, useCallback } from 'react';
import { Box, Typography, Avatar, Divider, Button, IconButton, TextField, CircularProgress, Chip } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { getSocket, useSocket } from '../../hooks/useSocket';
import { chatApi } from '../../api/client';
import { getRankInfo } from '../../constants/ranks';
import RankIcon from '../../components/RankIcon';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { getMediaUrl } from '../../utils/media.js';


dayjs.extend(relativeTime);

const IconWrapper = ({ icon, size, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} {...props} />;
};

const FavouriteIcon = (p) => <IconWrapper icon={HugeIcons.FavouriteIcon} {...p} />;
const CommentIcon = (p) => <IconWrapper icon={HugeIcons.Comment01Icon} {...p} />;
const Cancel01Icon = (p) => <IconWrapper icon={HugeIcons.Cancel01Icon} {...p} />;
const Image01Icon = (p) => <IconWrapper icon={HugeIcons.Image01Icon} {...p} />;

function RankBadge({ rank, size = 20 }) {
  if (rank == null) return null;
  return <RankIcon rank={rank} size={size} />;
}

function StatusDot({ status }) {
  const cls = ['', 'online-dot', 'away-dot', 'busy-dot', 'offline-dot'][status] || 'offline-dot';
  return <span className={cls} style={{ flexShrink: 0 }} />;
}

function TypingIndicator({ typingUsers }) {
  const names = Object.values(typingUsers).map((u) => u.username);
  if (!names.length) return null;
  const text = names.length === 1
    ? `${names[0]} is typing`
    : names.length === 2
    ? `${names[0]} and ${names[1]} are typing`
    : 'Several people are typing';
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.5, height: 24 }}>
      <Box sx={{ display: 'flex', gap: 0.4 }}>
        {[0, 1, 2].map((i) => <span key={i} className="typing-dot" />)}
      </Box>
      <Typography variant="caption" color="text.secondary">{text}</Typography>
    </Box>
  );
}

function MessageItem({ msg, isOwn, onDelete, canDelete }) {
  const [hover, setHover] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const { user } = useAuthStore();
  const isSystem = msg.type === 'action__message';
  const rankInfo = getRankInfo(msg.userId?.rank);

  const handleLike = () => {
    useChatStore.getState().updateMessage(msg._id, {
      likes: msg.likes?.includes(user?._id)
        ? msg.likes.filter((id) => id !== user?._id)
        : [...(msg.likes || []), user?._id],
    });
    getSocket()?.emit('like_message', { roomId: msg.roomId, messageId: msg._id });
  };

  const handleReply = (text) => {
    getSocket()?.emit('reply_message', { roomId: msg.roomId, messageId: msg._id, content: text }, (res) => {
      if (res?.error) toast.error(res.error);
    });
  };

  const isLiked = msg.likes?.includes(user?._id);

  if (isSystem) {
    return (
      <Box sx={{ textAlign: 'center', py: 0.3 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {msg.content}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      className="chat-msg"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      sx={{
        display: 'flex', flexDirection: 'column',
        position: 'relative',
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.07) 0%, rgba(15, 23, 42, 0.6) 45%, rgba(99, 102, 241, 0.05) 100%)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        border: msg.userId?.chatBubble === 'cyber-neon' ? '1px solid rgba(6, 182, 212, 0.45)' :
                msg.userId?.chatBubble === 'obsidian-purple' ? '1px solid rgba(168, 85, 247, 0.45)' :
                msg.userId?.chatBubble === 'matrix-terminal' ? '1px solid rgba(34, 197, 94, 0.5)' :
                msg.userId?.chatBubble === 'solar-gold' ? '1px solid rgba(234, 179, 8, 0.5)' :
                '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: 3.5,
        boxShadow: msg.userId?.chatBubble === 'cyber-neon' ? '0 0 20px rgba(6, 182, 212, 0.2), inset 0 1px 1px rgba(6, 182, 212, 0.2)' :
                   msg.userId?.chatBubble === 'obsidian-purple' ? '0 0 20px rgba(168, 85, 247, 0.2), inset 0 1px 1px rgba(168, 85, 247, 0.2)' :
                   msg.userId?.chatBubble === 'matrix-terminal' ? '0 0 20px rgba(34, 197, 94, 0.2), inset 0 1px 1px rgba(34, 197, 94, 0.2)' :
                   msg.userId?.chatBubble === 'solar-gold' ? '0 0 22px rgba(234, 179, 8, 0.25), inset 0 1px 1px rgba(234, 179, 8, 0.2)' :
                   '0 8px 28px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.18)',
        mb: 2, width: '100%',
        p: { xs: 1.8, sm: 2.2 },
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': {
          borderColor: 'rgba(255, 255, 255, 0.25)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Avatar
          src={msg.userId?.avatar ? getMediaUrl(msg.userId.avatar) : undefined}
          sx={{ width: 40, height: 40, cursor: 'pointer' }}
          onClick={(e) => msg.onAvatarClick && msg.onAvatarClick(e, msg.userId)}
        >
          {msg.userId?.username?.[0]?.toUpperCase()}
        </Avatar>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
            <Typography variant="body2" fontWeight={700} sx={{ color: msg.userId?.usernameColor || rankInfo.color }}>
              <RankBadge rank={msg.userId?.rank} /> {msg.userId?.username}
            </Typography>
            {msg.userId?.equippedBadge && (
              <Chip
                label={msg.userId.equippedBadge}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  background: 'rgba(99, 102, 241, 0.16)',
                  border: '1px solid rgba(99, 102, 241, 0.35)',
                  color: '#a5b4fc',
                }}
              />
            )}
          </Box>
          <Typography variant="caption" color="text.secondary">
            {dayjs(msg.createdAt).format('HH:mm')}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 1.5 }}>
        <Typography variant="body1" sx={{ color: 'var(--text-primary)', wordBreak: 'break-word', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
          {msg.content}
        </Typography>
      </Box>

      {msg.hasFile && (msg.fileId || msg.aiImageUrl) && (
        <Box sx={{ borderRadius: 1, overflow: 'hidden', mb: 1.5, width: '100%' }}>
          <img src={msg.aiImageUrl ? msg.aiImageUrl : getMediaUrl(msg.fileId.url || msg.fileId.fileName)} alt="attachment" style={{ width: '100%', maxHeight: 400, objectFit: 'contain', display: 'block', background: 'var(--bg-900)' }} />
        </Box>
      )}

      <Divider sx={{ mb: 1, borderColor: 'var(--border)' }} />
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          startIcon={<FavouriteIcon size={18} variant={msg.likes?.includes(user?._id) ? "solid" : "stroke"} style={{ color: msg.likes?.includes(user?._id) ? '#f43f5e' : 'inherit' }} />}
          onClick={handleLike}
          sx={{ flex: 1, color: msg.likes?.includes(user?._id) ? '#f43f5e' : 'var(--text-secondary)', textTransform: 'none', fontWeight: 600, '&:hover': { background: 'var(--bg-700)' } }}
        >
          Like {msg.likes?.length > 0 && `(${msg.likes.length})`}
        </Button>
        <Button
          startIcon={<CommentIcon size={18} />}
          onClick={() => setShowReplies(!showReplies)}
          sx={{ flex: 1, color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600, '&:hover': { background: 'var(--bg-700)' } }}
        >
          Comment {msg.replies?.length > 0 && `(${msg.replies.length})`}
        </Button>
      </Box>

      {showReplies && (
        <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
          <Divider sx={{ mb: 0.5, borderColor: 'var(--border)' }} />
          {msg.replies?.map((reply, i) => {
            const replyRank = getRankInfo(reply.author?.rank);
            return (
              <Box key={i} sx={{ display: 'flex', gap: 1, p: 1, borderRadius: 2 }}>
                <Avatar src={reply.author?.avatar ? getMediaUrl(reply.author.avatar) : undefined} sx={{ width: 28, height: 28, fontSize: 12 }}>
                  {reply.author?.username?.[0]?.toUpperCase()}
                </Avatar>
                <Box sx={{ background: 'var(--bg-700)', borderRadius: 4, px: 2, py: 1 }}>
                  <Typography variant="caption" fontWeight={700} sx={{ color: replyRank.color }}>
                    <RankBadge rank={reply.author?.rank} size={18} /> {reply.author?.username}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'var(--text-primary)', fontSize: '0.85rem', lineHeight: 1.3 }}>
                    {reply.content}
                  </Typography>
                </Box>
              </Box>
            );
          })}
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Avatar src={user?.avatar ? getMediaUrl(user.avatar) : undefined} sx={{ width: 28, height: 28, fontSize: 12 }}>
              {user?.username?.[0]?.toUpperCase()}
            </Avatar>
            <TextField
              fullWidth size="small" placeholder="Write a comment..."
              value={replyText} onChange={(e) => setReplyText(e.target.value)}
              sx={{ '.MuiOutlinedInput-root': { background: 'var(--bg-700)', color: 'var(--text-primary)', borderRadius: 5, fontSize: '0.8rem', '& fieldset': { border: 'none' } } }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && replyText.trim()) {
                  handleReply(replyText.trim());
                  setReplyText('');
                }
              }}
            />
          </Box>
        </Box>
      )}

      {hover && canDelete && (
        <IconButton
          size="small" onClick={() => onDelete(msg._id)}
          sx={{ position: 'absolute', right: 8, top: 8, color: '#ef4444', opacity: 0.7, '&:hover': { opacity: 1 } }}
        >
          <Cancel01Icon size={14} />
        </IconButton>
      )}
    </Box>
  );
}

function MessageList({ roomId, onUserClick }) {
  const { messages, hasMoreHistory, isLoadingHistory } = useChatStore();
  const { user } = useAuthStore();
  const listRef = useRef(null);

  const handleDelete = async (messageId) => {
    try {
      await chatApi.delete(messageId);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not delete message');
    }
  };

  const canDelete = (msg) => {
    if (!user) return false;
    if (user.rank >= 8) return true;
    const isOwn = msg.userId?._id === user._id;
    return isOwn && Date.now() - new Date(msg.createdAt).getTime() < 120000;
  };

  return (
    <Box
      ref={listRef}
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        py: 1,
        px: 1,
      }}
    >
      <AnimatePresence initial={false}>
        {[...messages]
          .reverse()
          .map((msg) => (
          <motion.div
            key={msg._id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <MessageItem
              msg={{ ...msg, onAvatarClick: onUserClick }}
              isOwn={msg.userId?._id === user?._id}
              onDelete={handleDelete}
              canDelete={canDelete(msg)}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {isLoadingHistory && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={24} sx={{ color: 'var(--brand)' }} />
        </Box>
      )}
      {hasMoreHistory && !isLoadingHistory && messages.length >= 10 && (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant="body2" color="text.secondary">Scroll down to load older messages...</Typography>
        </Box>
      )}
    </Box>
  );
}

function MessageInput({ roomId }) {
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const { sendMessage, sendTyping } = useSocket();
  const typingRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleTyping = (e) => {
    setText(e.target.value);
    sendTyping(roomId, true);
    clearTimeout(typingRef.current);
    typingRef.current = setTimeout(() => sendTyping(roomId, false), 1500);
  };

  const clearWait = () => {
    setText('');
    setFile(null);
    setSending(false);
  }

  const handleSend = async (e) => {
    e?.preventDefault();
    const content = text.trim();
    if ((!content && !file) || sending) return;
    setSending(true);
    sendTyping(roomId, false);

    if (file) {
       try {
         const fd = new FormData();
         fd.append('image', file);
         fd.append('roomId', roomId);
         const res = await chatApi.uploadImage(fd);
         sendMessage(roomId, content, 'public__message', res.data.uploadId, true);
         clearWait();
       } catch (err) {
         toast.error('Failed to post image');
         setSending(false);
       }
    } else {
       sendMessage(roomId, content, 'public__message');
       clearWait();
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSend}
      sx={{
        display: 'flex', flexDirection: 'column', px: { xs: 1.8, sm: 2.2 }, py: 1.8,
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.09) 0%, rgba(15, 23, 42, 0.65) 50%, rgba(99, 102, 241, 0.08) 100%)',
        backdropFilter: 'blur(24px) saturate(190%)',
        WebkitBackdropFilter: 'blur(24px) saturate(190%)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: 3.5,
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
        mb: 2, width: '100%',
        transition: 'all 0.25s ease',
      }}
    >
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
        <Avatar src={user?.avatar ? getMediaUrl(user.avatar) : undefined} sx={{ width: 40, height: 40, border: '1.5px solid rgba(255, 255, 255, 0.2)' }}>
          {user?.username?.[0]?.toUpperCase()}
        </Avatar>
        <TextField
          fullWidth
          multiline maxRows={4}
          value={text}
          onChange={handleTyping}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
          }}
          placeholder={`What's on your mind, ${user?.username}?`}
          variant="outlined"
          size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.07)',
              backdropFilter: 'blur(12px)',
              fontSize: '0.92rem',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              '& fieldset': { border: 'none' },
              '&.Mui-focused': {
                border: '1px solid #818cf8',
                boxShadow: '0 0 14px rgba(99, 102, 241, 0.35)',
              }
            },
            '& .MuiInputBase-input::placeholder': { color: 'rgba(255, 255, 255, 0.5)', opacity: 1 }
          }}
        />
      </Box>

      {file && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5, p: 1, background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255, 255, 255, 0.14)', borderRadius: 2, alignSelf: 'flex-start' }}>
          <Image01Icon size={16} style={{ color: '#818cf8' }} />
          <Typography variant="caption" color="var(--text-primary)">{file.name}</Typography>
          <IconButton size="small" onClick={() => setFile(null)} sx={{ p: 0.5, color: '#f87171' }}><Cancel01Icon size={14}/></IconButton>
        </Box>
      )}

      <Divider sx={{ my: 1.5, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<Image01Icon size={18} style={{ color: '#4ade80' }} />}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              textTransform: 'none', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 600,
              borderRadius: 2, px: 1.5,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              '&:hover': { background: 'rgba(255, 255, 255, 0.12)', color: '#ffffff' }
            }}
          >
            Photo/Video
          </Button>
          <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
        </Box>
        <Button
          type="submit"
          variant="contained"
          disabled={(!text.trim() && !file) || sending}
          sx={{
            background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
            boxShadow: '0 4px 16px rgba(99, 102, 241, 0.45)',
            color: '#fff',
            textTransform: 'none', fontWeight: 600, borderRadius: 2,
            px: 3, py: 0.8,
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #6d28d9 100%)',
              boxShadow: '0 6px 20px rgba(99, 102, 241, 0.6)',
            },
            '&:disabled': { opacity: 0.45, background: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.4)' },
          }}
        >
          {sending ? <CircularProgress size={18} color="inherit" /> : 'Post'}
        </Button>
      </Box>
    </Box>
  );
}

export default function HomeTab({ onUserClick }) {
  const { currentRoom, typingUsers, hasMoreHistory, isLoadingHistory, historyOldestCursor, prependHistory } = useChatStore();

  const loadOlder = async () => {
    if (!hasMoreHistory || isLoadingHistory || !currentRoom?._id || !historyOldestCursor) return;
    useChatStore.setState({ isLoadingHistory: true });
    try {
      const res = await chatApi.history(currentRoom._id, { limit: 30, before: historyOldestCursor });
      const older = res.data.messages;
      prependHistory(older, res.data.hasMore, older[0]?.createdAt ?? null);
    } catch {
      useChatStore.setState({ isLoadingHistory: false });
    }
  };

  const handleScroll = useCallback((e) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    
    if (nearBottom && hasMoreHistory && !isLoadingHistory) {
      loadOlder();
    }
  }, [hasMoreHistory, isLoadingHistory, currentRoom, historyOldestCursor]);

  if (currentRoom) {
    return (
      <Box 
        onScroll={handleScroll}
        sx={{ width: '100%', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 2, minHeight: 0 }}
      >
        <Box sx={{ width: '100%', maxWidth: 680, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <MessageInput roomId={currentRoom._id} />
          <MessageList roomId={currentRoom._id} onUserClick={onUserClick} />
          <TypingIndicator typingUsers={typingUsers} />
        </Box>
      </Box>
    );
  } else {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 3 }}>
        <img src="/hlogo.png" alt="XRworld" style={{ height: 64, opacity: 0.15 }} />
        <Typography variant="h6" color="text.secondary" fontWeight={600}>Welcome to XRworld</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.5 }}>
          ← Select a room from the sidebar to get started
        </Typography>
      </Box>
    );
  }
}
