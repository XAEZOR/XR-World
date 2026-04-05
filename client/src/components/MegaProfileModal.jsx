import { useState, useRef } from 'react';
import { 
  Dialog, Box, Typography, Avatar, IconButton, Grid, Button, 
  Divider, Tab, Tabs, TextField
} from '@mui/material';
import { 
  CameraAlt, Person, Edit, Mood, Block, Palette, Language, 
  Lock, Info, ColorLens, People, VolumeUp, PrivacyTip, Email, Delete
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { userApi } from '../api/client';
import toast from 'react-hot-toast';

export default function MegaProfileModal({ open, onClose, targetUser }) {
  const { user, updateUser } = useAuthStore();
  const [tab, setTab] = useState(0);
  
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  
  // Basic edit dialog states (simplified for this scope)
  const [editSection, setEditSection] = useState(null); 
  const [form, setForm] = useState({ username: '', mood: '', about: '' });

  if (!user) return null;

  const displayUser = targetUser || user;
  const isSelf = !targetUser || targetUser._id === user._id;

  const handleUpload = async (file, type) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      let res;
      if (type === 'avatar') res = await userApi.uploadAvatar(formData);
      else res = await userApi.uploadCover(formData);
      updateUser(res.data.user);
      toast.success(`${type} updated!`);
    } catch (err) {
      toast.error(`Failed to upload ${type}`);
    }
  };

  const handleSaveInfo = async () => {
    try {
      if (editSection === 'username' && form.username !== user.username) {
        await userApi.updateUsername(form.username);
      }
      if (editSection === 'mood' || editSection === 'about') {
        await userApi.updateProfile({ 
          mood: editSection === 'mood' ? form.mood : user.mood, 
          about: editSection === 'about' ? form.about : user.about 
        });
      }
      const updatedRes = await userApi.getProfile(user._id);
      updateUser(updatedRes.data.user);
      toast.success('Saved!');
      setEditSection(null);
    } catch (err) {
      toast.error('Update failed');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { background: '#18181b', borderRadius: 2, overflow: 'hidden' } }}>
      
      {/* Cover Image Area */}
      <Box sx={{ 
        height: 200, 
        background: displayUser.cover ? `url(/uploads/${displayUser.cover}) center/cover` : 'linear-gradient(to right, #0f172a, #020617)',
        position: 'relative'
      }}>
        {isSelf && (
          <>
            <IconButton 
              sx={{ position: 'absolute', top: 16, right: 16, background: 'rgba(0,0,0,0.5)', color: 'white', '&:hover': { background: 'rgba(0,0,0,0.8)' }}}
              onClick={() => coverInputRef.current?.click()}
            >
              <CameraAlt />
            </IconButton>
            <input type="file" hidden ref={coverInputRef} accept="image/*" onChange={(e) => handleUpload(e.target.files[0], 'cover')} />
          </>
        )}
      </Box>

      {/* Avatar & Info */}
      <Box sx={{ px: 4, display: 'flex', alignItems: 'flex-end', mt: -8, mb: 3 }}>
        <Box sx={{ position: 'relative', mr: 3 }}>
          <Avatar 
            src={displayUser.avatar ? `/uploads/${displayUser.avatar}` : undefined} 
            sx={{ width: 120, height: 120, border: '4px solid #18181b', background: '#3f3f46', fontSize: 40 }}
          >
            {displayUser.username?.[0]?.toUpperCase()}
          </Avatar>
          {isSelf && (
            <>
              <IconButton 
                sx={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.6)', color: 'white', width: 32, height: 32, '&:hover': { background: 'rgba(0,0,0,0.9)' }}}
                onClick={() => avatarInputRef.current?.click()}
              >
                <CameraAlt sx={{ fontSize: 18 }} />
              </IconButton>
              <input type="file" hidden ref={avatarInputRef} accept="image/*" onChange={(e) => handleUpload(e.target.files[0], 'avatar')} />
            </>
          )}
        </Box>
        <Box sx={{ pb: 1 }}>
          <Typography variant="h4" fontWeight={800} color="white">{displayUser.username}</Typography>
          <Typography variant="body1" color="text.secondary">{displayUser.mood || 'No mood set'}</Typography>
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: '#27272a' }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ '.MuiTab-root': { textTransform: 'none', fontWeight: 600, color: '#a1a1aa' }, '.Mui-selected': { color: 'white !important' }}}>
          <Tab label="Account" />
        </Tabs>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: 4, minHeight: 300 }}>
        {editSection ? (
           <Box>
             <Typography variant="h6" mb={2}>Edit {editSection}</Typography>
             <TextField 
               fullWidth size="small" autoFocus
               value={form[editSection]} 
               onChange={(e) => setForm({ ...form, [editSection]: e.target.value })}
               sx={{ mb: 2 }}
             />
             <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="contained" onClick={handleSaveInfo}>Save</Button>
                <Button variant="outlined" color="inherit" onClick={() => setEditSection(null)}>Cancel</Button>
             </Box>
           </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Left Column */}
            <Grid item xs={12} md={6}>
              <ActionItem icon={<Person/>} label={isSelf ? "Edit info" : "Profile info"} sub="" />
              {isSelf && <ActionItem icon={<Edit/>} label="Edit username" onClick={() => { setForm({...form, username: user.username}); setEditSection('username'); }} />}
              {isSelf && <ActionItem icon={<Mood/>} label="Edit mood" onClick={() => { setForm({...form, mood: user.mood || ''}); setEditSection('mood'); }} />}
              {isSelf && <ActionItem icon={<Block/>} label="Manage ignores" />}
              {isSelf && <ActionItem icon={<Palette/>} label="Theme settings" />}
              {isSelf && <ActionItem icon={<Language/>} label="Language / Location" />}
              {isSelf && <ActionItem icon={<Lock/>} label="Change password" />}
            </Grid>

            {/* Right Column */}
            <Grid item xs={12} md={6}>
              {isSelf && <ActionItem icon={<Info/>} label="Edit about me" onClick={() => { setForm({...form, about: user.about || ''}); setEditSection('about'); }} />}
              {!isSelf && <ActionItem icon={<Info/>} label="About me" onClick={() => { toast(displayUser.about || 'No info provided'); }} />}
              {isSelf && <ActionItem icon={<ColorLens/>} label="Edit username color" />}
              {isSelf && <ActionItem icon={<People/>} label="Manage friends" />}
              {isSelf && <ActionItem icon={<VolumeUp/>} label="Sound settings" />}
              {isSelf && <ActionItem icon={<PrivacyTip/>} label="Private settings" />}
              {isSelf && <ActionItem icon={<Email/>} label="Edit email" />}
              {isSelf && <ActionItem icon={<Delete/>} label="Delete Account" color="#ef4444" />}
            </Grid>
          </Grid>
        )}
      </Box>
    </Dialog>
  );
}

function ActionItem({ icon, label, sub, color = '#e4e4e7', onClick }) {
  return (
    <Box 
      onClick={onClick}
      sx={{ 
        display: 'flex', alignItems: 'center', p: 1.5, gap: 2, 
        cursor: 'pointer', borderRadius: 1, 
        color: color,
        '&:hover': { background: '#27272a' } 
      }}
    >
      <Box sx={{ color: color === '#e4e4e7' ? '#9ca3af' : color, display: 'flex' }}>{icon}</Box>
      <Typography variant="body1" sx={{ fontWeight: 500 }}>{label}</Typography>
    </Box>
  );
}
