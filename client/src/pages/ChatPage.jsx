import { useState, useEffect, useRef, useCallback } from 'react';
import { getRankInfo, RANK_GROUPS } from '../constants/ranks';
import { getSocket } from '../hooks/useSocket';
import {
  Box, List, ListItemButton, ListItemText,
  Avatar, Typography, TextField, IconButton, Badge, Chip, Tooltip,
  Divider, CircularProgress, Button, Tabs, Tab,
  Menu, MenuItem, Popover, Drawer,
} from '@mui/material';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';

const IconWrapper = ({ icon, size, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} {...props} />;
};

const Home01Icon = (p) => <IconWrapper icon={HugeIcons.Home01Icon} {...p} />;
const GridIcon = (p) => <IconWrapper icon={HugeIcons.GridIcon} {...p} />;
const UserCircleIcon = (p) => <IconWrapper icon={HugeIcons.UserCircleIcon} {...p} />;
const Notification03Icon = (p) => <IconWrapper icon={HugeIcons.Notification03Icon} {...p} />;
const Message01Icon = (p) => <IconWrapper icon={HugeIcons.Message01Icon} {...p} />;
const UserAdd01Icon = (p) => <IconWrapper icon={HugeIcons.UserAdd01Icon} {...p} />;
const PlusSignIcon = (p) => <IconWrapper icon={HugeIcons.PlusSignIcon} {...p} />;
const SearchIcon = (p) => <IconWrapper icon={HugeIcons.SearchIcon} {...p} />;
const Cancel01Icon = (p) => <IconWrapper icon={HugeIcons.Cancel01Icon} {...p} />;
const HugeSendIcon = (p) => <IconWrapper icon={HugeIcons.SentIcon} {...p} />;
const Image01Icon = (p) => <IconWrapper icon={HugeIcons.Image01Icon} {...p} />;
const FavouriteIcon = (p) => <IconWrapper icon={HugeIcons.FavouriteIcon} {...p} />;
const CommentIcon = (p) => <IconWrapper icon={HugeIcons.Comment01Icon} {...p} />;
const MoreHorizontalIcon = (p) => <IconWrapper icon={HugeIcons.MoreHorizontalIcon} {...p} />;
const CheckmarkCircle01Icon = (p) => <IconWrapper icon={HugeIcons.CheckmarkCircle01Icon} {...p} />;
const UserIcon = (p) => <IconWrapper icon={HugeIcons.UserIcon} {...p} />;
const LockPasswordIcon = (p) => <IconWrapper icon={HugeIcons.LockPasswordIcon} {...p} />;
const CheckmarkBadge01Icon = (p) => <IconWrapper icon={HugeIcons.CheckmarkBadge01Icon} {...p} />;
const Settings01Icon = (p) => <IconWrapper icon={HugeIcons.Settings01Icon} {...p} />;
const Logout01Icon = (p) => <IconWrapper icon={HugeIcons.Logout01Icon} {...p} />;
const Shield01Icon = (p) => <IconWrapper icon={HugeIcons.Shield01Icon} {...p} />;
const MouseScroll01Icon = (p) => <IconWrapper icon={HugeIcons.MouseScroll01Icon} {...p} />;
const PlayIcon = (p) => <IconWrapper icon={HugeIcons.PlayIcon} {...p} />;
const Book01Icon = (p) => <IconWrapper icon={HugeIcons.Book01Icon} {...p} />;
const HelpCircleIcon = (p) => <IconWrapper icon={HugeIcons.HelpCircleIcon} {...p} />;
const NewsIcon = (p) => <IconWrapper icon={HugeIcons.News01Icon} {...p} />;
const ArrowUp01Icon = (p) => <IconWrapper icon={HugeIcons.ArrowUp01Icon} {...p} />;
const Menu01Icon = (p) => <IconWrapper icon={HugeIcons.Menu01Icon} {...p} />;
import FeedPage from './FeedPage';
import ScrollPage from './ScrollPage';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useChatStore, usePrivateChatStore } from '../store/chatStore';
import { useNotificationStore } from '../store/notificationStore';
import { useSocket } from '../hooks/useSocket';
import { roomApi, chatApi, notificationApi, friendApi, privateApi } from '../api/client';
import { useNavigate } from 'react-router-dom';
import UserContextMenu from '../components/UserContextMenu';
import MegaProfileModal from '../components/MegaProfileModal';
import PrivateInboxModal from '../components/PrivateInboxModal';
import RankIcon from '../components/RankIcon';
import SoftAurora from '../components/SoftAurora';
import XarvisChat from '../components/XarvisChat';

import HomeTab from './tabs/HomeTab';
import StoreTab from './tabs/StoreTab';
import WatchTab from './tabs/WatchTab';
import ReadTab from './tabs/ReadTab';
import { getMediaUrl } from '../utils/media.js';


dayjs.extend(relativeTime);

// ─── Helper: rank badge ───────────────────────────────────────────────────────
function RankBadge({ rank, size = 20 }) {
  if (rank == null) return null;
  return <RankIcon rank={rank} size={size} />;
}

// ─── Online dot ────────────────────────────────────────────────────────────────
function StatusDot({ status }) {
  const cls = ['', 'online-dot', 'away-dot', 'busy-dot', 'offline-dot'][status] || 'offline-dot';
  return <span className={cls} style={{ flexShrink: 0 }} />;
}

// ─── Room List ──────────────────────────────────────────────────────────────────
function RoomList({ onJoin, onCreateRoom, isCompact }) {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { currentRoom } = useChatStore();

  useEffect(() => {
    roomApi.list().then((r) => {
      const fetchedRooms = r.data.rooms;
      setRooms(fetchedRooms);
      setLoading(false);

      const current = useChatStore.getState().currentRoom;
      if (!current && fetchedRooms.length > 0) {
        const mainRoom = fetchedRooms.find(rm => rm.name.toLowerCase() === 'main') || fetchedRooms[0];
        if (mainRoom) {
          onJoin(mainRoom);
        }
      }
    });
  }, []);

  const filteredRooms = rooms.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: isCompact ? 1 : 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: isCompact ? 'center' : 'space-between', flexDirection: isCompact ? 'column' : 'row', gap: isCompact ? 1 : 0 }}>
        {!isCompact && (
          <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 1 }}>
            ROOMS
          </Typography>
        )}
        <Tooltip title="Create Room">
          <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
            <IconButton
              size="small"
              onClick={onCreateRoom}
              sx={{
                p: 0.6, color: 'var(--brand)', background: 'rgba(99,102,241,0.12)', borderRadius: 1.5,
                '&:hover': { background: 'rgba(99,102,241,0.25)' }
              }}
            >
              <PlusSignIcon size={15} />
            </IconButton>
          </motion.div>
        </Tooltip>
      </Box>

      {/* Room Search Box */}
      {!isCompact && (
        <Box sx={{ px: 2, mb: 1 }}>
          <TextField
            fullWidth size="small" placeholder="Search rooms..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                background: 'rgba(255, 255, 255, 0.07)',
                backdropFilter: 'blur(12px)',
                fontSize: '0.85rem',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                '& fieldset': { border: 'none' },
                '&.Mui-focused': { border: '1px solid #818cf8', boxShadow: '0 0 12px rgba(99, 102, 241, 0.35)' }
              },
              '& .MuiInputBase-input::placeholder': { color: 'rgba(255, 255, 255, 0.5)', opacity: 1 }
            }}
          />
        </Box>
      )}

      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}>
            <CircularProgress size={20} />
          </Box>
        ) : (
          <List dense disablePadding>
            {filteredRooms.map((room) => (
              <ListItemButton
                key={room._id}
                selected={currentRoom?._id === room._id}
                onClick={() => onJoin(room)}
                sx={{
                  mx: 1, borderRadius: 2, mb: 0.4,
                  justifyContent: isCompact ? 'center' : 'flex-start',
                  px: isCompact ? 1 : 1.8, py: 0.8,
                  transition: 'all 0.2s',
                  '&.Mui-selected': {
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(139, 92, 246, 0.18) 100%)',
                    border: '1px solid rgba(99, 102, 241, 0.4)',
                    boxShadow: '0 2px 10px rgba(99, 102, 241, 0.25)',
                    '&:hover': { background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.32) 0%, rgba(139, 92, 246, 0.24) 100%)' }
                  },
                  '&:hover': { background: 'rgba(255, 255, 255, 0.08)' },
                }}
              >
                {!isCompact ? (
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant="body2" fontWeight={currentRoom?._id === room._id ? 600 : 400} noWrap>
                          # {room.name}
                        </Typography>
                        {room.hasPassword && <LockPasswordIcon size={12} style={{ color: 'var(--text-secondary)' }} />}
                      </Box>
                    }
                    secondary={room.description || undefined}
                    secondaryTypographyProps={{ noWrap: true, fontSize: '0.7rem' }}
                  />
                ) : (
                  <Tooltip title={`# ${room.name}`} placement="right">
                    <Typography variant="body2" fontWeight={700} sx={{ color: 'var(--text-primary)', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, background: 'var(--bg-600)' }}>
                      {room.name.slice(0, 1).toUpperCase()}
                    </Typography>
                  </Tooltip>
                )}
              </ListItemButton>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}

// ─── Friends Panel ─────────────────────────────────────────────────────────────
function FriendsPanel({ onUserClick, onOpenDm, onOpenNotif, onOpenWall, dmUnread, unreadCount, isCompact, onCloseMobile }) {
  const [friends, setFriends] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [actionAnchor, setActionAnchor] = useState(null);
  const [selectedFriend, setSelectedFriend] = useState(null);

  useEffect(() => {
    friendApi.getFriends()
      .then((r) => setFriends(r.data.friends || []))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const handleFriendClick = (e, friend) => {
    setSelectedFriend(friend);
    setActionAnchor(e.currentTarget);
  };

  const filteredFriends = friends.filter(f => f.username.toLowerCase().includes(search.toLowerCase()));

  return (
    <Box sx={{
      width: isCompact ? 72 : 260, flexShrink: 0,
      display: 'flex', flexDirection: 'column', height: '100%',
      pt: 2, pb: 0,
      background: 'rgba(10, 14, 28, 0.75)',
      backdropFilter: 'blur(28px) saturate(190%)',
      borderLeft: '1px solid rgba(255, 255, 255, 0.12)',
      transition: 'width 0.3s ease', overflow: 'hidden'
    }}>
      {/* Header */}
      <Box sx={{ px: isCompact ? 0 : 2, pb: 1, display: 'flex', alignItems: 'center', justifyContent: isCompact ? 'center' : 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: isCompact ? 'center' : 'flex-start', width: '100%' }}>
          <UserAdd01Icon size={17} style={{ color: 'var(--brand)' }} />
          {!isCompact && <Typography variant="body2" fontWeight={700} color="var(--text-primary)">Friends</Typography>}
        </Box>
        {onCloseMobile && (
          <IconButton size="small" onClick={onCloseMobile} sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
            <Cancel01Icon size={16} />
          </IconButton>
        )}
      </Box>

      {/* Search box for friends */}
      {!isCompact && (
        <Box sx={{ px: 2, mb: 1.5 }}>
          <TextField
            fullWidth size="small" placeholder="Search friends..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                background: 'rgba(255, 255, 255, 0.07)',
                backdropFilter: 'blur(12px)',
                fontSize: '0.85rem',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                '& fieldset': { border: 'none' },
                '&.Mui-focused': { border: '1px solid #818cf8', boxShadow: '0 0 12px rgba(99, 102, 241, 0.35)' }
              },
              '& .MuiInputBase-input::placeholder': { color: 'rgba(255, 255, 255, 0.5)', opacity: 1 }
            }}
          />
        </Box>
      )}

      {/* Friends list */}
      <Box sx={{ flex: 1, overflowY: 'auto', pb: 1 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}><CircularProgress size={18} /></Box>
        ) : friends.length === 0 ? (
          <Box sx={{ px: 2, py: 4, textAlign: 'center' }}>
            <UserAdd01Icon size={28} style={{ color: 'var(--text-secondary)', marginBottom: 8, opacity: 0.5 }} />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>No friends yet</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.6, fontSize: '0.65rem' }}>Add people to see them here</Typography>
          </Box>
        ) : (
          friends.map((f) => {
            const info = getRankInfo(f.rank);
            return (
              <motion.div key={f._id} whileHover={{ x: 2 }}>
                <Box
                  onClick={(e) => handleFriendClick(e, f)}
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: isCompact ? 'center' : 'flex-start', gap: 1.5, px: isCompact ? 0 : 1.5, py: 0.8, cursor: 'pointer', borderRadius: 1.5, mx: 0.5, transition: 'all 0.15s', '&:hover': { background: 'var(--bg-700)' } }}
                >
                  <Tooltip title={isCompact ? f.username : ''} placement="left">
                    <Avatar src={f.avatar ? getMediaUrl(f.avatar) : undefined}
                      sx={{ width: 32, height: 32, fontSize: 13, border: `2px solid ${info.color}44` }}>
                      {f.username?.[0]?.toUpperCase()}
                    </Avatar>
                  </Tooltip>
                  {!isCompact && (
                    <Box minWidth={0}>
                      <Typography variant="caption" noWrap sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600, color: info.color, fontSize: '0.78rem' }}>
                        <RankBadge rank={f.rank} size={18} /> {f.username}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </motion.div>
            );
          })
        )}
      </Box>

      {/* Friend action popover */}
      <Popover
        open={Boolean(actionAnchor)} anchorEl={actionAnchor} onClose={() => setActionAnchor(null)}
        anchorOrigin={{ vertical: 'center', horizontal: 'left' }}
        transformOrigin={{ vertical: 'center', horizontal: 'right' }}
        PaperProps={{ sx: { background: 'var(--bg-800)', border: '1px solid var(--border)', borderRadius: 2, p: 0.5, minWidth: 170, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' } }}
      >
        {selectedFriend && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, borderBottom: '1px solid var(--border)' }}>
              <Avatar src={selectedFriend.avatar ? getMediaUrl(selectedFriend.avatar) : undefined} sx={{ width: 30, height: 30, fontSize: 12 }}>
                {selectedFriend.username?.[0]?.toUpperCase()}
              </Avatar>
              <Typography variant="body2" fontWeight={700} color="var(--text-primary)" noWrap>{selectedFriend.username}</Typography>
            </Box>
            <MenuItem onClick={() => { onUserClick && onUserClick({ currentTarget: actionAnchor }, selectedFriend); setActionAnchor(null); }} sx={{ fontSize: '0.82rem', gap: 1.5, py: 1, borderRadius: 1, mt: 0.5 }}>
              <UserIcon size={15} style={{ color: 'var(--brand)' }} /> View Profile
            </MenuItem>
            <MenuItem onClick={() => { onOpenDm && onOpenDm(selectedFriend); setActionAnchor(null); }} sx={{ fontSize: '0.82rem', gap: 1.5, py: 1, borderRadius: 1 }}>
              <Message01Icon size={15} style={{ color: '#22c55e' }} /> Send Message
            </MenuItem>
          </Box>
        )}
      </Popover>

      {/* Action Buttons pinned at bottom */}
      <Box sx={{ p: isCompact ? 0.8 : 1.5, display: 'flex', flexDirection: 'column', gap: 1, borderTop: '1px solid var(--border)' }}>
        {(user?.rank >= 8) && (
          <Tooltip title={isCompact ? 'Admin Panel' : ''} placement="left">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Button
                fullWidth onClick={() => navigate('/admin')}
                sx={{
                  justifyContent: isCompact ? 'center' : 'flex-start', textTransform: 'none', fontWeight: 600, borderRadius: 2, py: 1.1, px: isCompact ? 0 : 1.5, minWidth: isCompact ? '40px' : 'auto',
                  background: 'linear-gradient(45deg, #f43f5e, #e11d48)', color: '#fff',
                  border: '1px solid transparent', transition: 'all 0.2s',
                  '&:hover': { background: 'linear-gradient(45deg, #e11d48, #be123c)' }
                }}
              >
                <Shield01Icon size={20} style={{ marginRight: isCompact ? 0 : 10, flexShrink: 0 }} />
                {!isCompact && <Box sx={{ flex: 1, textAlign: 'left', fontSize: '0.85rem' }}>Admin Panel</Box>}
              </Button>
            </motion.div>
          </Tooltip>
        )}
        <Tooltip title={isCompact ? 'Messages' : ''} placement="left">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Button
              fullWidth onClick={(e) => onOpenDm && onOpenDm(e)}
              sx={{
                justifyContent: isCompact ? 'center' : 'flex-start', textTransform: 'none', fontWeight: 600, borderRadius: 2, py: 1.1, px: isCompact ? 0 : 1.5, minWidth: isCompact ? '40px' : 'auto',
                background: dmUnread > 0 ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(79,70,229,0.1))' : 'var(--bg-700)',
                color: dmUnread > 0 ? '#818cf8' : 'var(--text-secondary)',
                border: dmUnread > 0 ? '1px solid rgba(99,102,241,0.35)' : '1px solid transparent',
                transition: 'all 0.2s',
                '&:hover': { background: 'linear-gradient(135deg, rgba(99,102,241,0.28), rgba(79,70,229,0.18))', color: '#818cf8' },
              }}
            >
              <Badge badgeContent={isCompact ? dmUnread : 0} color="error" max={99} sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem' } }}>
                <Message01Icon size={20} style={{ marginRight: isCompact ? 0 : 10, flexShrink: 0 }} />
              </Badge>
              {!isCompact && <Box sx={{ flex: 1, textAlign: 'left', fontSize: '0.85rem' }}>Messages</Box>}
              {(!isCompact && dmUnread > 0) && <Badge badgeContent={dmUnread} color="error" max={99} sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem' } }} />}
            </Button>
          </motion.div>
        </Tooltip>
        <Tooltip title={isCompact ? 'Notifications' : ''} placement="left">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Button
              fullWidth onClick={(e) => onOpenNotif && onOpenNotif(e)}
              sx={{
                justifyContent: isCompact ? 'center' : 'flex-start', textTransform: 'none', fontWeight: 600, borderRadius: 2, py: 1.1, px: isCompact ? 0 : 1.5, minWidth: isCompact ? '40px' : 'auto',
                background: unreadCount > 0 ? 'linear-gradient(135deg, rgba(167,139,250,0.2), rgba(139,92,246,0.1))' : 'var(--bg-700)',
                color: unreadCount > 0 ? '#a78bfa' : 'var(--text-secondary)',
                border: unreadCount > 0 ? '1px solid rgba(167,139,250,0.35)' : '1px solid transparent',
                transition: 'all 0.2s',
                '&:hover': { background: 'linear-gradient(135deg, rgba(167,139,250,0.28), rgba(139,92,246,0.18))', color: '#a78bfa' },
              }}
            >
              <Badge badgeContent={isCompact ? unreadCount : 0} color="error" max={99} sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem' } }}>
                <Notification03Icon size={20} style={{ marginRight: isCompact ? 0 : 10, flexShrink: 0 }} />
              </Badge>
              {!isCompact && <Box sx={{ flex: 1, textAlign: 'left', fontSize: '0.85rem' }}>Notifications</Box>}
              {(!isCompact && unreadCount > 0) && <Badge badgeContent={unreadCount} color="error" max={99} sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem' } }} />}
            </Button>
          </motion.div>
        </Tooltip>
        <Tooltip title={isCompact ? 'Friends Wall' : ''} placement="left">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Button
              fullWidth onClick={onOpenWall}
              sx={{
                justifyContent: isCompact ? 'center' : 'flex-start', textTransform: 'none', fontWeight: 600, borderRadius: 2, py: 1.1, px: isCompact ? 0 : 1.5, minWidth: isCompact ? '40px' : 'auto',
                background: 'var(--bg-700)',
                color: 'var(--text-secondary)',
                border: '1px solid transparent',
                transition: 'all 0.2s',
                '&:hover': { background: 'var(--bg-600)', color: 'var(--text-primary)' },
              }}
            >
              <NewsIcon size={20} style={{ marginRight: isCompact ? 0 : 10, flexShrink: 0 }} />
              {!isCompact && <Box sx={{ flex: 1, textAlign: 'left', fontSize: '0.85rem' }}>Friends Wall</Box>}
            </Button>
          </motion.div>
        </Tooltip>
      </Box>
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
        alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(10px)', p: 2
      }}
      onClick={onClose}
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        component="form"
        onSubmit={handleSubmit}
        sx={{
          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.09) 0%, rgba(15, 23, 42, 0.85) 60%)',
          backdropFilter: 'blur(30px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          borderRadius: 3.5,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
          p: { xs: 2.5, sm: 3.5 }, width: '100%', maxWidth: 420,
        }}
      >
        <Typography variant="h6" fontWeight={700} mb={2} sx={{ color: '#ffffff', letterSpacing: '-0.02em' }}>
          Create New Room
        </Typography>
        <TextField
          fullWidth label="Room Name" size="small" required sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2.5, background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#fff', '& fieldset': { border: 'none' } } }}
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <TextField
          fullWidth label="Description" size="small" sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2.5, background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#fff', '& fieldset': { border: 'none' } } }}
          value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <TextField
          fullWidth label="Password (optional)" type="password" size="small" sx={{ mb: 2.5, '& .MuiOutlinedInput-root': { borderRadius: 2.5, background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#fff', '& fieldset': { border: 'none' } } }}
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button fullWidth variant="outlined" onClick={onClose} sx={{ borderRadius: 2, borderColor: 'rgba(255, 255, 255, 0.18)', color: 'rgba(255, 255, 255, 0.7)', textTransform: 'none', '&:hover': { background: 'rgba(255, 255, 255, 0.08)' } }}>
            Cancel
          </Button>
          <Button type="submit" fullWidth variant="contained" disabled={loading}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
              boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)',
              textTransform: 'none', fontWeight: 600
            }}>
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
                <Avatar src={f.avatar ? getMediaUrl(f.avatar) : undefined}
                  sx={{ width: 34, height: 34, border: `2px solid ${rankInfo.color}55`, cursor: 'pointer' }}
                  onClick={(e) => { e.stopPropagation(); onOpenProfile(f); }}>
                  {f.username?.[0]?.toUpperCase()}
                </Avatar>
                <Box flex={1} minWidth={0}>
                  <Typography variant="body2" fontWeight={600} sx={{ color: rankInfo.color, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 0.5 }} noWrap>
                    <RankBadge rank={f.rank} size={18} /> {f.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}></Typography>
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
                  <Avatar src={p?.avatar ? getMediaUrl(p.avatar) : undefined}
                    sx={{ width: 34, height: 34, border: `2px solid ${rankInfo.color}55` }}>
                    {p?.username?.[0]?.toUpperCase()}
                  </Avatar>
                </Badge>
                <Box flex={1} minWidth={0}>
                  <Typography variant="body2" fontWeight={conv.unreadCount > 0 ? 700 : 500}
                    sx={{ color: rankInfo.color, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 0.5 }} noWrap>
                    <RankBadge rank={p?.rank} size={18} /> {p?.username}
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
        .catch(() => { })
        .finally(() => setLoading(false));
    }
  }, [anchorEl]);

  const handleMarkRead = async (id) => {
    markRead(id);
    notificationApi.markRead(id).catch(() => { });
  };

  const handleMarkAll = async () => {
    markAllReadStore();
    notificationApi.markAllRead().catch(() => { });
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
              <CheckmarkBadge01Icon size={16} />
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
              <Avatar src={notif.notifier?.avatar ? getMediaUrl(notif.notifier.avatar) : undefined}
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
                  {!['friend_request', 'friend_accepted', 'private_message', 'mention', 'rank_change', 'ban', 'mute'].includes(notif.type) && notif.type}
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
  const { clearRoom } = useChatStore();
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
  const [activeTab, setActiveTab] = useState('home');
  const [isCompact, setIsCompact] = useState(false);
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);

  // Modals state
  const [profileOpen, setProfileOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollContainerRef = useRef(null);

  const handleScroll = (e) => {
    if (e.target.scrollTop > 400) {
      setShowScrollTop(true);
    } else {
      setShowScrollTop(false);
    }
  };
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
        .catch(() => { });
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

  const renderSidebarContent = (compactMode, closeMobile) => (
    <Box sx={{
      width: compactMode ? 72 : 260, flexShrink: 0, height: '100%',
      background: 'rgba(10, 14, 28, 0.78)',
      backdropFilter: 'blur(28px) saturate(190%)',
      borderRight: '1px solid rgba(255, 255, 255, 0.12)',
      display: 'flex', flexDirection: 'column', pt: 1.5,
      transition: 'width 0.3s ease', overflow: 'hidden'
    }}>
      {/* User Box with Greeting */}
      <Box
        onClick={(e) => setUserMenuAnchor(e.currentTarget)}
        sx={{
          display: 'flex', alignItems: 'center', justifyContent: compactMode ? 'center' : 'flex-start', gap: 1.5,
          px: compactMode ? 0 : 2, py: 1.2, mx: 1, mb: 0.5, borderRadius: 2.5, cursor: 'pointer',
          background: 'rgba(255, 255, 255, 0.07)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.15)',
          '&:hover': { background: 'rgba(255, 255, 255, 0.12)', borderColor: 'rgba(255, 255, 255, 0.22)' },
          transition: 'all 0.2s',
        }}
      >
        <Tooltip title={compactMode ? `Hi, ${user?.username}` : ''} placement="right">
          <Avatar src={user?.avatar ? getMediaUrl(user.avatar) : undefined} sx={{ width: 38, height: 38, fontSize: 15, border: '2px solid var(--brand)' }}>
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
        </Tooltip>
        {!compactMode && (
          <Box minWidth={0} sx={{ flex: 1 }}>
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontSize: '0.68rem', display: 'block' }}>
              Hi, {user?.username} 👋
            </Typography>
            <Typography variant="body2" fontWeight={700} color="var(--text-primary)" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }} noWrap>
              <RankBadge rank={user?.rank} size={18} /> {user?.username}
            </Typography>
          </Box>
        )}
        {closeMobile && (
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); closeMobile(); }} sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
            <Cancel01Icon size={16} />
          </IconButton>
        )}
      </Box>

      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={() => setUserMenuAnchor(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.92)',
            backdropFilter: 'blur(24px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: 3,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.2)',
            color: 'var(--text-primary)',
            minWidth: 190,
            p: 0.5
          }
        }}
      >
        {(user?.rank || 0) >= 8 && (
          <MenuItem onClick={() => { navigate('/admin'); setUserMenuAnchor(null); if (closeMobile) closeMobile(); }} sx={{ fontSize: '0.85rem', gap: 1 }}>
            <Shield01Icon size={16} /> Admin Panel
          </MenuItem>
        )}
        <MenuItem onClick={() => { navigate('/feed'); setUserMenuAnchor(null); if (closeMobile) closeMobile(); }} sx={{ fontSize: '0.85rem', gap: 1 }}>
          <Home01Icon size={16} /> Friends Wall
        </MenuItem>
        <MenuItem onClick={() => { setInboxOpen(true); setInboxTarget(null); setUserMenuAnchor(null); if (closeMobile) closeMobile(); }} sx={{ fontSize: '0.85rem', gap: 1 }}>
          <Message01Icon size={16} /> Inbox
        </MenuItem>
        <MenuItem onClick={() => { setProfileOpen(true); setUserMenuAnchor(null); if (closeMobile) closeMobile(); }} sx={{ fontSize: '0.85rem', gap: 1 }}>
        <MenuItem onClick={() => { setProfileTarget(null); setProfileOpen(true); setUserMenuAnchor(null); if (closeMobile) closeMobile(); }} sx={{ fontSize: '0.85rem', gap: 1 }}>
          <Settings01Icon size={16} /> Edit Profile
        </MenuItem>
        <MenuItem onClick={handleLogout} sx={{ fontSize: '0.85rem', color: '#f87171', gap: 1 }}>
          <Logout01Icon size={16} /> Logout
        </MenuItem>
      </Menu>

      {/* Room list with inline Add Room button */}
      <RoomList
        onJoin={(room) => {
          handleJoinRoom(room);
          if (closeMobile) closeMobile();
        }}
        onCreateRoom={() => setCreateOpen(true)}
        isCompact={compactMode}
      />

      {/* Status Dummy Box */}
      <Box sx={{ p: compactMode ? 1 : 2, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <Box sx={{
          p: 1.3,
          background: 'rgba(255, 255, 255, 0.06)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 2.5,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          cursor: 'pointer',
          '&:hover': { background: 'rgba(255, 255, 255, 0.12)' },
          transition: 'all 0.2s'
        }}>
          {compactMode ? (
            <UserCircleIcon size={20} style={{ color: 'var(--text-secondary)' }} />
          ) : (
            <Typography variant="body2" fontWeight={600} color="var(--text-secondary)">
              Set Status
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-900)', position: 'relative' }}>

      {/* ── Desktop Left Sidebar ──────────────────────────────────────────── */}
      <Box sx={{ display: { xs: 'none', md: 'flex' }, height: '100%' }}>
        {renderSidebarContent(isCompact)}
      </Box>

      {/* ── Mobile Left Drawer ───────────────────────────────────────────── */}
      <Drawer
        anchor="left"
        open={mobileLeftOpen}
        onClose={() => setMobileLeftOpen(false)}
        PaperProps={{
          sx: {
            width: 280,
            background: 'rgba(8, 12, 24, 0.94)',
            backdropFilter: 'blur(30px) saturate(200%)',
            borderRight: '1px solid rgba(255, 255, 255, 0.15)',
          }
        }}
      >
        {renderSidebarContent(false, () => setMobileLeftOpen(false))}
      </Drawer>

      {/* ── Center Column ─────────────────────────────────────────────────── */}
      <Box sx={{
        flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        background: 'var(--bg-800)',
        backgroundImage: 'var(--wa-chat-bg)',
        backgroundSize: '400px',
        position: 'relative',
        width: '100%',
      }}>

        {/* Apple Liquid Glass Navigation & Tab Bar */}
        <Box sx={{
          flexShrink: 0,
          background: 'rgba(10, 14, 28, 0.78)',
          backdropFilter: 'blur(30px) saturate(200%)',
          WebkitBackdropFilter: 'blur(30px) saturate(200%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          zIndex: 10, position: 'relative', width: '100%',
        }}>
          {/* Top Row: Mobile triggers & Logo */}
          <Box sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 1.5, sm: 2.5 },
            py: 1,
          }}>
            {/* Left menu / collapse trigger */}
            <IconButton
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 900) {
                  setMobileLeftOpen(true);
                } else {
                  setIsCompact(!isCompact);
                }
              }}
              sx={{
                color: 'rgba(255, 255, 255, 0.85)',
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                borderRadius: 2.5,
                p: 0.9,
                '&:hover': { background: 'rgba(255, 255, 255, 0.16)', transform: 'scale(1.04)' },
                transition: 'all 0.2s',
              }}
            >
              <Menu01Icon size={20} />
            </IconButton>

            {/* Center Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
              <img
                src="/hlogo.png"
                alt="XRworld"
                style={{ height: 34, objectFit: 'contain', display: 'block', filter: 'drop-shadow(0 2px 8px rgba(99, 102, 241, 0.35))' }}
              />
            </Box>

            {/* Right trigger for Friends & Notifs on mobile/tablet */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton
                onClick={() => setMobileRightOpen(true)}
                sx={{
                  display: { xs: 'flex', lg: 'none' },
                  color: 'rgba(255, 255, 255, 0.85)',
                  background: 'rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: 2.5,
                  p: 0.9,
                  '&:hover': { background: 'rgba(255, 255, 255, 0.16)', transform: 'scale(1.04)' },
                  transition: 'all 0.2s',
                }}
              >
                <Badge badgeContent={unreadCount + dmUnread} color="error" max={99}>
                  <UserAdd01Icon size={20} />
                </Badge>
              </IconButton>
              {/* Desktop filler for symmetry */}
              <Box sx={{ width: 38, display: { xs: 'none', lg: 'block' } }} />
            </Box>
          </Box>

          {/* Liquid Glass Pill Tabs */}
          <Box sx={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: { xs: 'flex-start', sm: 'center' }, px: 1, pb: 1 }}>
            <Tabs
              value={activeTab}
              onChange={(_, v) => setActiveTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                minHeight: 40,
                maxWidth: '100%',
                '& .MuiTabs-indicator': {
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.95) 0%, rgba(139, 92, 246, 0.95) 100%)',
                  borderRadius: '9999px',
                  boxShadow: '0 4px 16px rgba(99, 102, 241, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
                  zIndex: 0,
                },
                '& .MuiTab-root': {
                  minHeight: 38,
                  zIndex: 1,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  color: 'rgba(255, 255, 255, 0.65)',
                  borderRadius: '9999px',
                  px: { xs: 1.6, sm: 2.2 },
                  py: 0.6,
                  minWidth: 'auto',
                  transition: 'all 0.2s',
                  '&.Mui-selected': {
                    color: '#ffffff',
                  },
                },
              }}
            >
              <Tab value="home" icon={<Home01Icon size={17} />} iconPosition="start" label="Home" />
              <Tab value="wall" icon={<NewsIcon size={17} />} iconPosition="start" label="Wall" />
              <Tab value="store" icon={<GridIcon size={17} />} iconPosition="start" label="Store" />
              <Tab value="scroll" icon={<MouseScroll01Icon size={17} />} iconPosition="start" label="Scroll" />
              <Tab value="watch" icon={<PlayIcon size={17} />} iconPosition="start" label="Watch" />
              <Tab value="read" icon={<Book01Icon size={17} />} iconPosition="start" label="Read" />
              <Tab value="ask" icon={<HelpCircleIcon size={17} />} iconPosition="start" label="Ask" />
            </Tabs>
          </Box>
        </Box>

        {/* Tab Content */}
        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0, zIndex: 1 }}>
          {activeTab === 'home' && (
            <HomeTab onUserClick={handleUserClick} />
          )}
          {activeTab === 'wall' && (
            <Box sx={{ width: '100%', flex: 1, position: 'relative', overflow: 'hidden' }}>
              <Box
                ref={scrollContainerRef}
                onScroll={handleScroll}
                sx={{ width: '100%', height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <FeedPage onBack={() => setActiveTab('home')} />
              </Box>
              <AnimatePresence>
                {showScrollTop && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.8 }}
                    style={{ position: 'absolute', bottom: 24, right: 24, zIndex: 10 }}
                  >
                    <IconButton
                      onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                      sx={{
                        background: 'linear-gradient(135deg, #6366f1, #7c3aed)', color: 'white', p: 1.5,
                        boxShadow: '0 8px 24px rgba(99, 102, 241, 0.5)',
                        '&:hover': { opacity: 0.95, transform: 'translateY(-2px)' },
                        transition: '0.2s'
                      }}
                    >
                      <ArrowUp01Icon size={24} />
                    </IconButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          )}
          {activeTab === 'store' && <StoreTab />}
          {activeTab === 'watch' && <WatchTab />}
          {activeTab === 'read' && <ReadTab />}
          {activeTab === 'scroll' && (
            <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
              <ScrollPage />
            </Box>
          )}
          {activeTab === 'ask' && (
            <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0, position: 'relative' }}>
              <Box sx={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.6, pointerEvents: 'none' }}>
                <SoftAurora
                  speed={0.6}
                  scale={1.5}
                  brightness={1}
                  color1="#f7f7f7"
                  color2="#e100ff"
                  noiseFrequency={2.5}
                  noiseAmplitude={1}
                  bandHeight={0.5}
                  bandSpread={1}
                  octaveDecay={0.1}
                  layerOffset={0}
                  colorSpeed={1}
                  enableMouseInteraction
                  mouseInfluence={0.25}
                />
              </Box>
              <Box sx={{ position: 'relative', zIndex: 1, height: '100%' }}>
                <XarvisChat />
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* ── Desktop Right Friends Panel ─────────────────────────────────── */}
      <Box sx={{ display: { xs: 'none', lg: 'flex' }, height: '100%' }}>
        <FriendsPanel
          isCompact={isCompact}
          onUserClick={handleUserClick}
          dmUnread={dmUnread}
          unreadCount={unreadCount}
          onOpenDm={(target) => {
            if (target && target._id) {
              setInboxTarget(target);
              setInboxOpen(true);
            } else {
              setDmAnchor(target?.currentTarget || target);
            }
          }}
          onOpenNotif={(e) => setNotifAnchor(e?.currentTarget || e)}
          onOpenWall={() => setActiveTab('wall')}
        />
      </Box>

      {/* ── Mobile/Tablet Right Drawer ──────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={mobileRightOpen}
        onClose={() => setMobileRightOpen(false)}
        PaperProps={{
          sx: {
            width: 280,
            background: 'rgba(8, 12, 24, 0.94)',
            backdropFilter: 'blur(30px) saturate(200%)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.15)',
          }
        }}
      >
        <FriendsPanel
          isCompact={false}
          onUserClick={(e, u) => {
            handleUserClick(e, u);
            setMobileRightOpen(false);
          }}
          dmUnread={dmUnread}
          unreadCount={unreadCount}
          onOpenDm={(target) => {
            setMobileRightOpen(false);
            if (target && target._id) {
              setInboxTarget(target);
              setInboxOpen(true);
            } else {
              setDmAnchor(target?.currentTarget || target);
            }
          }}
          onOpenNotif={(e) => {
            setMobileRightOpen(false);
            setNotifAnchor(e?.currentTarget || e);
          }}
          onOpenWall={() => {
            setMobileRightOpen(false);
            setActiveTab('wall');
          }}
          onCloseMobile={() => setMobileRightOpen(false)}
        />
      </Drawer>

      {/* ── Password Dialog ───────────────────────────────────────────────── */}
      {passwordPrompt && (
        <Box sx={{
          position: 'fixed', inset: 0, zIndex: 1400, display: 'flex',
          alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(10px)', p: 2
        }}>
          <Box sx={{
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.09) 0%, rgba(15, 23, 42, 0.88) 60%)',
            backdropFilter: 'blur(30px) saturate(200%)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: 3.5,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
            p: { xs: 2.5, sm: 3.5 }, width: '100%', maxWidth: 360
          }}>
            <Typography variant="h6" fontWeight={700} mb={0.5} sx={{ color: '#ffffff' }}>Password Required</Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.65)', mb: 2 }}>
              # {passwordPrompt.name} is password protected
            </Typography>
            <TextField
              fullWidth autoFocus type="password" label="Room Password" size="small"
              sx={{ mb: 2.5, '& .MuiOutlinedInput-root': { borderRadius: 2.5, background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#fff', '& fieldset': { border: 'none' } } }}
              value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom(passwordPrompt, passwordInput)}
            />
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button fullWidth variant="outlined" onClick={() => { setPasswordPrompt(null); setPasswordInput(''); }}
                sx={{ borderRadius: 2, borderColor: 'rgba(255, 255, 255, 0.18)', color: 'rgba(255, 255, 255, 0.7)', textTransform: 'none' }}>
                Cancel
              </Button>
              <Button fullWidth variant="contained" disabled={joining}
                sx={{ borderRadius: 2, background: 'linear-gradient(135deg, #6366f1, #7c3aed)', boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)', textTransform: 'none', fontWeight: 600 }}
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
        onCreated={(room) => { }}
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
        onClose={() => {
          setProfileOpen(false);
          setProfileTarget(null);
        }}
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
