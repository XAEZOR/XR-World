import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableHead, TableRow, TableCell, TableBody,
  Avatar, Chip, Button, TextField, IconButton, Paper, Tabs, Tab, CircularProgress,
  Switch, FormControlLabel, Divider,
} from '@mui/material';
import { Block, CheckCircle, VolumeOff, ExitToApp } from '@mui/icons-material';
import { adminApi } from '../api/client';
import toast from 'react-hot-toast';
import { getRankInfo } from '../constants/ranks';
import RankIcon from '../components/RankIcon';
import AICenterPage from './AICenterPage';
import { getMediaUrl } from '../utils/media.js';


export default function AdminPage() {
  const [tab, setTab] = useState(0);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({});
  const [savingSettings, setSavingSettings] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ search });
      setUsers(res.data.users);
    } catch (err) { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  const loadReports = async () => {
    try { const res = await adminApi.getReports(); setReports(res.data.reports); } catch { }
  };

  const loadSettings = async () => {
    try {
      const res = await adminApi.getSettings();
      setSettings(res.data.settings || {});
    } catch (err) { toast.error('Failed to load settings'); }
  };

  useEffect(() => { loadUsers(); }, []);
  useEffect(() => { 
    if (tab === 1) loadReports(); 
    if (tab === 3) loadSettings(); 
  }, [tab]);

  const handleToggleMaintenance = async () => {
    setSavingSettings(true);
    try {
      const newVal = !settings.maintenanceMode;
      await adminApi.updateSettings({ maintenanceMode: newVal });
      setSettings({ ...settings, maintenanceMode: newVal });
      toast.success(`Maintenance mode ${newVal ? 'enabled' : 'disabled'}`);
    } catch (err) { toast.error('Failed to update settings'); }
    setSavingSettings(false);
  };

  const handleBan = async (user) => {
    try {
      await adminApi.ban(user._id, { reason: 'Admin action', duration: 0 });
      toast.success(`${user.username} banned`);
      loadUsers();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleUnban = async (user) => {
    try {
      await adminApi.unban(user._id);
      toast.success(`${user.username} unbanned`);
      loadUsers();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleMute = async (user) => {
    try {
      await adminApi.mute(user._id, { duration: 60 });
      toast.success(`${user.username} muted for 60min`);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  return (
    <Box sx={{ height: '100vh', overflow: 'auto', background: '#0f0f11', p: 3 }}>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        <Typography variant="h5" fontWeight={700} mb={3} sx={{
          background: 'linear-gradient(135deg, #6366f1, #818cf8)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Admin Panel
        </Typography>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="Users" />
          <Tab label="Reports" />
          <Tab label="AI Center" />
          <Tab label="Settings" />
        </Tabs>

        {tab === 0 && (
          <Box>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField
                placeholder="Search users..." size="small" value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
                sx={{ width: 280 }}
              />
              <Button variant="contained" onClick={loadUsers} disabled={loading}
                sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                {loading ? <CircularProgress size={18} color="inherit" /> : 'Search'}
              </Button>
            </Box>
            <Paper sx={{ background: '#18181b', border: '1px solid #27272a', overflow: 'hidden' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { borderColor: '#27272a', color: '#71717a', fontWeight: 700, fontSize: '0.75rem' } }}>
                    <TableCell>User</TableCell>
                    <TableCell>Rank</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Joined</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u._id} sx={{ '& td': { borderColor: '#1f1f23' } }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar src={u.avatar ? getMediaUrl(u.avatar) : undefined} sx={{ width: 28, height: 28, fontSize: 11 }}>
                            {u.username?.[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>{u.username}</Typography>
                            <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <RankIcon rank={u.rank} size={24} />
                        </Box>
                      </TableCell>
                      <TableCell>
                        {u.isBanned
                          ? <Chip label="Banned" size="small" color="error" sx={{ fontSize: '0.65rem', height: 18 }} />
                          : <Chip label="Active" size="small" sx={{ fontSize: '0.65rem', height: 18, background: 'rgba(34,197,94,0.15)', color: '#22c55e' }} />
                        }
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(u.joinDate).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                          {u.isBanned ? (
                            <IconButton size="small" title="Unban" onClick={() => handleUnban(u)} sx={{ color: '#22c55e' }}>
                              <CheckCircle sx={{ fontSize: 16 }} />
                            </IconButton>
                          ) : (
                            <IconButton size="small" title="Ban" onClick={() => handleBan(u)} sx={{ color: '#ef4444' }}>
                              <Block sx={{ fontSize: 16 }} />
                            </IconButton>
                          )}
                          <IconButton size="small" title="Mute 1h" onClick={() => handleMute(u)} sx={{ color: '#f59e0b' }}>
                            <VolumeOff sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Box>
        )}

        {tab === 1 && (
          <Box>
            {reports.length === 0 ? (
              <Typography color="text.secondary">No open reports.</Typography>
            ) : (
              reports.map((r) => (
                <Paper key={r._id} sx={{ background: '#18181b', border: '1px solid #27272a', p: 2, mb: 1.5, borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="body2">
                      <strong>{r.reporter?.username}</strong> reported <strong>{r.reported?.username}</strong>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{r.reason}</Typography>
                    <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
                      <Button size="small" variant="outlined" color="success"
                        onClick={async () => { await adminApi.updateReport(r._id, { status: 'resolved' }); loadReports(); }}>
                        Resolve
                      </Button>
                      <Button size="small" variant="outlined" color="error"
                        onClick={async () => { await adminApi.updateReport(r._id, { status: 'dismissed' }); loadReports(); }}>
                        Dismiss
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              ))
            )}
          </Box>
        )}

        {tab === 2 && <AICenterPage />}

        {tab === 3 && (
          <Box>
            <Paper sx={{ background: '#18181b', border: '1px solid #27272a', p: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>Global Settings</Typography>
              <Divider sx={{ borderColor: '#27272a', mb: 3 }} />
              
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={500}>Maintenance Mode</Typography>
                  <Typography variant="body2" color="text.secondary">
                    When enabled, non-admin users will see a maintenance page and will be unable to log in or use the app.
                  </Typography>
                </Box>
                <FormControlLabel
                  control={<Switch checked={!!settings.maintenanceMode} onChange={handleToggleMaintenance} disabled={savingSettings} color="primary" />}
                  label=""
                  sx={{ m: 0 }}
                />
              </Box>
            </Paper>
          </Box>
        )}
      </Box>
    </Box>
  );
}
