import { useState, useEffect, useRef, useCallback } from 'react';
import { getRankInfo, RANK_GROUPS } from '../constants/ranks';
import { getSocket } from '../hooks/useSocket';
import {
  Box, List, ListItem, ListItemButton, ListItemText, ListItemAvatar,
  Avatar, Typography, TextField, IconButton, Badge, Chip, Tooltip,
  Divider, CircularProgress, Button, Tabs, Tab,
  Menu, MenuItem, Popover,
} from '@mui/material';
import {
  Send, Add, Lock, Logout, AdminPanelSettings,
  Menu as MenuIcon, Close, Settings,
  FavoriteBorder, Favorite, ChatBubbleOutline, Image as ImageIcon,
  Notifications, NotificationsNone, CheckCircle, PersonAdd, DoneAll,
  Search, MoreHoriz,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useChatStore, usePrivateChatStore } from '../store/chatStore';
import { useNotificationStore } from '../store/notificationStore';
import { useSocket } from '../hooks/useSocket';
import { roomApi, chatApi, userApi, notificationApi, friendApi, privateApi } from '../api/client';
import { useNavigate } from 'react-router-dom';
import UserContextMenu from '../components/UserContextMenu';
import MegaProfileModal from '../components/MegaProfileModal';
import PrivateInboxModal from '../components/PrivateInboxModal';

dayjs.extend(relativeTime);

// ─── Helper: rank badge ───────────────────────────────────────────────────────
function RankBadge({ rank }) {
  if (rank == null) return null;
  const info = getRankInfo(rank);
  const isStaff = rank >= 8;
  if (!isStaff) return null;
  return (
    <Chip
      label={`${info.emoji} ${info.label}`}
      size="small"
      sx={{
        height: 16, fontSize: '0.6rem', fontWeight: 700,
        color: info.color, borderColor: info.color,
        mr: 0.5, px: 0.2, background: `${info.color}18`,
      }}
      variant="outlined"
    />
  );
}

// ─── Online dot ────────────────────────────────────────────────────────────────
function StatusDot({ status }) {
  const cls = ['', 'online-dot', 'away-dot', 'busy-dot', 'offline-dot'][status] || 'offline-dot';
  return <span className={cls} style={{ flexShrink: 0 }} />;
}

// ─── Typing indicator ──────────────────────────────────────────────────────────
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
  // IMPORTANT: Use getSocket() singleton, NOT useSocket() hook
  // Calling useSocket() inside MessageItem caused StrictMode to tear down listeners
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
        background: 'var(--bg-800)',
        borderRadius: 2,
        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
        mb: 2, width: '100%',
        p: 2
      }}
    >
      {/* Header: Avatar, Name, Time */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Avatar
          src={msg.userId?.avatar ? `/uploads/${msg.userId.avatar}` : undefined}
          sx={{ width: 40, height: 40, cursor: 'pointer' }}
          onClick={(e) => msg.onAvatarClick && msg.onAvatarClick(e, msg.userId)}
        >
          {msg.userId?.username?.[0]?.toUpperCase()}
        </Avatar>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography variant="body2" fontWeight={700} sx={{ color: msg.userId?.usernameColor || rankInfo.color }}>
              {rankInfo.emoji} {msg.userId?.username}
            </Typography>
            <RankBadge rank={msg.userId?.rank} />
          </Box>
          <Typography variant="caption" color="text.secondary">
            {dayjs(msg.createdAt).format('HH:mm')}
          </Typography>
        </Box>
      </Box>

      {/* Content */}
      <Box sx={{ mb: 1.5 }}>
        <Typography variant="body1" sx={{ color: 'var(--text-primary)', wordBreak: 'break-word', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
          {msg.content}
        </Typography>
      </Box>

      {/* Image Attachment */}
      {msg.hasFile && msg.fileId && (
        <Box sx={{ borderRadius: 1, overflow: 'hidden', mb: 1.5, width: '100%' }}>
          <img src={`/uploads/${msg.fileId.fileName}`} alt="attachment" style={{ width: '100%', maxHeight: 400, objectFit: 'contain', display: 'block', background: 'var(--bg-900)' }} />
        </Box>
      )}

      {/* Footer / Social Actions */}
      <Divider sx={{ mb: 1, borderColor: 'var(--border)' }} />
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          startIcon={msg.likes?.includes(user?._id) ? <Favorite sx={{ color: '#f43f5e' }} /> : <FavoriteBorder />}
          onClick={handleLike}
          sx={{ flex: 1, color: msg.likes?.includes(user?._id) ? '#f43f5e' : 'var(--text-secondary)', textTransform: 'none', fontWeight: 600, '&:hover': { background: 'var(--bg-700)' } }}
        >
          Like {msg.likes?.length > 0 && `(${msg.likes.length})`}
        </Button>
        <Button
          startIcon={<ChatBubbleOutline />}
          onClick={() => setShowReplies(!showReplies)}
          sx={{ flex: 1, color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600, '&:hover': { background: 'var(--bg-700)' } }}
        >
          Comment {msg.replies?.length > 0 && `(${msg.replies.length})`}
        </Button>
      </Box>

      {/* Thread Replies */}
      {showReplies && (
        <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
          <Divider sx={{ mb: 0.5, borderColor: 'var(--border)' }} />
          {msg.replies?.map((reply, i) => {
            const replyRank = getRankInfo(reply.author?.rank);
            return (
              <Box key={i} sx={{ display: 'flex', gap: 1, p: 1, borderRadius: 2 }}>
                <Avatar src={reply.author?.avatar ? `/uploads/${reply.author.avatar}` : undefined} sx={{ width: 28, height: 28, fontSize: 12 }}>
                  {reply.author?.username?.[0]?.toUpperCase()}
                </Avatar>
                <Box sx={{ background: 'var(--bg-700)', borderRadius: 4, px: 2, py: 1 }}>
                  <Typography variant="caption" fontWeight={700} sx={{ color: replyRank.color }}>
                    {replyRank.emoji} {reply.author?.username}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'var(--text-primary)', fontSize: '0.85rem', lineHeight: 1.3 }}>
                    {reply.content}
                  </Typography>
                </Box>
              </Box>
            );
          })}
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Avatar src={user?.avatar ? `/uploads/${user.avatar}` : undefined} sx={{ width: 28, height: 28, fontSize: 12 }}>
              {user?.username?.[0]?.toUpperCase()}
            </Avatar>
            <TextField
              fullWidth size="small" placeholder="Write a comment..."
              value={replyText} onChange={(e) => setReplyText(e.target.value)}
              sx={{ '.MuiOutlinedInput-root': { background: 'var(--bg-700)', borderRadius: 5, fontSize: '0.8rem', '& fieldset': { border: 'none' } } }}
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
          <Close sx={{ fontSize: 14 }} />
        </IconButton>
      )}
    </Box>
  );
}

// ─── Message List ──────────────────────────────────────────────────────────────
function MessageList({ roomId, onUserClick }) {
  const { messages, hasMoreHistory, historyOldestCursor, isLoadingHistory } = useChatStore();
  const { prependHistory } = useChatStore();
  const { user } = useAuthStore();
  const listRef = useRef(null);

  // Detect if user scrolled down to load older messages
  const handleScroll = useCallback((e) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    
    // Load older messages when scrolled to the bottom (since newest are at top)
    if (nearBottom && hasMoreHistory && !isLoadingHistory) {
      loadOlder();
    }
  }, [hasMoreHistory, isLoadingHistory]);

  const loadOlder = async () => {
    if (!hasMoreHistory || isLoadingHistory || !roomId || !historyOldestCursor) return;
    useChatStore.setState({ isLoadingHistory: true });
    try {
      const list = listRef.current;
      const prevHeight = list?.scrollHeight || 0;
      const res = await chatApi.history(roomId, { limit: 30, before: historyOldestCursor });
      const older = res.data.messages;
      prependHistory(
        older,
        res.data.hasMore,
        older[0]?.createdAt ?? null
      );
    } catch {
      useChatStore.setState({ isLoadingHistory: false });
    }
  };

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
      onScroll={handleScroll}
      sx={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        py: 1,
        px: 1, // Padding for feed shadow
      }}
    >
      <AnimatePresence initial={false}>
        {[...messages].reverse().map((msg) => (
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
      {hasMoreHistory && !isLoadingHistory && (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Button variant="outlined" size="small" onClick={loadOlder} sx={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
            Load more
          </Button>
        </Box>
      )}
    </Box>
  );
}

// ─── Message Input ──────────────────────────────────────────────────────────────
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
         const res = await chatApi.uploadImage(fd); // We'll add this to chatApi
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
        display: 'flex', flexDirection: 'column', px: 2, py: 1.5,
        background: 'var(--bg-800)',
        borderRadius: 2,
        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
        mb: 2, width: '100%'
      }}
    >
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
        <Avatar src={user?.avatar ? `/uploads/${user.avatar}` : undefined} sx={{ width: 40, height: 40 }}>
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
              borderRadius: 5,
              background: 'var(--bg-700)',
              fontSize: '0.95rem',
              color: 'var(--text-primary)',
              '& fieldset': { border: 'none' }
            },
          }}
        />
      </Box>

      {file && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5, p: 1, background: 'var(--bg-700)', borderRadius: 1, alignSelf: 'flex-start' }}>
          <ImageIcon sx={{ fontSize: 16, color: 'var(--text-secondary)' }} />
          <Typography variant="caption" color="var(--text-primary)">{file.name}</Typography>
          <IconButton size="small" onClick={() => setFile(null)} sx={{ p: 0.5, color: '#ef4444' }}><Close sx={{ fontSize: 14 }}/></IconButton>
        </Box>
      )}

      <Divider sx={{ my: 1.5, borderColor: 'var(--border)' }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<ImageIcon sx={{ color: '#45bd62' }} />}
            onClick={() => fileInputRef.current?.click()}
            sx={{ textTransform: 'none', color: 'var(--text-secondary)', fontWeight: 600, '&:hover': { background: 'var(--bg-700)' } }}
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
            background: 'var(--brand)',
            color: '#fff',
            textTransform: 'none', fontWeight: 600, borderRadius: 1.5,
            px: 3,
            '&:hover': { background: 'var(--brand-hover)' },
            '&:disabled': { opacity: 0.5, background: 'var(--bg-600)', color: 'var(--text-secondary)' },
          }}
        >
          {sending ? <CircularProgress size={20} color="inherit" /> : 'Post'}
        </Button>
      </Box>
    </Box>
  );
}

// ─── Room List ──────────────────────────────────────────────────────────────────
function RoomList({ onJoin }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentRoom } = useChatStore();

  useEffect(() => {
    roomApi.list().then((r) => { setRooms(r.data.rooms); setLoading(false); });
  }, []);

  return (
    <Box sx={{ flex: 1, overflowY: 'auto' }}>
      <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 1 }}>
          ROOMS
        </Typography>
      </Box>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}>
          <CircularProgress size={20} />
        </Box>
      ) : (
        <List dense disablePadding>
          {rooms.map((room) => (
            <ListItemButton
              key={room._id}
              selected={currentRoom?._id === room._id}
              onClick={() => onJoin(room)}
              sx={{
                mx: 1, borderRadius: 1.5, mb: 0.2,
                '&.Mui-selected': { background: 'var(--bg-700)', '&:hover': { background: 'var(--bg-600)' } },
                '&:hover': { background: 'var(--bg-700)' },
              }}
            >
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography variant="body2" fontWeight={currentRoom?._id === room._id ? 600 : 400}>
                      # {room.name}
                    </Typography>
                    {room.hasPassword && <Lock sx={{ fontSize: 12, color: 'text.secondary' }} />}
                  </Box>
                }
                secondary={room.description || undefined}
                secondaryTypographyProps={{ noWrap: true, fontSize: '0.7rem' }}
              />
            </ListItemButton>
          ))}
        </List>
      )}
    </Box>
  );
}

// ─── User List Panel ───────────────────────────────────────────────────────────
function UserPanel({ onUserClick }) {
  const { userList, offlineUserList } = useChatStore();
  const uniqueUsersMap = new Map();
  userList.forEach((u) => uniqueUsersMap.set(u.userId, u));
  const online = Array.from(uniqueUsersMap.values());

  // Group online users by rank tier
  const grouped = RANK_GROUPS.map((grp) => ({
    ...grp,
    users: online.filter((u) => grp.ranks.includes(u.rank)),
  })).filter((grp) => grp.users.length > 0);

  // Offline: from socket recentOffline response, exclude anyone who's online
  const onlineIds = new Set(online.map((u) => u.userId?.toString()));
  const offlineUsers = (offlineUserList || []).filter((u) => !onlineIds.has(u.userId?.toString()));

  const UserRow = ({ u }) => {
    const info = getRankInfo(u.rank);
    return (
      <Box
        onClick={(e) => onUserClick && onUserClick(e, u)}
        sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.4, cursor: 'pointer', borderRadius: 1, mx: 0.5, '&:hover': { background: 'var(--bg-700)' } }}
      >
        <Box sx={{ position: 'relative', flexShrink: 0 }}>
          <Avatar src={u.avatar ? `/uploads/${u.avatar}` : undefined}
            sx={{ width: 26, height: 26, fontSize: 10, border: `1px solid ${info.color}44` }}>
            {u.username?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ position: 'absolute', bottom: -1, right: -1 }}>
            <StatusDot status={u.status} />
          </Box>
        </Box>
        <Box minWidth={0}>
          <Typography variant="caption" noWrap
            sx={{ display: 'block', fontWeight: 500, color: info.color, fontSize: '0.75rem' }}>
            {info.emoji} {u.username}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ width: { xs: 190, md: 280 }, background: 'transparent', overflowY: 'auto', flexShrink: 0, display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', pt: 2, pb: 2 }}>
      <Box sx={{ px: 2, pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" fontWeight={600} color="text.secondary">
          Contacts
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton size="small" sx={{ p: 0.5 }}><Search sx={{ fontSize: 16, color: 'text.secondary' }}/></IconButton>
          <IconButton size="small" sx={{ p: 0.5 }}><MoreHoriz sx={{ fontSize: 16, color: 'text.secondary' }}/></IconButton>
        </Box>
      </Box>

      {grouped.length === 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ px: 2, display: 'block' }}>
          No users online
        </Typography>
      )}
      {grouped.map((grp) => (
        <Box key={grp.key}>
          <Typography variant="caption" fontWeight={700} color="text.secondary"
            sx={{ px: 2, pt: 1, pb: 0.5, display: 'block', letterSpacing: 0.5, fontSize: '0.65rem', textTransform: 'uppercase' }}>
            {grp.label} — {grp.users.length}
          </Typography>
          {grp.users.map((u) => <UserRow key={u.socketId || u.userId} u={u} />)}
        </Box>
      ))}

      {offlineUsers.length > 0 && (
        <Box>
          <Typography variant="caption" fontWeight={700} color="text.disabled"
            sx={{ px: 1.5, pt: 1.5, pb: 0.5, display: 'block', letterSpacing: 0.8, fontSize: '0.6rem', textTransform: 'uppercase' }}>
            OFFLINE — {offlineUsers.length}
          </Typography>
          {offlineUsers.map((u) => {
            const info = getRankInfo(u.rank);
            return (
              <Box key={u.userId}
                onClick={(e) => onUserClick && onUserClick(e, u)}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.4, cursor: 'pointer', borderRadius: 1, mx: 0.5, opacity: 0.38, '&:hover': { opacity: 0.6, background: 'var(--bg-700)' } }}>
                <Avatar src={u.avatar ? `/uploads/${u.avatar}` : undefined}
                  sx={{ width: 26, height: 26, fontSize: 10, filter: 'grayscale(100%)' }}>
                  {u.username?.[0]?.toUpperCase()}
                </Avatar>
                <Typography variant="caption" noWrap sx={{ color: '#52525b', fontSize: '0.75rem' }}>
                  {info.emoji} {u.username}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}


// ─── Create Room Dialog ────────────────────────────────────────────────────────
function CreateRoomDialog({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '', password: '', access: '0' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await roomApi.create(form);
      toast.success(`Room "${res.data.room.name}" created!`);
      onCreated(res.data.room);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;
  return (
    <Box
      sx={{
        position: 'fixed', inset: 0, zIndex: 1300, display: 'flex',
        alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)',
      }}
      onClick={onClose}
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        component="form"
        onSubmit={handleSubmit}
        sx={{
          background: 'var(--bg-800)', border: '1px solid var(--border)', borderRadius: 2,
          p: 3, width: '100%', maxWidth: 400,
        }}
      >
        <Typography variant="h6" fontWeight={700} mb={2}>Create Room</Typography>
        <TextField fullWidth label="Room Name" size="small" required sx={{ mb: 2 }}
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <TextField fullWidth label="Description" size="small" sx={{ mb: 2 }}
          value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <TextField fullWidth label="Password (optional)" type="password" size="small" sx={{ mb: 2 }}
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button fullWidth variant="outlined" onClick={onClose} sx={{ borderColor: 'var(--bg-600)', color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button type="submit" fullWidth variant="contained" disabled={loading}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
            {loading ? <CircularProgress size={18} color="inherit" /> : 'Create'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

// ─── DM Dropdown ────────────────────────────────────────────────────────────────
function DMDropdown({ anchorEl, onClose, onOpenConversation, onOpenProfile }) {
  const { conversations, totalUnread } = usePrivateChatStore();
  const [tab, setTab] = useState(0);
  const [friends, setFriends] = useState([]);
  const [inbox, setInbox] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!anchorEl) return;
    setLoading(true);
    Promise.all([
      friendApi.getFriends().catch(() => ({ data: { friends: [] } })),
      privateApi.getInbox().catch(() => ({ data: { conversations: [] } })),
    ]).then(([fRes, iRes]) => {
      setFriends(fRes.data.friends || []);
      setInbox(iRes.data.conversations || []);
    }).finally(() => setLoading(false));
  }, [anchorEl]);

  return (
    <Popover
      open={Boolean(anchorEl)} anchorEl={anchorEl} onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      PaperProps={{ sx: { width: 320, maxHeight: 440, background: 'var(--bg-800)', border: '1px solid var(--border)', borderRadius: 2, overflow: 'hidden', display: 'flex', flexDirection: 'column' } }}
    >
      <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" fontWeight={700} color="var(--text-primary)">Messages</Typography>
        {totalUnread > 0 && <Chip label={`${totalUnread} unread`} size="small" sx={{ background: '#6366f122', color: '#6366f1', fontSize: '0.65rem' }} />}
      </Box>
      <Box sx={{ borderBottom: '1px solid var(--border)' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}
          sx={{ minHeight: 36, '.MuiTab-root': { minHeight: 36, fontSize: '0.75rem', textTransform: 'none' }, '.MuiTabs-indicator': { background: '#6366f1' } }}>
          <Tab label={`Friends (${friends.length})`} />
          <Tab label={`Recent (${inbox.length})`} />
        </Tabs>
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress size={24} /></Box>
        ) : tab === 0 ? (
          friends.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">No friends yet. Add someone!</Typography>
            </Box>
          ) : friends.map((f) => {
            const rankInfo = getRankInfo(f.rank);
            // Check if there are unread messages from this friend
            const friendId = f._id?.toString();
            const convUnread = conversations[friendId]?.unread || 0;
            return (
              <Box key={f._id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, cursor: 'pointer', '&:hover': { background: 'var(--bg-700)' } }}
                onClick={() => onOpenConversation(f)}>
                <Avatar src={f.avatar ? `/uploads/${f.avatar}` : undefined}
                  sx={{ width: 34, height: 34, border: `2px solid ${rankInfo.color}55`, cursor: 'pointer' }}
                  onClick={(e) => { e.stopPropagation(); onOpenProfile(f); }}>
                  {f.username?.[0]?.toUpperCase()}
                </Avatar>
                <Box flex={1} minWidth={0}>
                  <Typography variant="body2" fontWeight={600} sx={{ color: rankInfo.color, fontSize: '0.8rem' }} noWrap>
                    {rankInfo.emoji} {f.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>{rankInfo.label}</Typography>
                </Box>
                {convUnread > 0 && (
                  <Badge badgeContent={convUnread} color="error" max={99}
                    sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem' } }} />
                )}
              </Box>
            );
          })
        ) : (
          inbox.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">No recent messages.</Typography>
            </Box>
          ) : inbox.map((conv) => {
            const p = conv.partner;
            const rankInfo = getRankInfo(p?.rank);
            return (
              <Box key={conv.partnerId} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, cursor: 'pointer', '&:hover': { background: 'var(--bg-700)' } }}
                onClick={() => onOpenConversation({ ...p, _id: conv.partnerId })}>
                <Badge badgeContent={conv.unreadCount || 0} color="error" max={99}>
                  <Avatar src={p?.avatar ? `/uploads/${p.avatar}` : undefined}
                    sx={{ width: 34, height: 34, border: `2px solid ${rankInfo.color}55` }}>
                    {p?.username?.[0]?.toUpperCase()}
                  </Avatar>
                </Badge>
                <Box flex={1} minWidth={0}>
                  <Typography variant="body2" fontWeight={conv.unreadCount > 0 ? 700 : 500}
                    sx={{ color: rankInfo.color, fontSize: '0.8rem' }} noWrap>
                    {rankInfo.emoji} {p?.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize: '0.68rem', display: 'block' }}>
                    {conv.lastMessage?.hasFile ? '📷 Image' : conv.lastMessage?.content}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem', flexShrink: 0 }}>
                  {dayjs(conv.lastMessage?.createdAt).fromNow(true)}
                </Typography>
              </Box>
            );
          })
        )}
      </Box>
    </Popover>
  );
}

// ─── Notification Dropdown ─────────────────────────────────────────────────────
function NotificationDropdown({ anchorEl, onClose }) {
  const { notifications, unreadCount, markRead, markAllRead: markAllReadStore, setNotifications } = useNotificationStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (anchorEl) {
      setLoading(true);
      notificationApi.getAll()
        .then((r) => setNotifications(r.data.notifications))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [anchorEl]);

  const handleMarkRead = async (id) => {
    markRead(id);
    notificationApi.markRead(id).catch(() => {});
  };

  const handleMarkAll = async () => {
    markAllReadStore();
    notificationApi.markAllRead().catch(() => {});
  };

  const handleFriendRespond = async (notif, action) => {
    try {
      const targetId = notif.notifier?._id;
      await friendApi.respond(targetId, action);
      handleMarkRead(notif._id);
      toast.success(action === 'accept' ? `You are now friends with ${notif.notifier?.username}!` : 'Request declined');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const typeIcon = (type) => {
    const icons = {
      friend_request: '👤', friend_accepted: '✅', private_message: '💬',
      mention: '🔔', ban: '🚫', kick: '👢', mute: '🔇', rank_change: '⭐',
    };
    return icons[type] || '🔔';
  };

  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      PaperProps={{
        sx: {
          width: 340, maxHeight: 480,
          background: 'var(--bg-800)', border: '1px solid var(--border)',
          borderRadius: 2, overflow: 'hidden', display: 'flex', flexDirection: 'column'
        }
      }}
    >
      <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
        <Typography fontWeight={700} variant="body1" color="var(--text-primary)">Notifications</Typography>
        {unreadCount > 0 && (
          <Tooltip title="Mark all read">
            <IconButton size="small" onClick={handleMarkAll} sx={{ color: '#6366f1' }}>
              <DoneAll sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      <Box sx={{ overflowY: 'auto', flex: 1 }}>
        {loading ? (
          <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress size={24} /></Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary" variant="body2">No notifications yet</Typography>
          </Box>
        ) : (
          notifications.map((notif) => (
            <Box
              key={notif._id}
              onClick={() => !notif.viewed && handleMarkRead(notif._id)}
              sx={{
                px: 2, py: 1.5, cursor: 'pointer', borderBottom: '1px solid var(--border)',
                background: notif.viewed ? 'transparent' : 'rgba(99,102,241,0.07)',
                '&:hover': { background: 'var(--bg-700)' },
                display: 'flex', gap: 1.5, alignItems: 'flex-start'
              }}
            >
              <Avatar src={notif.notifier?.avatar ? `/uploads/${notif.notifier.avatar}` : undefined}
                sx={{ width: 36, height: 36, fontSize: 14, mt: 0.3 }}>
                {notif.notifier?.username?.[0]?.toUpperCase() || typeIcon(notif.type)}
              </Avatar>
              <Box flex={1} minWidth={0}>
                <Typography variant="body2" fontWeight={notif.viewed ? 400 : 700} color={notif.viewed ? 'text.secondary' : 'var(--text-primary)'}>
                  <strong>{notif.notifier?.username}</strong>{' '}
                  {notif.type === 'friend_request' && 'sent you a friend request'}
                  {notif.type === 'friend_accepted' && 'accepted your friend request'}
                  {notif.type === 'private_message' && 'sent you a message'}
                  {notif.type === 'mention' && 'mentioned you'}
                  {notif.type === 'rank_change' && `your rank changed to ${notif.rank}`}
                  {notif.type === 'ban' && 'you have been banned'}
                  {notif.type === 'mute' && 'you have been muted'}
                  {!['friend_request','friend_accepted','private_message','mention','rank_change','ban','mute'].includes(notif.type) && notif.type}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {dayjs(notif.createdAt).fromNow()}
                </Typography>
                {notif.type === 'friend_request' && !notif.viewed && (
                  <Box sx={{ display: 'flex', gap: 1, mt: 0.75 }}>
                    <Button size="small" variant="contained"
                      sx={{ py: 0.25, px: 1.5, fontSize: '0.7rem', background: 'linear-gradient(135deg, #34d399, #059669)' }}
                      onClick={(e) => { e.stopPropagation(); handleFriendRespond(notif, 'accept'); }}>
                      Accept
                    </Button>
                    <Button size="small" variant="outlined"
                      sx={{ py: 0.25, px: 1.5, fontSize: '0.7rem', borderColor: '#3f3f46', color: '#a1a1aa' }}
                      onClick={(e) => { e.stopPropagation(); handleFriendRespond(notif, 'reject'); }}>
                      Decline
                    </Button>
                  </Box>
                )}
              </Box>
              {!notif.viewed && <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', mt: 0.8, flexShrink: 0 }} />}
            </Box>
          ))
        )}
      </Box>
    </Popover>
  );
}

// ─── Main ChatPage ──────────────────────────────────────────────────────────────
export default function ChatPage() {
  const { user, logout } = useAuthStore();
  const { currentRoom, typingUsers, clearRoom } = useChatStore();
  const { unreadCount, setNotifications } = useNotificationStore();
  const { totalUnread: dmUnread } = usePrivateChatStore();
  const { joinRoom } = useSocket();
  const navigate = useNavigate();
  const [passwordPrompt, setPasswordPrompt] = useState(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [joining, setJoining] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [dmAnchor, setDmAnchor] = useState(null);

  // Modals state
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileTarget, setProfileTarget] = useState(null);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [inboxTarget, setInboxTarget] = useState(null);

  // Avatar Context Popup State
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextUser, setContextUser] = useState(null);

  // Load initial notification count on mount
  useEffect(() => {
    if (user) {
      notificationApi.getAll()
        .then((r) => setNotifications(r.data.notifications))
        .catch(() => {});
    }
  }, [user]);

  const handleUserClick = useCallback((e, clickedUser) => {
    setContextUser(clickedUser);
    setContextAnchor(e.currentTarget);
  }, []);

  const handleJoinRoom = async (room, pass = '') => {
    if (room.hasPassword && !pass) {
      setPasswordPrompt(room);
      return;
    }
    setJoining(true);
    try {
      await joinRoom(room._id, pass);
      setPasswordPrompt(null);
      setPasswordInput('');
      toast.success(`Joined #${room.name}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoining(false);
    }
  };

  const handleLogout = async () => {
    clearRoom();
    await logout();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg-900)' }}>
      {/* ── Top Navbar ──────────────────────────────────────────────────── */}
      <Box sx={{
        height: 56, px: 2, flexShrink: 0,
        background: 'var(--bg-800)', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10
      }}>
        <Typography fontWeight={800} sx={{
          fontSize: '1.2rem',
          background: 'linear-gradient(135deg, #6366f1, #818cf8)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          AJzworld
        </Typography>
        
        {/* Center Tabs placeholder (Optional for future) */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}></Box>

        {/* Right Icons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Create Room">
            <IconButton size="small" onClick={() => setCreateOpen(true)} sx={{ background: 'var(--bg-700)', color: 'var(--text-primary)' }}>
              <Add sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Messages">
            <IconButton size="small" onClick={(e) => setDmAnchor(e.currentTarget)} sx={{ background: dmUnread > 0 ? 'rgba(99,102,241,0.15)' : 'var(--bg-700)', color: dmUnread > 0 ? '#6366f1' : 'var(--text-primary)' }}>
              <Badge badgeContent={dmUnread > 0 ? dmUnread : null} color="error" max={99}
                sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', minWidth: 16, height: 16 } }}>
                <ChatBubbleOutline sx={{ fontSize: 20 }} />
              </Badge>
            </IconButton>
          </Tooltip>
          <Tooltip title="Notifications">
            <IconButton size="small" onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ background: unreadCount > 0 ? 'rgba(167,139,250,0.15)' : 'var(--bg-700)', color: unreadCount > 0 ? '#a78bfa' : 'var(--text-primary)' }}>
              <Badge badgeContent={unreadCount > 0 ? unreadCount : null} color="error" max={99}
                sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', minWidth: 16, height: 16 } }}>
                {unreadCount > 0 ? <Notifications sx={{ fontSize: 20 }} /> : <NotificationsNone sx={{ fontSize: 20 }} />}
              </Badge>
            </IconButton>
          </Tooltip>
          
          <Avatar
            src={user?.avatar ? `/uploads/${user.avatar}` : undefined}
            sx={{ width: 34, height: 34, fontSize: 14, cursor: 'pointer', ml: 1, border: '1px solid var(--border)' }}
            onClick={(e) => setUserMenuAnchor(e.currentTarget)}
          >
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
        </Box>
      </Box>

      {/* ── Main Content Area ─────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* ── Left Sidebar ──────────────────────────────────────────────────── */}
        <Box sx={{
          width: { xs: 80, md: 280 }, flexShrink: 0,
          background: 'transparent',
          display: 'flex', flexDirection: 'column', pt: 2,
        }}>
          {/* User Profile Shortcut */}
          <Box
            onClick={(e) => setUserMenuAnchor(e.currentTarget)}
            sx={{
              display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.5,
              px: 2, py: 1, mx: 1, mb: 1, borderRadius: 2, cursor: 'pointer',
              '&:hover': { background: 'var(--bg-700)' }
            }}
          >
            <Avatar src={user?.avatar ? `/uploads/${user.avatar}` : undefined} sx={{ width: 36, height: 36, fontSize: 14 }}>
              {user?.username?.[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="body2" fontWeight={600} color="var(--text-primary)">
              {user?.username}
            </Typography>
          </Box>

          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={() => setUserMenuAnchor(null)}
            PaperProps={{ sx: { background: 'var(--bg-800)', border: '1px solid var(--border)', color: 'var(--text-primary)', minWidth: 160 } }}
          >
            {user?.rank >= 8 && (
              <MenuItem onClick={() => { navigate('/admin'); setUserMenuAnchor(null); }} sx={{ fontSize: '0.85rem' }}>
                <AdminPanelSettings sx={{ fontSize: 16, mr: 1 }} /> Admin Panel
              </MenuItem>
            )}
            <MenuItem onClick={() => { navigate('/feed'); setUserMenuAnchor(null); }} sx={{ fontSize: '0.85rem' }}>
              <MenuIcon sx={{ fontSize: 16, mr: 1 }} /> Friends Wall
            </MenuItem>
            <MenuItem onClick={() => { setInboxOpen(true); setInboxTarget(null); setUserMenuAnchor(null); }} sx={{ fontSize: '0.85rem' }}>
              <ChatBubbleOutline sx={{ fontSize: 16, mr: 1 }} /> Inbox
            </MenuItem>
            <MenuItem onClick={() => { setProfileOpen(true); setUserMenuAnchor(null); }} sx={{ fontSize: '0.85rem' }}>
              <Settings sx={{ fontSize: 16, mr: 1 }} /> Edit Profile
            </MenuItem>
            <MenuItem onClick={handleLogout} sx={{ fontSize: '0.85rem', color: '#f87171' }}>
              <Logout sx={{ fontSize: 16, mr: 1 }} /> Logout
            </MenuItem>
          </Menu>

          {/* Room list */}
          <RoomList onJoin={handleJoinRoom} />
        </Box>

      {/* ── Center Feed ─────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', alignItems: 'center' }}>
        {currentRoom ? (
          <Box sx={{ width: '100%', maxWidth: 680, flex: 1, display: 'flex', flexDirection: 'column', pt: 2 }}>
            {/* Chat header */}
            <Box sx={{
              px: 2.5, py: 1.5, borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 1, background: 'var(--bg-800)',
            }}>
              <Typography fontWeight={700} sx={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                # {currentRoom.name}
              </Typography>
              {currentRoom.description && (
                <>
                  <Box sx={{ width: 1, height: 16, background: 'var(--border)' }} />
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {currentRoom.description}
                  </Typography>
                </>
              )}
            </Box>

            {/* Input - Top of feed */}
            <MessageInput roomId={currentRoom._id} />

            {/* Messages */}
            <MessageList roomId={currentRoom._id} onUserClick={handleUserClick} />

            {/* Typing indicator */}
            <TypingIndicator typingUsers={typingUsers} />
          </Box>
        ) : (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h6" color="text.secondary">Select a room to start chatting</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.5 }}>
              ← Choose a room from the sidebar
            </Typography>
          </Box>
        )}
      </Box>

      {/* ── Right User Panel ─────────────────────────────────────────────── */}
      {currentRoom && <UserPanel onUserClick={handleUserClick} />}

      </Box> {/* End Main Content Area */}

      {/* ── Password Dialog ───────────────────────────────────────────────── */}
      {passwordPrompt && (
        <Box sx={{
          position: 'fixed', inset: 0, zIndex: 1400, display: 'flex',
          alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)',
        }}>
          <Box sx={{ background: 'var(--bg-800)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: 2, p: 3, width: 320 }}>
            <Typography variant="h6" fontWeight={700} mb={0.5}>Password Required</Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              # {passwordPrompt.name} is password protected
            </Typography>
            <TextField
              fullWidth autoFocus type="password" label="Room Password" size="small" sx={{ mb: 2 }}
              value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom(passwordPrompt, passwordInput)}
            />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button fullWidth variant="outlined" onClick={() => { setPasswordPrompt(null); setPasswordInput(''); }}
                sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
              <Button fullWidth variant="contained" disabled={joining}
                sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
                onClick={() => handleJoinRoom(passwordPrompt, passwordInput)}>
                {joining ? <CircularProgress size={18} color="inherit" /> : 'Join'}
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* ── Create Room ───────────────────────────────────────────────────── */}
      <CreateRoomDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(room) => {}}
      />

      {/* ── Notification Dropdown ───────────────────────────────────────── */}
      <NotificationDropdown
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
      />

      {/* ── DM Dropdown ─────────────────────────────────────────────────── */}
      <DMDropdown
        anchorEl={dmAnchor}
        onClose={() => setDmAnchor(null)}
        onOpenConversation={(target) => {
          setDmAnchor(null);
          setInboxTarget(target);
          setInboxOpen(true);
        }}
        onOpenProfile={(target) => {
          setDmAnchor(null);
          setProfileTarget(target);
          setProfileOpen(true);
        }}
      />

      {/* ── Mega Profile Modal ────────────────────────────────────────────── */}
      <MegaProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        targetUser={profileTarget}
      />

      {/* ── Avatar Context Menu ───────────────────────────────────────────── */}
      <UserContextMenu
        anchorEl={contextAnchor}
        onClose={() => setContextAnchor(null)}
        targetUser={contextUser}
        onOpenInbox={(target) => { setInboxTarget(target); setInboxOpen(true); setContextAnchor(null); }}
        onOpenProfile={(target) => { setProfileTarget(target); setProfileOpen(true); setContextAnchor(null); }}
      />
      
      {/* ── Private Inbox ─────────────────────────────────────────────────── */}
      <PrivateInboxModal
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        initialTargetUser={inboxTarget}
        onOpenProfile={(target) => { setProfileTarget(target); setProfileOpen(true); }}
      />
    </Box>
  );
}
