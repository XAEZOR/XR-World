import { useState, useEffect } from 'react';
import {
  Popover, Box, Avatar, Typography, Button, Divider, IconButton,
  Menu, MenuItem, ListItemIcon, ListItemText, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select
} from '@mui/material';
import {
  Person, ChatBubbleOutline, Block, VolumeOff, AdminPanelSettings,
  WarningAmber, PersonAdd, PersonRemove, CheckCircle, HourglassEmpty, MoreVert
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { adminApi, friendApi, userApi } from '../api/client';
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
  const [friendStatus, setFriendStatus] = useState(null); // null=loading, 0=none, 1=sent, 2=received, 3=friends
  const [friendLoading, setFriendLoading] = useState(false);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedRank, setSelectedRank] = useState(targetUser?.rank || 1);

  const open = Boolean(anchorEl);

  // Load friend status when menu opens
  useEffect(() => {
    if (open && targetUser && user && targetUser._id !== user._id && targetUser.userId !== user._id) {
      const targetId = targetUser._id || targetUser.userId;
      friendApi.getStatus(targetId)
        .then((r) => setFriendStatus(r.data.status))
        .catch(() => setFriendStatus(0));
    } else {
      setFriendStatus(0);
    }
  }, [open, targetUser, user]);

  if (!targetUser) return null;

  const targetId = targetUser._id || targetUser.userId;
  const isSelf = user?._id === targetId;
  const canAct = !isSelf && user?.rank > (targetUser.rank ?? 0) && user?.rank >= 8;

  const handleFriendAction = async () => {
    if (!user) return toast.error('Must be logged in');
    setFriendLoading(true);
    try {
      if (friendStatus === 0) {
        await friendApi.sendRequest(targetId);
        setFriendStatus(1);
        toast.success(`Friend request sent to ${targetUser.username}!`);
      } else if (friendStatus === 2) {
        await friendApi.respond(targetId, 'accept');
        setFriendStatus(3);
        toast.success(`You are now friends with ${targetUser.username}!`);
      } else if (friendStatus === 3) {
        await friendApi.removeFriend(targetId);
        setFriendStatus(0);
        toast(`Removed ${targetUser.username} from friends`, {
          style: { background: '#27272a', color: '#fafafa' }
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    } finally {
      setFriendLoading(false);
    }
  };

  const handleModAction = async (actionStr) => {
    try {
      if (actionStr === 'ban') {
        await adminApi.ban(targetId, { duration: 0, reason: 'Admin action via popup' });
        toast.success(`Banned ${targetUser.username}`);
      } else if (actionStr === 'kick') {
        await adminApi.kick(targetId, { duration: 5 });
        toast.success(`Kicked ${targetUser.username}`);
      } else if (actionStr === 'mute') {
        await adminApi.mute(targetId, { duration: 15 });
        toast.success(`Muted ${targetUser.username}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    }
    setActionMenuAnchor(null);
    onClose();
  };

  const friendButton = () => {
    if (isSelf) return null;
    if (friendStatus === null) return (
      <Button fullWidth variant="outlined" disabled startIcon={<CircularProgress size={14} />}
        sx={{ justifyContent: 'flex-start', color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
        Loading...
      </Button>
    );
    if (friendStatus === 0) return (
      <Button fullWidth variant="outlined" startIcon={friendLoading ? <CircularProgress size={14}/> : <PersonAdd />}
        disabled={friendLoading}
        sx={{ justifyContent: 'flex-start', color: '#34d399', borderColor: '#34d399', '&:hover': { background: 'rgba(52,211,153,0.08)' } }}
        onClick={handleFriendAction}>
        Add Friend
      </Button>
    );
    if (friendStatus === 1) return (
      <Button fullWidth variant="outlined" startIcon={<HourglassEmpty />} disabled
        sx={{ justifyContent: 'flex-start', color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
        Request Sent
      </Button>
    );
    if (friendStatus === 2) return (
      <Button fullWidth variant="contained" startIcon={friendLoading ? <CircularProgress size={14}/> : <CheckCircle />}
        disabled={friendLoading}
        sx={{ justifyContent: 'flex-start', background: 'linear-gradient(135deg, #34d399, #059669)' }}
        onClick={handleFriendAction}>
        Accept Request
      </Button>
    );
    if (friendStatus === 3) return (
      <Button fullWidth variant="outlined" startIcon={friendLoading ? <CircularProgress size={14}/> : <PersonRemove />}
        disabled={friendLoading}
        sx={{ justifyContent: 'flex-start', color: '#f87171', borderColor: '#f87171', '&:hover': { background: 'rgba(248,113,113,0.08)' } }}
        onClick={handleFriendAction}>
        Remove Friend
      </Button>
    );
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
            background: 'var(--bg-800)',
            border: '1px solid var(--border)',
            borderRadius: 2,
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
            mt: 0.5,
            overflow: 'hidden',
            color: 'var(--text-primary)'
          }
        }}
      >
        {/* Header / Avatar block */}
        <Box sx={{
          background: 'linear-gradient(to bottom, var(--bg-700), var(--bg-800))',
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
            sx={{ width: 64, height: 64, mx: 'auto', mb: 1, border: '2px solid var(--border)' }}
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

        <Divider sx={{ borderColor: 'var(--border)' }} />

        {/* Action Buttons */}
        <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button
            fullWidth variant="outlined" startIcon={<Person />}
            sx={{ justifyContent: 'flex-start', color: 'var(--text-primary)', borderColor: 'var(--border)', '&:hover': { background: 'var(--bg-700)' } }}
            onClick={() => { if (onOpenProfile) onOpenProfile(targetUser); onClose(); }}
          >
            View Profile
          </Button>
          {!isSelf && (
            <Button
              fullWidth variant="contained" startIcon={<ChatBubbleOutline />}
              sx={{ justifyContent: 'flex-start', background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
              onClick={() => { if (onOpenInbox) onOpenInbox(targetUser); onClose(); }}
            >
              Private Message
            </Button>
          )}
          {friendButton()}
          {!isSelf && (
            <Button
              fullWidth variant="outlined" color="error" startIcon={<Block />}
              sx={{ justifyContent: 'flex-start', mt: 1 }}
              onClick={async () => {
                try {
                  await userApi.addIgnore(targetId);
                  toast.success('User ignored');
                  onClose();
                } catch (err) {
                  toast.error('Failed to ignore user');
                }
              }}
            >
              Ignore
            </Button>
          )}
        </Box>
      </Popover>

      {/* Admin Action Sub-menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={() => setActionMenuAnchor(null)}
        PaperProps={{ sx: { background: 'var(--bg-700)', border: '1px solid var(--border)', minWidth: 160, color: 'var(--text-primary)' } }}
      >
        <Typography variant="caption" sx={{ px: 2, py: 0.5, color: '#9ca3af', fontWeight: 700 }}>
          MODERATION
        </Typography>
        <MenuItem onClick={() => handleModAction('mute')} sx={{ fontSize: '0.875rem' }}>
          <ListItemIcon><VolumeOff fontSize="small" sx={{ color: '#fbbf24' }} /></ListItemIcon>
          <ListItemText>Mute (15 min)</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleModAction('kick')} sx={{ fontSize: '0.875rem' }}>
          <ListItemIcon><WarningAmber fontSize="small" sx={{ color: '#f97316' }} /></ListItemIcon>
          <ListItemText>Kick from Room</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleModAction('ban')} sx={{ fontSize: '0.875rem' }}>
          <ListItemIcon><Block fontSize="small" sx={{ color: '#ef4444' }} /></ListItemIcon>
          <ListItemText>Ban completely</ListItemText>
        </MenuItem>
        {user?.rank >= 9 && (
          <MenuItem onClick={() => { setRoleDialogOpen(true); setActionMenuAnchor(null); }} sx={{ fontSize: '0.875rem' }}>
            <ListItemIcon><AdminPanelSettings fontSize="small" sx={{ color: '#a78bfa' }} /></ListItemIcon>
            <ListItemText>Change Role</ListItemText>
          </MenuItem>
        )}
      </Menu>

      {/* Role Change Dialog */}
      <Dialog open={roleDialogOpen} onClose={() => setRoleDialogOpen(false)} PaperProps={{ sx: { background: 'var(--bg-800)', border: '1px solid var(--border)', width: 300, color: 'var(--text-primary)' } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', pb: 1 }}>Change Role</DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          <FormControl fullWidth size="small" sx={{ mt: 1 }}>
            <InputLabel>Select Rank</InputLabel>
            <Select value={selectedRank} label="Select Rank" onChange={(e) => setSelectedRank(e.target.value)}>
              {Object.entries(RANK_LABELS).map(([val, label]) => {
                const rankVal = Number(val);
                // Users can only set ranks below their own rank
                if (rankVal >= user?.rank) return null;
                return <MenuItem key={val} value={rankVal}>{label} ({rankVal})</MenuItem>;
              })}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setRoleDialogOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained"
            sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
            onClick={async () => {
              try {
                await adminApi.setRank(targetId, selectedRank);
                toast.success(`Role updated to ${RANK_LABELS[selectedRank]}`);
                setRoleDialogOpen(false);
                onClose();
              } catch (err) {
                toast.error(err.response?.data?.error || 'Failed to update role');
              }
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
