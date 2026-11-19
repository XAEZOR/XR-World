import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Switch, FormControlLabel, ToggleButton, ToggleButtonGroup,
  CircularProgress, Chip, Paper, Grid, Divider, Alert, IconButton, Tooltip, Button, Slider
} from '@mui/material';
import {
  SmartToy, Timeline, CheckCircle, PendingActions, PublishedWithChanges,
  WarningAmber, Refresh, PowerSettingsNew, PlayArrow,
} from '@mui/icons-material';
import UploadIcon from '@mui/icons-material/Upload';
import { aiAdminApi } from '../api/client';
import AIContentCard from '../components/AIContentCard';
import toast from 'react-hot-toast';

// ── Stat card component ───────────────────────────────────────────────────────
function StatCard({ icon, label, value, color = '#6366f1' }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.78) 0%, rgba(18, 18, 28, 0.88) 100%)',
        backdropFilter: 'blur(24px) saturate(190%)',
        WebkitBackdropFilter: 'blur(24px) saturate(190%)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.16), 0 12px 30px -10px rgba(0, 0, 0, 0.6)',
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        transition: 'all 0.25s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          borderColor: `${color}66`,
          boxShadow: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.25), 0 16px 36px -10px rgba(0, 0, 0, 0.7), 0 0 18px ${color}20`,
        },
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: '14px',
          background: `${color}18`,
          border: `1px solid ${color}33`,
          boxShadow: `0 0 12px ${color}22`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: 0.6, fontSize: '0.62rem', fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="h6" fontWeight={800} sx={{ color: '#fff', lineHeight: 1.1, mt: 0.2 }}>
          {value ?? '—'}
        </Typography>
      </Box>
    </Paper>
  );
}

// ── Section heading ───────────────────────────────────────────────────────────
function SectionTitle({ children }) {
  return (
    <Typography
      variant="overline"
      sx={{ color: '#71717a', letterSpacing: 1.5, fontSize: '0.65rem', display: 'block', mb: 1.5 }}
    >
      {children}
    </Typography>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AICenterPage() {
  const [status, setStatus] = useState(null);
  const [queue, setQueue] = useState([]);
  const [failed, setFailed] = useState([]);
  const [settings, setSettings] = useState({ aiPostingEnabled: false, aiMode: 'manual' });
  const [loading, setLoading] = useState(true);
  const [settingUpdating, setSettingUpdating] = useState(false);

  const [triggering, setTriggering] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [statusRes, queueRes, failedRes, settingsRes] = await Promise.allSettled([
        aiAdminApi.getStatus(),
        aiAdminApi.getQueue(),
        aiAdminApi.getFailed(),
        aiAdminApi.getSettings(),
      ]);

      if (statusRes.status === 'fulfilled') setStatus(statusRes.value.data);
      if (queueRes.status === 'fulfilled') setQueue(queueRes.value.data.queue ?? []);
      if (failedRes.status === 'fulfilled') setFailed(failedRes.value.data.failed ?? []);
      if (settingsRes.status === 'fulfilled') setSettings(settingsRes.value.data);
    } catch (err) {
      toast.error('Failed to load AI Center data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleToggleEnabled = async (e) => {
    const val = e.target.checked;
    setSettingUpdating(true);
    try {
      const res = await aiAdminApi.updateSettings({ aiPostingEnabled: val });
      setSettings(res.data);
      toast.success(val ? '🤖 AI posting enabled' : '⏸ AI posting disabled');
    } catch {
      toast.error('Failed to update setting');
    } finally {
      setSettingUpdating(false);
    }
  };

  const handleModeChange = async (_, newMode) => {
    if (!newMode) return;
    setSettingUpdating(true);
    try {
      const res = await aiAdminApi.updateSettings({ aiMode: newMode });
      setSettings(res.data);
      toast.success(`Mode set to: ${newMode}`);
    } catch {
      toast.error('Failed to update mode');
    } finally {
      setSettingUpdating(false);
    }
  };

  const handleTrigger = async () => {
    setTriggering(true);
    try {
      await aiAdminApi.trigger();
      toast.success('🚀 Pipeline triggered — check logs');
      // Auto-refresh after 3s to show updated status
      setTimeout(loadAll, 3000);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to trigger');
    } finally {
      setTriggering(false);
    }
  };

  //Bulk publish 
  const bulkPublish = async () => {
    const toPublish = queue.filter((c) => c.status === 'approved');
    if (!toPublish.length) return;
    setTriggering(true);
    try {
      await Promise.all(toPublish.map(c => aiAdminApi.publish(c._id)));
      toast.success(`Successfully published ${toPublish.length} items`);
      loadAll();
    } catch (err) {
      toast.error('Failed to bulk publish items');
    } finally {
      setTriggering(false);
    }
  };

  //Bulk Approve 
  const bulkApprove = async () => {
    const toApprove = queue.filter((c) => c.status === 'pending');
    if (!toApprove.length) return;
    setTriggering(true);
    try {
      await Promise.all(toApprove.map(c => aiAdminApi.approve(c._id)));
      toast.success(`Successfully approved ${toApprove.length} items`);
      loadAll();
    } catch (err) {
      toast.error('Failed to bulk approve items');
    } finally {
      setTriggering(false);
    }
  };

  //Bulk Accept 
  const bulkAccept = async () => {
    if (!failed.length) return;
    setTriggering(true);
    try {
      await Promise.all(failed.map(c => aiAdminApi.approve(c._id)));
      toast.success(`Successfully accepted ${failed.length} failed items`);
      loadAll();
    } catch (err) {
      toast.error('Failed to bulk accept failed items');
    } finally {
      setTriggering(false);
    }
  };

  const pendingQueue = queue.filter((c) => c.status === 'pending');
  const approvedQueue = queue.filter((c) => c.status === 'approved');

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
        <CircularProgress sx={{ color: '#6366f1' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', pb: 6 }}>

      {/* ── Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SmartToy sx={{ color: '#fff', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ color: '#e4e4e7', lineHeight: 1 }}>
            AI Center
          </Typography>
          <Typography variant="caption" sx={{ color: '#71717a' }}>
            Autonomous content pipeline management
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={loadAll} sx={{ ml: 'auto', color: '#71717a' }}>
            <Refresh />
          </IconButton>
        </Tooltip>
        <Tooltip title="Manually trigger one pipeline run now">
          <Button
            variant="outlined"
            size="small"
            startIcon={<PlayArrow />}
            onClick={handleTrigger}
            disabled={triggering || status?.isRunning}
            sx={{
              borderColor: '#6366f144',
              color: '#818cf8',
              fontSize: '0.72rem',
              '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
            }}
          >
            {triggering || status?.isRunning ? 'Running…' : 'Run Pipeline'}
          </Button>
        </Tooltip>
      </Box>

      {/* ── Stats row ── */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
          <StatCard
            icon={<Timeline sx={{ color: '#6366f1', fontSize: 20 }} />}
            label="Total Generated"
            value={status?.totalGenerated}
            color="#6366f1"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard
            icon={<PendingActions sx={{ color: '#f59e0b', fontSize: 20 }} />}
            label="Pending Approval"
            value={status?.pendingApproval}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard
            icon={<PublishedWithChanges sx={{ color: '#22c55e', fontSize: 20 }} />}
            label="Published"
            value={status?.totalPublished}
            color="#22c55e"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard
            icon={<WarningAmber sx={{ color: '#ef4444', fontSize: 20 }} />}
            label="Failed Jobs"
            value={failed.length}
            color="#ef4444"
          />
        </Grid>
      </Grid>

      {/* ── Control Panel ── */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          mb: 4,
          background: 'linear-gradient(145deg, rgba(28, 28, 42, 0.85) 0%, rgba(18, 18, 28, 0.92) 100%)',
          backdropFilter: 'blur(30px) saturate(190%)',
          WebkitBackdropFilter: 'blur(30px) saturate(190%)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.2), 0 20px 50px -10px rgba(0, 0, 0, 0.7)',
          borderRadius: '24px',
        }}
      >
        <SectionTitle>System Controls</SectionTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>

          {/* Master toggle */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PowerSettingsNew
              sx={{ color: settings.aiPostingEnabled ? '#22c55e' : '#71717a', fontSize: 20 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.aiPostingEnabled}
                  onChange={handleToggleEnabled}
                  disabled={settingUpdating}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#22c55e' },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#22c55e' },
                  }}
                />
              }
              label={
                <Typography variant="body2" fontWeight={600} sx={{ color: '#e4e4e7' }}>
                  AI Posting {settings.aiPostingEnabled ? 'Enabled' : 'Disabled'}
                </Typography>
              }
            />
          </Box>

          <Divider orientation="vertical" flexItem sx={{ borderColor: '#27272a' }} />

          {/* Mode selector */}
          <Box>
            <Typography variant="caption" sx={{ color: '#71717a', display: 'block', mb: 1 }}>
              Posting Mode
            </Typography>
            <ToggleButtonGroup
              value={settings.aiMode}
              exclusive
              onChange={handleModeChange}
              disabled={settingUpdating}
              size="small"
              sx={{
                '& .MuiToggleButton-root': {
                  color: '#71717a',
                  borderColor: '#27272a',
                  fontSize: '0.7rem',
                  px: 2,
                  py: 0.5,
                  textTransform: 'capitalize',
                  '&.Mui-selected': {
                    color: '#fff',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    borderColor: '#6366f1',
                  },
                },
              }}
            >
              <ToggleButton value="manual">Manual</ToggleButton>
              <ToggleButton value="semi">Semi-Auto</ToggleButton>
              <ToggleButton value="auto">Fully Auto</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ borderColor: '#27272a', display: { xs: 'none', md: 'block' } }} />

          {/* Interval selector */}
          <Box sx={{ minWidth: 200, flex: 1, maxWidth: 300 }}>
            <Typography variant="caption" sx={{ color: '#71717a', display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <span>Posting Interval</span>
              <span style={{ color: '#e4e4e7', fontWeight: 600 }}>
                {settings.aiInterval < 60 ? `${settings.aiInterval} mins` : `${(settings.aiInterval / 60).toFixed(1)} hrs`}
              </span>
            </Typography>
            <Slider
              value={settings.aiInterval || 180}
              min={2}
              max={1440}
              step={1}
              onChange={(e, val) => setSettings({ ...settings, aiInterval: val })}
              onChangeCommitted={async (e, val) => {
                setSettingUpdating(true);
                try {
                  const res = await aiAdminApi.updateSettings({ aiInterval: val });
                  setSettings(res.data);
                  toast.success(`Interval updated to ${val < 60 ? val + ' mins' : (val / 60).toFixed(1) + ' hrs'}`);
                } catch {
                  toast.error('Failed to update interval');
                } finally {
                  setSettingUpdating(false);
                }
              }}
              disabled={settingUpdating}
              sx={{
                color: '#6366f1',
                padding: '13px 0 !important',
                '& .MuiSlider-thumb': { width: 16, height: 16 },
              }}
            />
          </Box>

          {/* Current mode description */}
          <Box sx={{ ml: 'auto' }}>
            <Chip
              label={
                settings.aiMode === 'manual'
                  ? '🔒 Admin publishes manually'
                  : settings.aiMode === 'semi'
                    ? '🔔 Auto-publish + notify admin'
                    : '⚡ Silent auto-publish'
              }
              size="small"
              sx={{
                background: 'rgba(99,102,241,0.1)',
                color: '#818cf8',
                fontSize: '0.65rem',
                border: '1px solid rgba(99,102,241,0.2)',
              }}
            />
          </Box>
        </Box>
      </Paper>

      {/* ── Approved queue (ready to publish) ── */}
      {approvedQueue.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <SectionTitle>✅ Approved — Ready to Publish ({approvedQueue.length})

            <Button
              variant="outlined"
              size="small"
              startIcon={<UploadIcon />}
              onClick={bulkPublish}
              disabled={triggering || status?.isRunning}
              sx={{
                borderColor: '#6366f144',
                color: '#8581f8ff',
                left: "65%",
                fontSize: '0.72rem',
                '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
              }}
            >
              {triggering || status?.isRunning ? 'Publishing...' : 'Publish All'}
            </Button>

          </SectionTitle>
          <Grid container spacing={2}>
            {approvedQueue.map((c) => (
              <Grid item xs={12} sm={6} md={4} key={c._id}>
                <AIContentCard content={c} onAction={loadAll} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* ── Pending queue ── */}
      {pendingQueue.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <SectionTitle>⏳ Pending Review ({pendingQueue.length})

            <Button
              variant="outlined"
              size="small"
              startIcon={<CheckCircle />}
              onClick={bulkApprove}
              disabled={triggering || status?.isRunning}
              sx={{
                borderColor: '#6366f144',
                color: '#8581f8ff',
                fontSize: '0.72rem',
                '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
              }}
            >
              {triggering || status?.isRunning ? 'Accepting...' : 'Accept All'}
            </Button>

          </SectionTitle>
          <Grid container spacing={2}>
            {pendingQueue.map((c) => (
              <Grid item xs={12} sm={6} md={4} key={c._id}>
                <AIContentCard content={c} onAction={loadAll} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {queue.length === 0 && (
        <Alert
          severity="info"
          sx={{ background: 'rgba(99,102,241,0.08)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)', mb: 4 }}
        >
          No content in the queue. The AI pipeline will populate it on the next scheduled run.
        </Alert>
      )}

      {/* ── Failed Jobs ── */}
      {failed.length > 0 && (
        <Box>
          <SectionTitle>❌ Failed Jobs ({failed.length})

            <Button
              variant="outlined"
              size="small"
              startIcon={<CheckCircle />}
              onClick={bulkAccept}
              disabled={triggering || status?.isRunning}
              sx={{
                borderColor: '#6366f144',
                color: '#8581f8ff',
                fontSize: '0.72rem',
                '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
              }}
            >
              {triggering || status?.isRunning ? 'Accepting...' : 'Accept All'}
            </Button>

          </SectionTitle>
          <Grid container spacing={2}>
            {failed.map((c) => (
              <Grid item xs={12} sm={6} md={4} key={c._id}>
                <AIContentCard content={c} onAction={loadAll} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
}
