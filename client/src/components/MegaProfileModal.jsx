import { useState, useRef, useEffect } from 'react';
import {
  Dialog, Box, Typography, Avatar, IconButton, Grid, Button,
  Tab, Tabs, TextField, Chip, CircularProgress,
  Select, MenuItem, FormControl, InputLabel, Alert,
} from '@mui/material';
import {
  CameraAlt, Edit, Mood, Lock, Info, ColorLens, People,
  PrivacyTip, Email, Delete, PersonAdd, PersonRemove,
  CheckCircle, HourglassEmpty, Cake, Public, AccessTime, Close,
  Wc, Key, Visibility, VisibilityOff, Warning
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { userApi, friendApi, adminApi } from '../api/client';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import { getRankInfo } from '../constants/ranks';
import RankIcon from './RankIcon';
import { getMediaUrl } from '../utils/media.js';

const GENDER_LABELS = { 0: 'Not specified', 1: 'Male', 2: 'Female' };

export default function MegaProfileModal({ open, onClose, targetUser }) {
  const { user, updateUser, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [tab, setTab] = useState(0);
  const [loadedProfile, setLoadedProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const [editSection, setEditSection] = useState(null);
  const [form, setForm] = useState({
    username: '', mood: '', about: '', usernameColor: '#fafafa',
    age: '', country: '', gender: 0, email: '', privateMode: 0,
    currentPassword: '', newPassword: '', confirmPassword: '',
    deletePassword: '', emailPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({ current: false, newP: false, confirm: false });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  // Friend state
  const [friendStatus, setFriendStatus] = useState(null);
  const [friendLoading, setFriendLoading] = useState(false);
  
  // Lists state
  const [friendsList, setFriendsList] = useState([]);
  const [ignoresList, setIgnoresList] = useState([]);

  if (!user) return null;

  const isSelf = !targetUser || (targetUser._id || targetUser.userId) === user._id;
  const targetIdStr = targetUser ? String(targetUser._id || targetUser.userId || targetUser.id || '') : '';
  const myIdStr = String(user._id || user.id || '');
  const isSelf = !targetUser || (targetIdStr !== '' && targetIdStr === myIdStr);
  const displayUser = isSelf ? user : (loadedProfile || targetUser);
  const canEditOther = !isSelf && user.rank >= 8 && user.rank > (displayUser.rank ?? 0);

  useEffect(() => {
    if (!open) {
      setLoadedProfile(null);
      setFriendStatus(null);
      setEditSection(null);
      setTab(0);
      setDeleteConfirm(false);
      return;
    }
    if (!isSelf && targetUser) {
    if (isSelf) {
      setLoadedProfile(null);
      setLoadingProfile(false);
      setFriendStatus(null);
      return;
    }
    if (targetUser) {
      const targetId = targetUser._id || targetUser.userId;
      setLoadingProfile(true);
      Promise.all([
        userApi.getProfile(targetId),
        friendApi.getStatus(targetId),
      ]).then(([profileRes, friendRes]) => {
        setLoadedProfile(profileRes.data.user);
        setFriendStatus(friendRes.data.status);
      }).catch(() => {
        setLoadedProfile(targetUser);
        setFriendStatus(0);
      }).finally(() => setLoadingProfile(false));
    }
  }, [open, targetUser]);
  }, [open, targetUser, isSelf]);

  const handleUpload = async (file, type) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      let res;
      if (!isSelf && canEditOther) {
        const targetId = displayUser._id || displayUser.userId;
        res = type === 'avatar' ? await adminApi.uploadAvatar(targetId, formData) : await adminApi.uploadCover(targetId, formData);
      } else {
        res = type === 'avatar' ? await userApi.uploadAvatar(formData) : await userApi.uploadCover(formData);
      }
      
      if (res.data?.user) {
        if (isSelf) {
          updateUser(res.data.user);
        } else {
          setLoadedProfile(res.data.user);
        }
        toast.success(`${type} updated!`);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(err.response?.data?.error || `Failed to upload ${type}`);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editSection === 'username') {
        await userApi.updateUsername(form.username);
      } else if (editSection === 'password') {
        if (form.newPassword !== form.confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }
        await userApi.changePassword(form.currentPassword, form.newPassword);
        toast.success('Password changed!');
        setEditSection(null);
        return;
      } else if (editSection === 'email') {
        await userApi.updateEmail(form.email, form.emailPassword);
        toast.success('Email updated!');
        setEditSection(null);
        return;
      } else {
        const payloadMap = {
          mood: { mood: form.mood },
          about: { about: form.about },
          usernameColor: { usernameColor: form.usernameColor },
          age: { age: Number(form.age) },
          country: { country: form.country.slice(0, 2).toUpperCase() },
          gender: { gender: Number(form.gender) },
          privacy: { privateMode: Number(form.privateMode) },
        };
        const payload = payloadMap[editSection];
        if (payload) {
          if (!isSelf && canEditOther) {
            await adminApi.updateUserProfile(displayUser._id || displayUser.userId, payload);
          } else {
            await userApi.updateProfile(payload);
          }
        }
      }
      
      if (isSelf) {
        const updatedRes = await userApi.getProfile(user._id);
        updateUser(updatedRes.data.user);
      } else {
        const updatedRes = await userApi.getProfile(displayUser._id || displayUser.userId);
        setLoadedProfile(updatedRes.data.user);
      }
      toast.success('Saved!');
      setEditSection(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deleteConfirm) { setDeleteConfirm(true); return; }
    setSaving(true);
    try {
      await userApi.deleteAccount(form.deletePassword);
      toast.success('Account deleted. Goodbye!');
      onClose();
      logout();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete account');
    } finally {
      setSaving(false);
    }
  };

  const handleFriendAction = async () => {
    if (!user) return;
    const targetId = displayUser._id || displayUser.userId;
    setFriendLoading(true);
    try {
      if (friendStatus === 0) { await friendApi.sendRequest(targetId); setFriendStatus(1); toast.success('Friend request sent!'); }
      else if (friendStatus === 2) { await friendApi.respond(targetId, 'accept'); setFriendStatus(3); toast.success('You are now friends!'); }
      else if (friendStatus === 3) { await friendApi.removeFriend(targetId); setFriendStatus(0); toast('Removed from friends', { style: { background: 'var(--bg-700)', color: 'var(--text-primary)' } }); }
    } catch (err) { toast.error(err.response?.data?.error || 'Action failed'); }
    finally { setFriendLoading(false); }
  };

  const rankInfo = getRankInfo(displayUser.rank);

  const FriendButton = () => {
    if (isSelf || friendStatus === null) return null;
    const cfg = {
      0: { label: 'Add Friend', icon: <PersonAdd sx={{ fontSize: 18 }} />, sx: { color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.4)', background: 'rgba(52, 211, 153, 0.08)' } },
      1: { label: 'Request Sent', icon: <HourglassEmpty sx={{ fontSize: 18 }} />, sx: { color: 'rgba(255, 255, 255, 0.5)', borderColor: 'rgba(255, 255, 255, 0.15)', background: 'rgba(255, 255, 255, 0.04)' }, disabled: true },
      2: { label: 'Accept Request', icon: <CheckCircle sx={{ fontSize: 18 }} />, sx: { background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }, variant: 'contained' },
      3: { label: 'Remove Friend', icon: <PersonRemove sx={{ fontSize: 18 }} />, sx: { color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.4)', background: 'rgba(239, 68, 68, 0.08)' } },
    }[friendStatus];
    if (!cfg) return null;
    return (
      <Button
        variant={cfg.variant || 'outlined'}
        startIcon={friendLoading ? <CircularProgress size={14} color="inherit" /> : cfg.icon}
        disabled={friendLoading || cfg.disabled}
        onClick={handleFriendAction}
        sx={{
          borderRadius: '14px',
          textTransform: 'none',
          fontWeight: 700,
          fontSize: '0.8rem',
          px: 2,
          py: 0.6,
          backdropFilter: 'blur(10px)',
          ...cfg.sx,
          '&:hover': { opacity: 0.9, transform: 'translateY(-1px)' },
        }}
      >
        {cfg.label}
      </Button>
    );
  };

  const InfoRow = ({ icon, label, value }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.2,
        borderRadius: '14px',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        mb: 1,
      }}
    >
      <Box
        sx={{
          color: '#818cf8',
          display: 'flex',
          p: 0.8,
          borderRadius: '10px',
          background: 'rgba(99, 102, 241, 0.12)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="caption" sx={{ display: 'block', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255, 255, 255, 0.5)', fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600, fontSize: '0.82rem' }} noWrap>
          {value || 'Not set'}
        </Typography>
      </Box>
    </Box>
  );

  // ── Edit section renderer ─────────────────────────────────────────────────
  const renderEditSection = () => {
    if (!editSection) return null;

    const back = () => setEditSection(null);

    const glassInputSx = {
      '& .MuiOutlinedInput-root': {
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '14px',
        color: '#fff',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)',
        '& fieldset': { border: 'none' },
        '&:hover': { border: '1px solid rgba(255, 255, 255, 0.22)' },
        '&.Mui-focused': { border: '1px solid #6366f1', boxShadow: '0 0 14px rgba(99,102,241,0.25)' },
      },
      '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.6)' },
    };

    if (editSection === 'theme') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>App Theme</Typography>
        </Box>
        <FormControl fullWidth size="small" sx={{ mb: 2.5, ...glassInputSx }}>
          <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>Select Theme</InputLabel>
          <Select
            value={theme}
            label="Select Theme"
            onChange={(e) => {
              setTheme(e.target.value);
              toast.success('Theme applied!');
            }}
            sx={{ color: '#fff' }}
          >
            <MenuItem value="dark">Dark Theme</MenuItem>
            <MenuItem value="light">Light Theme</MenuItem>
            <MenuItem value="messenger">Messenger Theme</MenuItem>
            <MenuItem value="discord">Discord Theme</MenuItem>
            <MenuItem value="whatsapp">WhatsApp Theme</MenuItem>
            <MenuItem value="telegram">Telegram Theme</MenuItem>
          </Select>
        </FormControl>
        <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Back</Button>
      </Box>
    );

    if (editSection === 'password') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Change Password</Typography>
        </Box>
        {['current', 'newP', 'confirm'].map((key) => {
          const labels = { current: 'Current Password', newP: 'New Password', confirm: 'Confirm New Password' };
          const fields = { current: 'currentPassword', newP: 'newPassword', confirm: 'confirmPassword' };
          return (
            <TextField
              key={key}
              fullWidth
              size="small"
              label={labels[key]}
              type={showPasswords[key] ? 'text' : 'password'}
              value={form[fields[key]]}
              onChange={(e) => setForm({ ...form, [fields[key]]: e.target.value })}
              sx={{ mb: 1.8, ...glassInputSx }}
              InputProps={{
                endAdornment: (
                  <IconButton onClick={() => setShowPasswords(s => ({ ...s, [key]: !s[key] }))} size="small" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                    {showPasswords[key] ? <VisibilityOff sx={{ fontSize: 16 }} /> : <Visibility sx={{ fontSize: 16 }} />}
                  </IconButton>
                )
              }}
            />
          );
        })}
        {form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword && (
          <Alert severity="error" sx={{ mb: 1.8, py: 0.25, borderRadius: '12px' }}>Passwords do not match</Alert>
        )}
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
          <Button
            variant="contained"
            disabled={saving || !form.currentPassword || !form.newPassword || form.newPassword !== form.confirmPassword}
            onClick={handleSave}
            sx={{
              borderRadius: '14px',
              py: 0.8,
              px: 2.5,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 6px 20px rgba(99,102,241,0.4)',
              textTransform: 'none',
              fontWeight: 700,
            }}
          >
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Change Password'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>
            Cancel
          </Button>
        </Box>
      </Box>
    );

    if (editSection === 'gender') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Edit Gender</Typography>
        </Box>
        <FormControl fullWidth size="small" sx={{ mb: 2.5, ...glassInputSx }}>
          <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>Gender</InputLabel>
          <Select value={form.gender} label="Gender" onChange={(e) => setForm({ ...form, gender: e.target.value })} sx={{ color: '#fff' }}>
            <MenuItem value={0}>Not specified</MenuItem>
            <MenuItem value={1}>Male</MenuItem>
            <MenuItem value={2}>Female</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave} sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', textTransform: 'none', fontWeight: 700 }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'email') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Change Email Address</Typography>
        </Box>
        <TextField fullWidth size="small" label="New Email Address" type="email"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} 
          sx={{ mb: 1.8, ...glassInputSx }} />
        <TextField fullWidth size="small" label="Current Password" type={showPasswords.current ? 'text' : 'password'}
          value={form.emailPassword} onChange={(e) => setForm({ ...form, emailPassword: e.target.value })} 
          sx={{ mb: 1.8, ...glassInputSx }}
          InputProps={{ endAdornment: (
            <IconButton onClick={() => setShowPasswords(s => ({ ...s, current: !s.current }))} size="small" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              {showPasswords.current ? <VisibilityOff sx={{ fontSize: 16 }} /> : <Visibility sx={{ fontSize: 16 }} />}
            </IconButton>
          ) }}
        />
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
          <Button variant="contained" disabled={saving || !form.email || !form.emailPassword} onClick={handleSave}
            sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', textTransform: 'none', fontWeight: 700 }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Update Email'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'privacy') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Privacy Settings</Typography>
        </Box>
        <FormControl fullWidth size="small" sx={{ mb: 2.5, ...glassInputSx }}>
          <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>Who can message me?</InputLabel>
          <Select value={form.privateMode} label="Who can message me?" onChange={(e) => setForm({ ...form, privateMode: e.target.value })} sx={{ color: '#fff' }}>
            <MenuItem value={0}>Everyone</MenuItem>
            <MenuItem value={1}>Friends Only</MenuItem>
            <MenuItem value={2}>Nobody</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave}
            sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', textTransform: 'none', fontWeight: 700 }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'friends') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Manage Friends</Typography>
        </Box>
        <Box sx={{ maxHeight: 220, overflowY: 'auto', mb: 2.5, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
          {friendsList.length === 0 ? (
            <Typography variant="body2" sx={{ p: 3, textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>You have no friends yet.</Typography>
          ) : (
            friendsList.map(f => (
              <Box key={f._id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar src={f.avatar ? getMediaUrl(f.avatar) : undefined} sx={{ width: 34, height: 34 }}>{f.username?.[0]}</Avatar>
                  <Typography variant="body2" fontWeight={600} color="#fff">{f.username}</Typography>
                </Box>
                <Button size="small" color="error" variant="outlined"
                  sx={{ borderRadius: '10px', textTransform: 'none' }}
                  onClick={async () => {
                    if (confirm(`Remove ${f.username} from friends?`)) {
                      await friendApi.removeFriend(f._id);
                      setFriendsList(friendsList.filter(fr => fr._id !== f._id));
                      toast.success('Friend removed');
                    }
                  }}>Remove</Button>
              </Box>
            ))
          )}
        </Box>
        <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Back</Button>
      </Box>
    );

    if (editSection === 'ignores') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Manage Ignores</Typography>
        </Box>
        <Box sx={{ maxHeight: 220, overflowY: 'auto', mb: 2.5, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
          {ignoresList.length === 0 ? (
            <Typography variant="body2" sx={{ p: 3, textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>You are not ignoring anyone.</Typography>
          ) : (
            ignoresList.map(u => (
              <Box key={u._id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar src={u.avatar ? getMediaUrl(u.avatar) : undefined} sx={{ width: 34, height: 34 }}>{u.username?.[0]}</Avatar>
                  <Typography variant="body2" fontWeight={600} color="#fff">{u.username}</Typography>
                </Box>
                <Button size="small" color="primary" variant="outlined"
                  sx={{ borderRadius: '10px', textTransform: 'none' }}
                  onClick={async () => {
                    await userApi.removeIgnore(u._id);
                    setIgnoresList(ignoresList.filter(ig => ig._id !== u._id));
                    toast.success('User unignored');
                  }}>Unignore</Button>
              </Box>
            ))
          )}
        </Box>
        <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Back</Button>
      </Box>
    );

    if (editSection === 'deleteAccount') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700} color="#f87171">Delete Account</Typography>
        </Box>
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '14px' }}>
          This action is <strong>permanent</strong>. All your messages, profile data, and friends will be deleted forever.
        </Alert>
        {!deleteConfirm ? (
          <Button fullWidth variant="contained" color="error" startIcon={<Warning />} onClick={() => setDeleteConfirm(true)} sx={{ borderRadius: '14px', py: 1 }}>
            I understand, proceed to delete
          </Button>
        ) : (
          <>
            <TextField fullWidth size="small" label="Enter your password to confirm" type="password"
              value={form.deletePassword} onChange={(e) => setForm({ ...form, deletePassword: e.target.value })}
              sx={{ mb: 2.5, ...glassInputSx }} />
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button variant="contained" color="error" disabled={saving || !form.deletePassword}
                onClick={handleDeleteAccount} sx={{ borderRadius: '14px', py: 0.8, textTransform: 'none', fontWeight: 700 }}>
                {saving ? <CircularProgress size={18} color="inherit" /> : 'Delete My Account'}
              </Button>
              <Button variant="outlined" onClick={() => { setDeleteConfirm(false); setEditSection(null); }}
                sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
            </Box>
          </>
        )}
      </Box>
    );

    if (editSection === 'usernameColor') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Username Color</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
          <input type="color" value={form.usernameColor || '#fafafa'}
            onChange={(e) => setForm({ ...form, usernameColor: e.target.value })}
            style={{ width: 48, height: 48, border: 'none', borderRadius: 12, cursor: 'pointer', background: 'transparent' }}
          />
          <TextField size="small" value={form.usernameColor}
            onChange={(e) => setForm({ ...form, usernameColor: e.target.value })} sx={{ flex: 1, ...glassInputSx }} />
        </Box>
        <Typography variant="body1" sx={{ color: form.usernameColor, fontWeight: 700, mb: 2.5 }}>
          Preview: {displayUser.username}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave}
            sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', textTransform: 'none', fontWeight: 700 }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'about') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>About Me</Typography>
        </Box>
        <TextField fullWidth multiline rows={5} size="small" autoFocus value={form.about}
          onChange={(e) => setForm({ ...form, about: e.target.value })}
          inputProps={{ maxLength: 900 }} helperText={`${form.about.length}/900`}
          sx={{ mb: 2.5, ...glassInputSx, '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.45)' } }} />
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave}
            sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', textTransform: 'none', fontWeight: 700 }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
        </Box>
      </Box>
    );

    // Generic text field
    const fieldLabels = { username: 'Username', mood: 'Mood', age: 'Age', country: 'Country Code (e.g. US)' };
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small" sx={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Edit {fieldLabels[editSection] || editSection}</Typography>
        </Box>
        <TextField fullWidth size="small" autoFocus value={form[editSection] || ''}
          onChange={(e) => setForm({ ...form, [editSection]: e.target.value })} 
          sx={{ mb: 2.5, ...glassInputSx }} />
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave}
            sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', textTransform: 'none', fontWeight: 700 }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderRadius: '14px', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.75)' }}>Cancel</Button>
        </Box>
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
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
          background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.92) 0%, rgba(14, 14, 22, 0.96) 100%)',
          backdropFilter: 'blur(32px) saturate(200%)',
          WebkitBackdropFilter: 'blur(32px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.5), 0 24px 70px -10px rgba(0, 0, 0, 0.85)',
          borderRadius: { xs: '22px', sm: '28px' },
          overflow: 'hidden',
          color: '#fff',
          m: { xs: 1.5, sm: 2 },
          maxHeight: { xs: '92vh', sm: '88vh' },
        },
      }}
    >
      <IconButton
        onClick={onClose}
        sx={{
          position: 'absolute',
          top: 14,
          right: 14,
          zIndex: 10,
          color: 'white',
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          '&:hover': { background: 'rgba(0, 0, 0, 0.75)' },
        }}
      >
        <Close sx={{ fontSize: 18 }} />
      </IconButton>

      {/* Cover */}
      <Box sx={{
        height: { xs: 130, sm: 170 },
        background: displayUser.cover
          ? `url(/uploads/${displayUser.cover}) center/cover`
          : `linear-gradient(135deg, ${rankInfo.color}33 0%, rgba(15, 23, 42, 0.9) 100%)`,
        position: 'relative',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      }}>
        {(isSelf || canEditOther) && (
          <>
            <IconButton onClick={() => coverInputRef.current?.click()}
              sx={{
                position: 'absolute',
                top: 14,
                right: 56,
                background: 'rgba(0, 0, 0, 0.45)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: 'white',
              }}>
              <CameraAlt sx={{ fontSize: 18 }} />
            </IconButton>
            <input type="file" hidden ref={coverInputRef} accept="image/*" onChange={(e) => handleUpload(e.target.files[0], 'cover')} />
          </>
        )}
      </Box>

      {/* Avatar + Name */}
      <Box sx={{ px: { xs: 2.5, sm: 3.5 }, display: 'flex', alignItems: 'flex-end', mb: 2, gap: 2, pt: 1, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
        <Box sx={{ position: 'relative', flexShrink: 0, mt: { xs: -6, sm: -7 } }}>
          <Avatar
            src={displayUser.avatar ? getMediaUrl(displayUser.avatar) : undefined}
            sx={{
              width: { xs: 84, sm: 98 },
              height: { xs: 84, sm: 98 },
              border: `4px solid ${rankInfo.color}`,
              boxShadow: `0 0 24px ${rankInfo.color}55, inset 0 1px 1px rgba(255,255,255,0.4)`,
              background: 'rgba(25, 25, 35, 0.9)',
              fontSize: 34,
            }}
          >
            {displayUser.username?.[0]?.toUpperCase()}
          </Avatar>
          {(isSelf || canEditOther) && (
            <>
              <IconButton onClick={() => avatarInputRef.current?.click()}
                sx={{
                  position: 'absolute',
                  bottom: 2,
                  right: 2,
                  background: 'rgba(0, 0, 0, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  width: 28,
                  height: 28,
                  backdropFilter: 'blur(10px)',
                }}>
                <CameraAlt sx={{ fontSize: 14 }} />
              </IconButton>
              <input type="file" hidden ref={avatarInputRef} accept="image/*" onChange={(e) => handleUpload(e.target.files[0], 'avatar')} />
            </>
          )}
        </Box>
        <Box sx={{ pb: 0.5, flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="h5" fontWeight={800} sx={{ color: displayUser.usernameColor || rankInfo.color, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '1.2rem', sm: '1.45rem' } }}>
              <RankIcon rank={displayUser.rank} size={32} /> {displayUser.username}
            </Typography>
            <Chip
              label=""
              size="small"
              icon={<RankIcon rank={displayUser.rank} size={18} showTooltip={false} />}
              sx={{
                background: `${rankInfo.color}22`,
                color: rankInfo.color,
                border: `1px solid ${rankInfo.color}55`,
                fontWeight: 700,
                fontSize: '0.65rem',
                borderRadius: '8px',
                '& .MuiChip-icon': { m: 0, ml: 0.5 },
                width: 34,
                height: 26,
                justifyContent: 'center',
              }}
            />
            {displayUser.isVerified && (
              <Chip
                label="✓ Verified"
                size="small"
                sx={{
                  background: 'rgba(34, 197, 94, 0.18)',
                  color: '#4ade80',
                  border: '1px solid rgba(74, 222, 128, 0.35)',
                  borderRadius: '8px',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  height: 24,
                }}
              />
            )}
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)', fontStyle: 'italic', mt: 0.4, fontSize: '0.85rem' }}>
            {displayUser.mood || 'No mood set'}
          </Typography>
          {!isSelf && <Box sx={{ mt: 1.2 }}><FriendButton /></Box>}
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', px: { xs: 2, sm: 3 } }}>
        <Tabs
          value={tab}
          onChange={(e, v) => { setTab(v); setEditSection(null); }}
          sx={{
            minHeight: 44,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              color: 'rgba(255, 255, 255, 0.55)',
              minHeight: 44,
              py: 0.5,
              '&.Mui-selected': { color: '#fff !important' },
            },
            '& .MuiTabs-indicator': {
              background: 'linear-gradient(90deg, #6366f1, #a855f7)',
              height: 3,
              borderRadius: '3px',
              boxShadow: '0 0 10px rgba(99,102,241,0.8)',
            },
          }}
        >
          <Tab label="Profile Info" />
          {(isSelf || canEditOther) && <Tab label="Edit Account" />}
        </Tabs>
      </Box>

      <Box sx={{ p: { xs: 2, sm: 3.5 }, minHeight: 260, overflowY: 'auto', maxHeight: '55vh' }}>
        {loadingProfile ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 6 }}><CircularProgress sx={{ color: '#818cf8' }} /></Box>
        ) : tab === 0 ? (
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" fontWeight={700} sx={{ letterSpacing: 1.2, mb: 1.5, display: 'block', color: 'rgba(255,255,255,0.45)', fontSize: '0.65rem' }}>
                DETAILS
              </Typography>
              <InfoRow icon={<Wc sx={{ fontSize: 18 }} />} label="Gender" value={GENDER_LABELS[displayUser.gender]} />
              <InfoRow icon={<Public sx={{ fontSize: 18 }} />} label="Country" value={displayUser.country !== 'ZZ' ? displayUser.country : null} />
              <InfoRow icon={<Cake sx={{ fontSize: 18 }} />} label="Age" value={displayUser.age > 0 ? `${displayUser.age} years old` : null} />
              <InfoRow icon={<AccessTime sx={{ fontSize: 18 }} />} label="Member Since" value={displayUser.joinDate ? dayjs(displayUser.joinDate).format('MMMM D, YYYY') : null} />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" fontWeight={700} sx={{ letterSpacing: 1.2, mb: 1.5, display: 'block', color: 'rgba(255,255,255,0.45)', fontSize: '0.65rem' }}>
                ABOUT ME
              </Typography>
              <Box
                sx={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  p: 2.2,
                  minHeight: 120,
                }}
              >
                <Typography variant="body2" sx={{ color: displayUser.about ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)', fontStyle: displayUser.about ? 'normal' : 'italic', lineHeight: 1.7, fontSize: '0.85rem' }}>
                  {displayUser.about || 'Nothing written here yet...'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        ) : (
          editSection ? renderEditSection() : (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="caption" fontWeight={700} sx={{ px: 1, pt: 0.5, pb: 1, display: 'block', letterSpacing: 1.2, fontSize: '0.62rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>
                  PROFILE CUSTOMIZATION
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                  <ActionItem icon={<Edit />} label="Username" sub={displayUser.username} onClick={() => { setForm(f => ({ ...f, username: displayUser.username || '' })); setEditSection('username'); }} />
                  <ActionItem icon={<Mood />} label="Mood" sub={displayUser.mood} onClick={() => { setForm(f => ({ ...f, mood: displayUser.mood || '' })); setEditSection('mood'); }} />
                  <ActionItem icon={<Info />} label="About Me" onClick={() => { setForm(f => ({ ...f, about: displayUser.about || '' })); setEditSection('about'); }} />
                  <ActionItem icon={<Wc />} label="Gender" sub={GENDER_LABELS[displayUser.gender]} onClick={() => { setForm(f => ({ ...f, gender: displayUser.gender ?? 0 })); setEditSection('gender'); }} />
                  <ActionItem icon={<ColorLens />} label="Username Color" onClick={() => { setForm(f => ({ ...f, usernameColor: displayUser.usernameColor || '#fafafa' })); setEditSection('usernameColor'); }} />
                  <ActionItem icon={<Public />} label="Country" sub={displayUser.country} onClick={() => { setForm(f => ({ ...f, country: displayUser.country || '' })); setEditSection('country'); }} />
                  <ActionItem icon={<Cake />} label="Age" sub={displayUser.age > 0 ? `${displayUser.age}` : ''} onClick={() => { setForm(f => ({ ...f, age: displayUser.age?.toString() || '' })); setEditSection('age'); }} />
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="caption" fontWeight={700} sx={{ px: 1, pt: 0.5, pb: 1, display: 'block', letterSpacing: 1.2, fontSize: '0.62rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>
                  SECURITY & PREFERENCES
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                  <ActionItem icon={<ColorLens />} label="App Theme" sub={theme} onClick={isSelf ? () => setEditSection('theme') : undefined} />
                  <ActionItem icon={<Key />} label="Change Password" onClick={() => setEditSection('password')} />
                  <ActionItem icon={<Email />} label="Email Address" sub={isSelf ? user.email : ''} onClick={isSelf ? () => { setForm(f => ({ ...f, email: user.email || '', emailPassword: '' })); setEditSection('email'); } : undefined} />
                  <ActionItem icon={<PrivacyTip />} label="Privacy Settings" onClick={isSelf ? () => { setForm(f => ({ ...f, privateMode: user.privateMode || 0 })); setEditSection('privacy'); } : undefined} />
                  <ActionItem icon={<People />} label="Manage Friends" onClick={isSelf ? async () => { try { const res = await friendApi.getFriends(); setFriendsList(res.data.friends || []); setEditSection('friends'); } catch { toast.error('Failed to load friends'); } } : undefined} />
                  <ActionItem icon={<Lock />} label="Manage Ignores" onClick={isSelf ? async () => { try { const res = await userApi.getIgnores(); setIgnoresList(res.data.ignored || []); setEditSection('ignores'); } catch { toast.error('Failed to load ignores'); } } : undefined} />
                  {isSelf && (
                    <ActionItem icon={<Delete />} label="Delete Account" color="#f87171"
                      onClick={() => { setForm(f => ({ ...f, deletePassword: '' })); setDeleteConfirm(false); setEditSection('deleteAccount'); }} />
                  )}
                </Box>
              </Grid>
            </Grid>
          )
        )}
      </Box>
    </Dialog>
  );
}

function ActionItem({ icon, label, sub, color = 'rgba(255,255,255,0.9)', onClick }) {
  const isRed = color === '#f87171' || color === '#ef4444';
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        p: 1.3,
        gap: 1.4,
        cursor: onClick ? 'pointer' : 'default',
        borderRadius: '14px',
        color,
        background: isRed ? 'rgba(239, 68, 68, 0.06)' : 'rgba(255, 255, 255, 0.03)',
        border: `1px solid ${isRed ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.06)'}`,
        opacity: onClick ? 1 : 0.45,
        transition: 'all 0.2s ease',
        '&:hover': onClick
          ? {
              background: isRed ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255, 255, 255, 0.08)',
              borderColor: isRed ? 'rgba(239, 68, 68, 0.4)' : 'rgba(99, 102, 241, 0.3)',
              transform: 'translateX(3px)',
            }
          : {},
      }}
    >
      <Box
        sx={{
          color: isRed ? '#f87171' : '#818cf8',
          display: 'flex',
          flexShrink: 0,
          p: 0.6,
          borderRadius: '10px',
          background: isRed ? 'rgba(239, 68, 68, 0.12)' : 'rgba(99, 102, 241, 0.12)',
        }}
      >
        {icon}
      </Box>
      <Box flex={1} minWidth={0}>
        <Typography variant="body2" sx={{ fontWeight: 600, color, fontSize: '0.84rem' }}>
          {label}
        </Typography>
        {sub && (
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }} noWrap>
            {sub}
          </Typography>
        )}
      </Box>
      {onClick && <Edit sx={{ fontSize: 14, color: 'rgba(255,255,255,0.3)' }} />}
    </Box>
  );
}
