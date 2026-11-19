import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableHead, TableRow, TableCell, TableBody,
  Avatar, Chip, Button, TextField, IconButton, Paper, Tabs, Tab, CircularProgress,
  Switch, FormControlLabel, Divider,
} from '@mui/material';
import { Block, CheckCircle, VolumeOff, Search, Settings, Shield, Assessment, Person } from '@mui/icons-material';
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
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadReports = async () => {
    try {
      const res = await adminApi.getReports();
      setReports(res.data.reports);
    } catch {
      // ignore
    }
  };

  const loadSettings = async () => {
    try {
      const res = await adminApi.getSettings();
      setSettings(res.data.settings || {});
    } catch {
      toast.error('Failed to load settings');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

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
    } catch {
      toast.error('Failed to update settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleBan = async (user) => {
    try {
      await adminApi.ban(user._id, { reason: 'Admin action', duration: 0 });
      toast.success(`${user.username} banned`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleUnban = async (user) => {
    try {
      await adminApi.unban(user._id);
      toast.success(`${user.username} unbanned`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleMute = async (user) => {
    try {
      await adminApi.mute(user._id, { duration: 60 });
      toast.success(`${user.username} muted for 60min`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  return (
    <Box
      sx={{
        height: '100vh',
        overflowY: 'auto',
        background: 'linear-gradient(135deg, #09090f 0%, #11111a 50%, #0d0d16 100%)',
        p: { xs: 2, sm: 3.5 },
      }}
    >
      <Box sx={{ maxWidth: 1120, mx: 'auto', pb: 6 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.25))',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)',
              }}
            >
              <Shield sx={{ color: '#818cf8', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  background: 'linear-gradient(135deg, #ffffff 40%, rgba(255, 255, 255, 0.7) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.02em',
                }}
              >
                Admin Command Center
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                System governance, moderation & AI operations
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Liquid Glass Tabs */}
        <Box
          sx={{
            mb: 3,
            p: 0.6,
            borderRadius: '18px',
            background: 'rgba(255, 255, 255, 0.04)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'inline-flex',
            maxWidth: '100%',
            overflowX: 'auto',
          }}
        >
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{
              minHeight: 40,
              '& .MuiTabs-indicator': {
                background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                height: '100%',
                borderRadius: '14px',
                zIndex: 0,
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              },
              '& .MuiTab-root': {
                minHeight: 40,
                borderRadius: '14px',
                py: 0.8,
                px: 2.2,
                color: 'rgba(255, 255, 255, 0.65)',
                fontWeight: 700,
                fontSize: '0.82rem',
                textTransform: 'none',
                zIndex: 1,
                transition: 'color 0.2s',
                '&.Mui-selected': { color: '#fff !important' },
              },
            }}
          >
            <Tab label="Users" icon={<Person sx={{ fontSize: 18 }} />} iconPosition="start" />
            <Tab label="Reports" icon={<Assessment sx={{ fontSize: 18 }} />} iconPosition="start" />
            <Tab label="AI Center" icon={<Shield sx={{ fontSize: 18 }} />} iconPosition="start" />
            <Tab label="Settings" icon={<Settings sx={{ fontSize: 18 }} />} iconPosition="start" />
          </Tabs>
        </Box>

        {/* ── Users Tab ── */}
        {tab === 0 && (
          <Box>
            <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, flexWrap: 'wrap' }}>
              <TextField
                placeholder="Search users..."
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
                sx={{
                  width: { xs: '100%', sm: 300 },
                  '& .MuiOutlinedInput-root': {
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '16px',
                    color: '#fff',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    '& fieldset': { border: 'none' },
                    '&:hover': { border: '1px solid rgba(255, 255, 255, 0.22)' },
                    '&.Mui-focused': { border: '1px solid #6366f1', boxShadow: '0 0 14px rgba(99,102,241,0.25)' },
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={loadUsers}
                disabled={loading}
                startIcon={<Search />}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  borderRadius: '16px',
                  px: 2.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
                }}
              >
                {loading ? <CircularProgress size={18} color="inherit" /> : 'Search'}
              </Button>
            </Box>

            <Paper
              elevation={0}
              sx={{
                background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.85) 0%, rgba(18, 18, 28, 0.92) 100%)',
                backdropFilter: 'blur(30px) saturate(190%)',
                WebkitBackdropFilter: 'blur(30px) saturate(190%)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.22), 0 20px 50px -10px rgba(0, 0, 0, 0.7)',
                borderRadius: '24px',
                overflow: 'hidden',
              }}
            >
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ '& th': { borderColor: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.45)', fontWeight: 700, fontSize: '0.72rem', py: 1.8 } }}>
                      <TableCell>User</TableCell>
                      <TableCell>Rank</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Joined</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow
                        key={u._id}
                        sx={{
                          '& td': { borderColor: 'rgba(255, 255, 255, 0.05)', py: 1.4 },
                          '&:hover': { background: 'rgba(255, 255, 255, 0.03)' },
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                            <Avatar
                              src={u.avatar ? getMediaUrl(u.avatar) : undefined}
                              sx={{ width: 32, height: 32, fontSize: 12, border: '1px solid rgba(255,255,255,0.15)' }}
                            >
                              {u.username?.[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={600} color="#fff">
                                {u.username}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)' }}>
                                {u.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <RankIcon rank={u.rank} size={24} />
                          </Box>
                        </TableCell>
                        <TableCell>
                          {u.isBanned ? (
                            <Chip
                              label="Banned"
                              size="small"
                              sx={{
                                fontSize: '0.65rem',
                                height: 22,
                                borderRadius: '8px',
                                background: 'rgba(239, 68, 68, 0.15)',
                                color: '#f87171',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                fontWeight: 700,
                              }}
                            />
                          ) : (
                            <Chip
                              label="Active"
                              size="small"
                              sx={{
                                fontSize: '0.65rem',
                                height: 22,
                                borderRadius: '8px',
                                background: 'rgba(34, 197, 94, 0.15)',
                                color: '#4ade80',
                                border: '1px solid rgba(34, 197, 94, 0.3)',
                                fontWeight: 700,
                              }}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                            {new Date(u.joinDate).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', gap: 0.8, justifyContent: 'flex-end' }}>
                            {u.isBanned ? (
                              <IconButton
                                size="small"
                                title="Unban"
                                onClick={() => handleUnban(u)}
                                sx={{
                                  color: '#4ade80',
                                  background: 'rgba(34, 197, 94, 0.1)',
                                  border: '1px solid rgba(34, 197, 94, 0.2)',
                                  borderRadius: '10px',
                                  '&:hover': { background: 'rgba(34, 197, 94, 0.2)' },
                                }}
                              >
                                <CheckCircle sx={{ fontSize: 16 }} />
                              </IconButton>
                            ) : (
                              <IconButton
                                size="small"
                                title="Ban"
                                onClick={() => handleBan(u)}
                                sx={{
                                  color: '#f87171',
                                  background: 'rgba(239, 68, 68, 0.1)',
                                  border: '1px solid rgba(239, 68, 68, 0.2)',
                                  borderRadius: '10px',
                                  '&:hover': { background: 'rgba(239, 68, 68, 0.2)' },
                                }}
                              >
                                <Block sx={{ fontSize: 16 }} />
                              </IconButton>
                            )}
                            <IconButton
                              size="small"
                              title="Mute 1h"
                              onClick={() => handleMute(u)}
                              sx={{
                                color: '#facc15',
                                background: 'rgba(245, 158, 11, 0.1)',
                                border: '1px solid rgba(245, 158, 11, 0.2)',
                                borderRadius: '10px',
                                '&:hover': { background: 'rgba(245, 158, 11, 0.2)' },
                              }}
                            >
                              <VolumeOff sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Paper>
          </Box>
        )}

        {/* ── Reports Tab ── */}
        {tab === 1 && (
          <Box>
            {reports.length === 0 ? (
              <Box
                sx={{
                  p: 6,
                  textAlign: 'center',
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: '20px',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                  No open reports at this time. All clear!
                </Typography>
              </Box>
            ) : (
              reports.map((r) => (
                <Paper
                  key={r._id}
                  elevation={0}
                  sx={{
                    background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.85) 0%, rgba(18, 18, 28, 0.92) 100%)',
                    backdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    p: 2.5,
                    mb: 1.8,
                    borderRadius: '20px',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ color: '#fff' }}>
                      <strong>{r.reporter?.username}</strong> reported <strong>{r.reported?.username}</strong>
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                      {r.reason}
                    </Typography>
                    <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
                        onClick={async () => {
                          await adminApi.updateReport(r._id, { status: 'resolved' });
                          loadReports();
                        }}
                      >
                        Resolve
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
                        onClick={async () => {
                          await adminApi.updateReport(r._id, { status: 'dismissed' });
                          loadReports();
                        }}
                      >
                        Dismiss
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              ))
            )}
          </Box>
        )}

        {/* ── AI Center Tab ── */}
        {tab === 2 && <AICenterPage />}

        {/* ── Settings Tab ── */}
        {tab === 3 && (
          <Box>
            <Paper
              elevation={0}
              sx={{
                background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.85) 0%, rgba(18, 18, 28, 0.92) 100%)',
                backdropFilter: 'blur(30px) saturate(190%)',
                WebkitBackdropFilter: 'blur(30px) saturate(190%)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.22), 0 20px 50px -10px rgba(0, 0, 0, 0.7)',
                p: { xs: 2.5, sm: 3.5 },
                borderRadius: '24px',
              }}
            >
              <Typography variant="h6" fontWeight={700} mb={1} color="#fff">
                Global Platform Settings
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)', mb: 3 }}>
                Configure global server state and maintenance restrictions.
              </Typography>
              <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', mb: 3 }} />

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 2,
                  borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="subtitle1" fontWeight={700} color="#fff">
                    Maintenance Mode
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.85rem' }}>
                    When enabled, non-admin users will see the Apple Liquid Glass maintenance page and will be blocked from logging in or using the app.
                  </Typography>
                </Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!settings.maintenanceMode}
                      onChange={handleToggleMaintenance}
                      disabled={savingSettings}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: '#6366f1' },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#6366f1' },
                      }}
                    />
                  }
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
