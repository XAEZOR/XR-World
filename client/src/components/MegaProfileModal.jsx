import { useState, useRef, useEffect } from 'react';
import {
  Dialog, Box, Typography, Avatar, IconButton, Grid, Button,
  Divider, Tab, Tabs, TextField, Chip, CircularProgress,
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
      0: { label: 'Add Friend', icon: <PersonAdd sx={{ fontSize: 18 }} />, sx: { color: '#34d399', borderColor: '#34d399' } },
      1: { label: 'Request Sent', icon: <HourglassEmpty sx={{ fontSize: 18 }} />, sx: { color: '#a1a1aa', borderColor: '#3f3f46' }, disabled: true },
      2: { label: 'Accept Request', icon: <CheckCircle sx={{ fontSize: 18 }} />, sx: { background: 'linear-gradient(135deg,#34d399,#059669)', color: 'white', borderColor: 'transparent' }, variant: 'contained' },
      3: { label: 'Remove Friend', icon: <PersonRemove sx={{ fontSize: 18 }} />, sx: { color: '#f87171', borderColor: '#f87171' } },
    }[friendStatus];
    if (!cfg) return null;
    return (
      <Button variant={cfg.variant || 'outlined'} startIcon={friendLoading ? <CircularProgress size={14} /> : cfg.icon}
        disabled={friendLoading || cfg.disabled} onClick={handleFriendAction} sx={{ ...cfg.sx, '&:hover': { opacity: 0.85 } }}>
        {cfg.label}
      </Button>
    );
  };

  const InfoRow = ({ icon, label, value }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
      <Box sx={{ color: '#6366f1', display: 'flex', flexShrink: 0 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: 1 }}>
          {label}
        </Typography>
        <Typography variant="body2" color="white" fontWeight={500}>{value || 'Not set'}</Typography>
      </Box>
    </Box>
  );

  // ── Edit section renderer ─────────────────────────────────────────────────
  const renderEditSection = () => {
    if (!editSection) return null;

    const back = () => setEditSection(null);

    if (editSection === 'theme') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>App Theme</Typography>
        </Box>
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel sx={{ color: 'var(--text-secondary)' }}>Select Theme</InputLabel>
          <Select value={theme} label="Select Theme" onChange={(e) => {
            setTheme(e.target.value);
            toast.success('Theme applied!');
          }} sx={{ color: 'var(--text-primary)', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border)' } }}>
            <MenuItem value="dark">Dark Theme</MenuItem>
            <MenuItem value="light">Light Theme</MenuItem>
            <MenuItem value="messenger">Messenger Theme</MenuItem>
            <MenuItem value="discord">Discord Theme</MenuItem>
            <MenuItem value="whatsapp">WhatsApp Theme</MenuItem>
            <MenuItem value="telegram">Telegram Theme</MenuItem>
          </Select>
        </FormControl>
        <Button variant="outlined" onClick={back} sx={{ borderColor: 'var(--bg-600)', color: 'var(--text-secondary)' }}>Back</Button>
      </Box>
    );

    if (editSection === 'password') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Change Password</Typography>
        </Box>
        {['current', 'newP', 'confirm'].map((key, i) => {
          const labels = { current: 'Current Password', newP: 'New Password', confirm: 'Confirm New Password' };
          const fields = { current: 'currentPassword', newP: 'newPassword', confirm: 'confirmPassword' };
          return (
            <TextField fullWidth size="small" label={labels[key]} type={showPasswords[key] ? 'text' : 'password'}
              value={form[fields[key]]} onChange={(e) => setForm({ ...form, [fields[key]]: e.target.value })}
              sx={{ mb: 1.5, '& .MuiInputBase-input': { color: 'var(--text-primary)' }, '& .MuiInputLabel-root': { color: 'var(--text-secondary)' } }}
              InputProps={{ endAdornment: (
                <IconButton onClick={() => setShowPasswords(s => ({ ...s, [key]: !s[key] }))} size="small">
                  {showPasswords[key] ? <VisibilityOff sx={{ fontSize: 16 }} /> : <Visibility sx={{ fontSize: 16 }} />}
                </IconButton>
              ) }}
            />
          );
        })}
        {form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword && (
          <Alert severity="error" sx={{ mb: 1.5, py: 0.25 }}>Passwords do not match</Alert>
        )}
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button variant="contained" disabled={saving || !form.currentPassword || !form.newPassword || form.newPassword !== form.confirmPassword}
            onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Change Password'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'gender') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Edit Gender</Typography>
        </Box>
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel>Gender</InputLabel>
          <Select value={form.gender} label="Gender" onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <MenuItem value={0}>Not specified</MenuItem>
            <MenuItem value={1}>Male</MenuItem>
            <MenuItem value={2}>Female</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'email') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Change Email Address</Typography>
        </Box>
        <TextField fullWidth size="small" label="New Email Address" type="email"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} 
          sx={{ mb: 1.5, '& .MuiInputBase-input': { color: 'var(--text-primary)' }, '& .MuiInputLabel-root': { color: 'var(--text-secondary)' } }} />
        <TextField fullWidth size="small" label="Current Password" type={showPasswords.current ? 'text' : 'password'}
          value={form.emailPassword} onChange={(e) => setForm({ ...form, emailPassword: e.target.value })} 
          sx={{ mb: 1.5, '& .MuiInputBase-input': { color: 'var(--text-primary)' }, '& .MuiInputLabel-root': { color: 'var(--text-secondary)' } }}
          InputProps={{ endAdornment: (
            <IconButton onClick={() => setShowPasswords(s => ({ ...s, current: !s.current }))} size="small">
              {showPasswords.current ? <VisibilityOff sx={{ fontSize: 16 }} /> : <Visibility sx={{ fontSize: 16 }} />}
            </IconButton>
          ) }}
        />
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button variant="contained" disabled={saving || !form.email || !form.emailPassword} onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Update Email'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'privacy') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Privacy Settings</Typography>
        </Box>
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel>Who can message me?</InputLabel>
          <Select value={form.privateMode} label="Who can message me?" onChange={(e) => setForm({ ...form, privateMode: e.target.value })}>
            <MenuItem value={0}>Everyone</MenuItem>
            <MenuItem value={1}>Friends Only</MenuItem>
            <MenuItem value={2}>Nobody</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'friends') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Manage Friends</Typography>
        </Box>
        <Box sx={{ maxHeight: 200, overflowY: 'auto', mb: 2, border: '1px solid var(--border)', borderRadius: 1 }}>
          {friendsList.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>You have no friends yet.</Typography>
          ) : (
            friendsList.map(f => (
              <Box key={f._id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, borderBottom: '1px solid var(--border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar src={f.avatar ? getMediaUrl(f.avatar) : undefined} sx={{ width: 32, height: 32 }}>{f.username?.[0]}</Avatar>
                  <Typography variant="body2" fontWeight={600}>{f.username}</Typography>
                </Box>
                <Button size="small" color="error" variant="outlined"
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
        <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Back</Button>
      </Box>
    );

    if (editSection === 'ignores') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Manage Ignores</Typography>
        </Box>
        <Box sx={{ maxHeight: 200, overflowY: 'auto', mb: 2, border: '1px solid var(--border)', borderRadius: 1 }}>
          {ignoresList.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>You are not ignoring anyone.</Typography>
          ) : (
            ignoresList.map(u => (
              <Box key={u._id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, borderBottom: '1px solid var(--border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar src={u.avatar ? getMediaUrl(u.avatar) : undefined} sx={{ width: 32, height: 32 }}>{u.username?.[0]}</Avatar>
                  <Typography variant="body2" fontWeight={600}>{u.username}</Typography>
                </Box>
                <Button size="small" color="primary" variant="outlined"
                  onClick={async () => {
                    await userApi.removeIgnore(u._id);
                    setIgnoresList(ignoresList.filter(ig => ig._id !== u._id));
                    toast.success('User unignored');
                  }}>Unignore</Button>
              </Box>
            ))
          )}
        </Box>
        <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Back</Button>
      </Box>
    );

    if (editSection === 'deleteAccount') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700} color="error">Delete Account</Typography>
        </Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          This action is <strong>permanent</strong>. All your messages, profile data, and friends will be deleted forever.
        </Alert>
        {!deleteConfirm ? (
          <Button fullWidth variant="contained" color="error" startIcon={<Warning />} onClick={() => setDeleteConfirm(true)}>
            I understand, proceed to delete
          </Button>
        ) : (
          <>
            <TextField fullWidth size="small" label="Enter your password to confirm" type="password"
              value={form.deletePassword} onChange={(e) => setForm({ ...form, deletePassword: e.target.value })}
              sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="contained" color="error" disabled={saving || !form.deletePassword}
                onClick={handleDeleteAccount}>
                {saving ? <CircularProgress size={18} color="inherit" /> : '🗑️ Delete My Account'}
              </Button>
              <Button variant="outlined" onClick={() => { setDeleteConfirm(false); setEditSection(null); }}
                sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
            </Box>
          </>
        )}
      </Box>
    );

    if (editSection === 'usernameColor') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Username Color</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <input type="color" value={form.usernameColor || '#fafafa'}
            onChange={(e) => setForm({ ...form, usernameColor: e.target.value })}
            style={{ width: 48, height: 48, border: 'none', borderRadius: 8, cursor: 'pointer' }}
          />
          <TextField size="small" value={form.usernameColor}
            onChange={(e) => setForm({ ...form, usernameColor: e.target.value })} sx={{ flex: 1 }} />
        </Box>
        <Typography variant="body1" sx={{ color: form.usernameColor, fontWeight: 700, mb: 2 }}>
          Preview: {displayUser.username}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );

    if (editSection === 'about') return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>About Me</Typography>
        </Box>
        <TextField fullWidth multiline rows={5} size="small" autoFocus value={form.about}
          onChange={(e) => setForm({ ...form, about: e.target.value })}
          inputProps={{ maxLength: 900 }} helperText={`${form.about.length}/900`} sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );

    // Generic text field
    const fieldLabels = { username: 'Username', mood: 'Mood', age: 'Age', country: 'Country Code (e.g. US)' };
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <IconButton onClick={back} size="small"><Close sx={{ fontSize: 18 }} /></IconButton>
          <Typography variant="h6" fontWeight={700}>Edit {fieldLabels[editSection] || editSection}</Typography>
        </Box>
        <TextField fullWidth size="small" autoFocus value={form[editSection] || ''}
          onChange={(e) => setForm({ ...form, [editSection]: e.target.value })} 
          sx={{ mb: 2, '& .MuiInputBase-input': { color: 'var(--text-primary)' } }} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" disabled={saving} onClick={handleSave} sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
          <Button variant="outlined" onClick={back} sx={{ borderColor: '#3f3f46', color: 'text.secondary' }}>Cancel</Button>
        </Box>
      </Box>
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth
      PaperProps={{ sx: { background: 'var(--bg-800)', color: 'var(--text-primary)', borderRadius: 2, overflow: 'hidden' } }}>

      <IconButton onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12, zIndex: 10, color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': { background: 'rgba(0,0,0,0.7)' } }}>
        <Close />
      </IconButton>

      {/* Cover */}
      <Box sx={{
        height: 160,
        background: displayUser.cover
          ? `url(/uploads/${displayUser.cover}) center/cover`
          : `linear-gradient(135deg, ${rankInfo.color}22 0%, #0f172a 100%)`,
        position: 'relative',
      }}>
        {(isSelf || canEditOther) && (
          <>
            <IconButton onClick={() => coverInputRef.current?.click()}
              sx={{ position: 'absolute', top: 12, right: 50, background: 'rgba(0,0,0,0.5)', color: 'white' }}>
              <CameraAlt sx={{ fontSize: 18 }} />
            </IconButton>
            <input type="file" hidden ref={coverInputRef} accept="image/*" onChange={(e) => handleUpload(e.target.files[0], 'cover')} />
          </>
        )}
      </Box>

      {/* Avatar + Name */}
      <Box sx={{ px: 3, display: 'flex', alignItems: 'flex-end', mb: 2, gap: 2, pt: 1 }}>
        <Box sx={{ position: 'relative', flexShrink: 0, mt: -7 }}>
          <Avatar src={displayUser.avatar ? getMediaUrl(displayUser.avatar) : undefined}
            sx={{ width: 96, height: 96, border: `4px solid ${rankInfo.color}`, background: 'var(--bg-600)', fontSize: 34 }}>
            {displayUser.username?.[0]?.toUpperCase()}
          </Avatar>
          {(isSelf || canEditOther) && (
            <>
              <IconButton onClick={() => avatarInputRef.current?.click()}
                sx={{ position: 'absolute', bottom: 2, right: 2, background: 'rgba(0,0,0,0.7)', color: 'white', width: 26, height: 26 }}>
                <CameraAlt sx={{ fontSize: 13 }} />
              </IconButton>
              <input type="file" hidden ref={avatarInputRef} accept="image/*" onChange={(e) => handleUpload(e.target.files[0], 'avatar')} />
            </>
          )}
        </Box>
        <Box sx={{ pb: 0.5, flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="h5" fontWeight={800} sx={{ color: displayUser.usernameColor || rankInfo.color, display: 'flex', alignItems: 'center', gap: 1 }}>
              <RankIcon rank={displayUser.rank} size={36} /> {displayUser.username}
            </Typography>
            <Chip label="" size="small" icon={<RankIcon rank={displayUser.rank} size={20} showTooltip={false} />} sx={{
              background: `${rankInfo.color}22`, color: rankInfo.color,
              border: `1px solid ${rankInfo.color}55`, fontWeight: 700, fontSize: '0.65rem',
              '& .MuiChip-icon': { m: 0, ml: 0.5 },
              width: 36, height: 28, justifyContent: 'center'
            }} />
            {displayUser.isVerified && <Chip label="✓ Verified" size="small" sx={{ background: '#22c55e22', color: '#22c55e', borderColor: '#22c55e55', border: '1px solid', fontSize: '0.6rem', fontWeight: 700 }} />}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', mt: 0.3 }}>
            {displayUser.mood || 'No mood set'}
          </Typography>
          {!isSelf && <Box sx={{ mt: 1 }}><FriendButton /></Box>}
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'var(--border)' }}>
        <Tabs value={tab} onChange={(e, v) => { setTab(v); setEditSection(null); }}
          sx={{ '.MuiTab-root': { textTransform: 'none', fontWeight: 600, color: 'var(--text-secondary)' }, '.Mui-selected': { color: 'var(--text-primary) !important' }, '.MuiTabs-indicator': { background: 'var(--brand)' } }}>
          <Tab label="Profile" />
          {(isSelf || canEditOther) && <Tab label="Edit Account" />}
        </Tabs>
      </Box>

      <Box sx={{ p: 3, minHeight: 260, overflowY: 'auto', maxHeight: '55vh' }}>
        {loadingProfile ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 4 }}><CircularProgress /></Box>
        ) : tab === 0 ? (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 1, mb: 1, display: 'block' }}>INFO</Typography>
              <InfoRow icon={<Wc sx={{ fontSize: 18 }} />} label="Gender" value={GENDER_LABELS[displayUser.gender]} />
              <InfoRow icon={<Public sx={{ fontSize: 18 }} />} label="Country" value={displayUser.country !== 'ZZ' ? displayUser.country : null} />
              <InfoRow icon={<Cake sx={{ fontSize: 18 }} />} label="Age" value={displayUser.age > 0 ? `${displayUser.age} years old` : null} />
              <InfoRow icon={<AccessTime sx={{ fontSize: 18 }} />} label="Member Since" value={displayUser.joinDate ? dayjs(displayUser.joinDate).format('MMMM D, YYYY') : null} />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 1, mb: 1, display: 'block' }}>ABOUT</Typography>
              <Box sx={{ background: 'var(--bg-700)', borderRadius: 2, p: 2, minHeight: 80 }}>
                <Typography variant="body2" sx={{ color: displayUser.about ? 'var(--text-primary)' : 'var(--text-secondary)', fontStyle: displayUser.about ? 'normal' : 'italic', lineHeight: 1.7 }}>
                  {displayUser.about || 'Nothing written here yet...'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        ) : (
          editSection ? renderEditSection() : (
            <Grid container spacing={0.5}>
              <Grid item xs={12} md={6}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ px: 1.5, pt: 1, pb: 0.5, display: 'block', letterSpacing: 1, fontSize: '0.6rem', textTransform: 'uppercase' }}>PROFILE</Typography>
                <ActionItem icon={<Edit />} label="Username" sub={displayUser.username} onClick={() => { setForm(f => ({ ...f, username: displayUser.username || '' })); setEditSection('username'); }} />
                <ActionItem icon={<Mood />} label="Mood" sub={displayUser.mood} onClick={() => { setForm(f => ({ ...f, mood: displayUser.mood || '' })); setEditSection('mood'); }} />
                <ActionItem icon={<Info />} label="About Me" onClick={() => { setForm(f => ({ ...f, about: displayUser.about || '' })); setEditSection('about'); }} />
                <ActionItem icon={<Wc />} label="Gender" sub={GENDER_LABELS[displayUser.gender]} onClick={() => { setForm(f => ({ ...f, gender: displayUser.gender ?? 0 })); setEditSection('gender'); }} />
                <ActionItem icon={<ColorLens />} label="Username Color" onClick={() => { setForm(f => ({ ...f, usernameColor: displayUser.usernameColor || '#fafafa' })); setEditSection('usernameColor'); }} />
                <ActionItem icon={<Public />} label="Country" sub={displayUser.country} onClick={() => { setForm(f => ({ ...f, country: displayUser.country || '' })); setEditSection('country'); }} />
                <ActionItem icon={<Cake />} label="Age" sub={displayUser.age > 0 ? `${displayUser.age}` : ''} onClick={() => { setForm(f => ({ ...f, age: displayUser.age?.toString() || '' })); setEditSection('age'); }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ px: 1.5, pt: 1, pb: 0.5, display: 'block', letterSpacing: 1, fontSize: '0.6rem', textTransform: 'uppercase' }}>ACCOUNT</Typography>
                <ActionItem icon={<ColorLens />} label="App Theme" sub={theme} onClick={isSelf ? () => setEditSection('theme') : undefined} />
                <ActionItem icon={<Key />} label="Change Password" onClick={() => setEditSection('password')} />
                <ActionItem icon={<Email />} label="Email Address" sub={isSelf ? user.email : ''} onClick={isSelf ? () => { setForm(f => ({ ...f, email: user.email || '', emailPassword: '' })); setEditSection('email'); } : undefined} />
                <ActionItem icon={<PrivacyTip />} label="Privacy Settings" onClick={isSelf ? () => { setForm(f => ({ ...f, privateMode: user.privateMode || 0 })); setEditSection('privacy'); } : undefined} />
                <ActionItem icon={<People />} label="Manage Friends" onClick={isSelf ? async () => { try { const res = await friendApi.getFriends(); setFriendsList(res.data.friends || []); setEditSection('friends'); } catch { toast.error('Failed to load friends'); } } : undefined} />
                <ActionItem icon={<Lock />} label="Manage Ignores" onClick={isSelf ? async () => { try { const res = await userApi.getIgnores(); setIgnoresList(res.data.ignored || []); setEditSection('ignores'); } catch { toast.error('Failed to load ignores'); } } : undefined} />
                {isSelf && (
                  <ActionItem icon={<Delete />} label="Delete Account" color="#ef4444"
                    onClick={() => { setForm(f => ({ ...f, deletePassword: '' })); setDeleteConfirm(false); setEditSection('deleteAccount'); }} />
                )}
              </Grid>
            </Grid>
          )
        )}
      </Box>
    </Dialog>
  );
}

function ActionItem({ icon, label, sub, color = 'var(--text-primary)', onClick }) {
  return (
    <Box onClick={onClick} sx={{
      display: 'flex', alignItems: 'center', p: 1.5, gap: 1.5,
      cursor: onClick ? 'pointer' : 'default', borderRadius: 1.5, color,
      opacity: onClick ? 1 : 0.45,
      '&:hover': onClick ? { background: 'var(--bg-700)' } : {},
    }}>
      <Box sx={{ color: color === 'var(--text-primary)' ? 'var(--brand)' : color, display: 'flex', flexShrink: 0 }}>{icon}</Box>
      <Box flex={1} minWidth={0}>
        <Typography variant="body2" sx={{ fontWeight: 500, color }}>{label}</Typography>
        {sub && <Typography variant="caption" color="text.secondary" noWrap>{sub}</Typography>}
      </Box>
      {onClick && <Edit sx={{ fontSize: 13, color: '#52525b' }} />}
    </Box>
  );
}
