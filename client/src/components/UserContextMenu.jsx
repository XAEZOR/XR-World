import { useState } from 'react';
import {
  Popover, Box, Avatar, Typography, Button, Divider, IconButton, Tooltip,
  Menu, MenuItem, ListItemIcon, ListItemText
} from '@mui/material';
import {
  Person, ChatBubbleOutline, Block, VolumeOff, SettingsAccessibility,
  WarningAmber, DeleteOutline, MoreVert
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { adminApi } from '../api/client';
import toast from 'react-hot-toast';

const RANK_LABELS = {
  11: 'Owner', 10: 'SuperAdmin', 9: 'Admin', 8: 'Moderator',
  2: 'VIP', 1: 'User', 0: 'Guest'
};
const RANK_COLORS = {
  11: '#fbbf24', 10: '#f472b6', 9: '#a78bfa', 8: '#60a5fa',
  2: '#34d399', 1: '#9ca3af', 0: '#6b7280'
};

export default function UserContextMenu({ anchorEl, onClose, targetUser, onOpenInbox, onOpenProfile }) {
  const { user } = useAuthStore();
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);

  const open = Boolean(anchorEl);

  if (!targetUser) return null;

  const isSelf = user?._id === targetUser._id;
  const canAct = !isSelf && user?.rank > targetUser.rank && user?.rank >= 8;

  const handleAction = async (actionStr, params = {}) => {
    try {
      if (actionStr === 'ban') {
        await adminApi.ban(targetUser._id, { duration: 0, reason: 'Admin action via popup' });
        toast.success(`Banned ${targetUser.username}`);
      } else if (actionStr === 'kick') {
        await adminApi.kick(targetUser._id, { duration: 5, roomId: params.roomId });
        toast.success(`Kicked ${targetUser.username}`);
      } else if (actionStr === 'mute') {
        await adminApi.mute(targetUser._id, { duration: 15 });
        toast.success(`Muted ${targetUser.username}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    }
    setActionMenuAnchor(null);
    onClose();
  };

  return (
    <>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={onClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        PaperProps={{
          sx: {
            width: 260,
            background: '#18181b',
            border: '1px solid #27272a',
            borderRadius: 2,
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
            mt: 0.5,
            overflow: 'hidden'
          }
        }}
      >
        {/* Header / Avatar block */}
        <Box sx={{
          background: 'linear-gradient(to bottom, #1f2937, #18181b)',
          p: 2, textAlign: 'center', position: 'relative'
        }}>
          {canAct && (
            <IconButton
              size="small"
              onClick={(e) => setActionMenuAnchor(e.currentTarget)}
              sx={{ position: 'absolute', top: 8, right: 8, color: 'text.secondary' }}
            >
              <MoreVert fontSize="small" />
            </IconButton>
          )}

          <Avatar
            src={targetUser.avatar ? `/uploads/${targetUser.avatar}` : undefined}
            sx={{ width: 64, height: 64, mx: 'auto', mb: 1, border: '2px solid #27272a' }}
          >
            {targetUser.username?.[0]?.toUpperCase()}
          </Avatar>
          
          <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {targetUser.username}
          </Typography>
          
          <Typography
            variant="caption"
            sx={{ color: RANK_COLORS[targetUser.rank] || '#9ca3af', fontWeight: 600 }}
          >
            {RANK_LABELS[targetUser.rank] || 'User'}
          </Typography>
          
          <Box sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
              {targetUser.mood || 'No mood set'}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: '#27272a' }} />

        {/* Action Buttons */}
        <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button
            fullWidth variant="outlined" startIcon={<Person />}
            sx={{ justifyContent: 'flex-start', color: '#e4e4e7', borderColor: '#3f3f46' }}
            onClick={() => { if(onOpenProfile) onOpenProfile(targetUser); onClose(); }}
          >
            View Profile
          </Button>
          {!isSelf && (
            <Button
              fullWidth variant="contained" startIcon={<ChatBubbleOutline />}
              sx={{ justifyContent: 'flex-start', background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
              onClick={() => { if(onOpenInbox) onOpenInbox(targetUser); onClose(); }}
            >
              Private Message
            </Button>
          )}
        </Box>
      </Popover>

      {/* Admin Action Sub-menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={() => setActionMenuAnchor(null)}
        PaperProps={{ sx: { background: '#27272a', border: '1px solid #3f3f46', minWidth: 160 } }}
      >
        <Typography variant="caption" sx={{ px: 2, py: 0.5, color: '#9ca3af', fontWeight: 700 }}>
          MODERATION
        </Typography>
        <MenuItem onClick={() => handleAction('mute')} sx={{ fontSize: '0.875rem' }}>
          <ListItemIcon><VolumeOff fontSize="small" sx={{ color: '#fbbf24' }} /></ListItemIcon>
          <ListItemText>Mute</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleAction('kick')} sx={{ fontSize: '0.875rem' }}>
          <ListItemIcon><WarningAmber fontSize="small" sx={{ color: '#f97316' }} /></ListItemIcon>
          <ListItemText>Kick from Room</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleAction('ban')} sx={{ fontSize: '0.875rem' }}>
          <ListItemIcon><Block fontSize="small" sx={{ color: '#ef4444' }} /></ListItemIcon>
          <ListItemText>Ban completely</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
