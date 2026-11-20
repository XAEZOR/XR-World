import { useState } from 'react';
import {
  Box, Typography, Chip, Button, Grid, Paper, Avatar, TextField,
  Tabs, Tab, Tooltip, IconButton, Divider
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { useAuthStore } from '../../store/authStore';
import { userApi } from '../../api/client';
import RankIcon from '../../components/RankIcon';
import { getRankInfo } from '../../constants/ranks';
import toast from 'react-hot-toast';

const Ico = ({ icon, size = 20, color, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} color={color} {...props} />;
};

const GridIcon = (p) => <Ico icon={HugeIcons.GridIcon} {...p} />;
const CheckmarkCircle01Icon = (p) => <Ico icon={HugeIcons.CheckmarkCircle01Icon} {...p} />;
const SparklesIcon = (p) => <Ico icon={HugeIcons.SparklesIcon} {...p} />;
const Image01Icon = (p) => <Ico icon={HugeIcons.Image01Icon} {...p} />;
const ColorPickerIcon = (p) => <Ico icon={HugeIcons.ColorPickerIcon} {...p} />;
const Message01Icon = (p) => <Ico icon={HugeIcons.Message01Icon} {...p} />;
const Shield01Icon = (p) => <Ico icon={HugeIcons.Shield01Icon} {...p} />;

// ── Preset Banners ─────────────────────────────────────────────────────────────
const BANNER_ITEMS = [
  {
    id: 'b-default',
    name: 'Default Minimalist',
    url: '',
    minRank: 0,
    desc: 'Clean subtle glass gradient',
    previewColor: 'linear-gradient(135deg, #1e1b4b, #0f172a)',
  },
  {
    id: 'b-neon-city',
    name: 'Neon Cyber City',
    url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    minRank: 0,
    desc: 'High-density cyberpunk metropolis skyline',
  },
  {
    id: 'b-matrix',
    name: 'Quantum Rain',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    minRank: 1,
    desc: 'Emerald green holographic data streams',
  },
  {
    id: 'b-synthwave',
    name: 'Synthwave Horizon',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    minRank: 2,
    desc: 'Retro 80s dusk with wireframe grid',
  },
  {
    id: 'b-nebula',
    name: 'Deep Space Nebula',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    minRank: 3,
    desc: 'Cosmic purple star cluster and hyper-space',
  },
  {
    id: 'b-sakura',
    name: 'Neo Tokyo Cherry',
    url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
    minRank: 4,
    desc: 'Illuminated pagoda and sakura blossoms in the rain',
  },
  {
    id: 'b-void',
    name: 'Obsidian Monolith',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    minRank: 5,
    desc: 'Dark liquid glass aesthetic with fluid curves',
  },
];

// ── Preset Glow Colors ────────────────────────────────────────────────────────
const COLOR_ITEMS = [
  { id: 'c-default', name: 'Rank Default', color: '', minRank: 0, hex: '#818cf8' },
  { id: 'c-cyan', name: 'Neon Cyan', color: '#00f5d4', minRank: 0, hex: '#00f5d4' },
  { id: 'c-pink', name: 'Cyber Pink', color: '#f72585', minRank: 1, hex: '#f72585' },
  { id: 'c-purple', name: 'Plasma Violet', color: '#7209b7', minRank: 2, hex: '#7209b7' },
  { id: 'c-green', name: 'Acid Matrix', color: '#39ff14', minRank: 3, hex: '#39ff14' },
  { id: 'c-gold', name: 'Sovereign Gold', color: '#ffd700', minRank: 4, hex: '#ffd700' },
  { id: 'c-blue', name: 'Electric Azure', color: '#3a86ff', minRank: 5, hex: '#3a86ff' },
  { id: 'c-orange', name: 'Solar Flare', color: '#ff9e00', minRank: 6, hex: '#ff9e00' },
];

// ── Preset Chat Bubbles ───────────────────────────────────────────────────────
const BUBBLE_ITEMS = [
  {
    id: 'default',
    name: 'Liquid Glass (Default)',
    desc: 'Signature translucent backdrop with soft refraction border',
    style: {
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
    },
    minRank: 0,
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon Edge',
    desc: 'High-contrast cyan glow border with midnight background',
    style: {
      background: 'rgba(6, 182, 212, 0.08)',
      border: '1px solid rgba(6, 182, 212, 0.5)',
      boxShadow: '0 0 16px rgba(6, 182, 212, 0.25)',
    },
    minRank: 1,
  },
  {
    id: 'obsidian-purple',
    name: 'Obsidian Velvet',
    desc: 'Deep purple tint with subtle amethyst illumination',
    style: {
      background: 'rgba(168, 85, 247, 0.09)',
      border: '1px solid rgba(168, 85, 247, 0.45)',
      boxShadow: '0 0 18px rgba(168, 85, 247, 0.25)',
    },
    minRank: 2,
  },
  {
    id: 'matrix-terminal',
    name: 'Matrix Terminal',
    desc: 'Retro cyberpunk phosphor glow and technical edge',
    style: {
      background: 'rgba(34, 197, 94, 0.08)',
      border: '1px solid rgba(34, 197, 94, 0.5)',
      boxShadow: '0 0 16px rgba(34, 197, 94, 0.2)',
      fontFamily: 'monospace',
    },
    minRank: 3,
  },
  {
    id: 'solar-gold',
    name: 'Solar Sovereign',
    desc: 'Imperial golden aura with warm illumination',
    style: {
      background: 'rgba(234, 179, 8, 0.09)',
      border: '1px solid rgba(234, 179, 8, 0.5)',
      boxShadow: '0 0 20px rgba(234, 179, 8, 0.3)',
    },
    minRank: 4,
  },
];

// ── Preset Badges ─────────────────────────────────────────────────────────────
const BADGE_ITEMS = [
  { id: 'b-none', name: 'None', label: '', icon: '', desc: 'No special badge', minRank: 0 },
  { id: 'pioneer', name: 'Early Pioneer', label: '🎖️ Pioneer', icon: '🎖️', desc: 'Present during the genesis launch', minRank: 0 },
  { id: 'architect', name: 'XR Architect', label: '⚡ Architect', icon: '⚡', desc: 'Crafts rooms and commands the grid', minRank: 1 },
  { id: 'whisperer', name: 'AI Whisperer', label: '🤖 Whisperer', icon: '🤖', desc: 'Commands autonomous neural agents', minRank: 2 },
  { id: 'glitch', name: 'Glitch Hunter', label: '👾 Hunter', icon: '👾', desc: 'Discovers secrets within the system', minRank: 3 },
  { id: 'quantum', name: 'Quantum Core', label: '🔮 Quantum', icon: '🔮', desc: 'Attuned with multi-dimensional states', minRank: 4 },
  { id: 'sovereign', name: 'Sovereign Guard', label: '👑 Sovereign', icon: '👑', desc: 'High-tier community custodian', minRank: 5 },
];

export default function StoreTab() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);
  const [customBannerUrl, setCustomBannerUrl] = useState('');
  const [saving, setSaving] = useState(false);

  // Live preview override states
  const [previewCover, setPreviewCover] = useState(user?.cover || '');
  const [previewColor, setPreviewColor] = useState(user?.usernameColor || '');
  const [previewBubble, setPreviewBubble] = useState(user?.chatBubble || 'default');
  const [previewBadge, setPreviewBadge] = useState(user?.equippedBadge || '');

  const rankInfo = getRankInfo(user?.rank);
  const userRank = user?.rank ?? 0;

  const handleEquip = async (fields, label) => {
    setSaving(true);
    try {
      const res = await userApi.updateProfile(fields);
      updateUser(res.data.user);
      toast.success(`Equipped ${label}!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to equip item');
    } finally {
      setSaving(false);
    }
  };

  const bubbleConfig = BUBBLE_ITEMS.find((b) => b.id === (previewBubble || 'default'))?.style || BUBBLE_ITEMS[0].style;

  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        p: { xs: 2, sm: 3, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
      }}
    >
      {/* ── Top Hero / Live Identity Preview ───────────────────────────────── */}
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 960,
          borderRadius: '26px',
          overflow: 'hidden',
          background: 'linear-gradient(145deg, rgba(22, 22, 36, 0.82) 0%, rgba(12, 12, 20, 0.94) 100%)',
          backdropFilter: 'blur(30px) saturate(190%)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
        }}
      >
        {/* Banner container */}
        <Box
          sx={{
            height: { xs: 130, sm: 170 },
            width: '100%',
            position: 'relative',
            background: previewCover
              ? `url(${previewCover}) center/cover no-repeat`
              : 'linear-gradient(135deg, rgba(99, 102, 241, 0.4) 0%, rgba(168, 85, 247, 0.35) 50%, rgba(15, 23, 42, 0.9) 100%)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            transition: 'background 0.4s ease',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(12, 12, 20, 0.9) 0%, rgba(12, 12, 20, 0.1) 60%)',
            }}
          />
          <Chip
            label="LIVE IDENTITY PREVIEW"
            size="small"
            icon={<SparklesIcon size={14} color="#818cf8" />}
            sx={{
              position: 'absolute',
              top: 14,
              right: 14,
              background: 'rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#c7d2fe',
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: 0.8,
            }}
          />
        </Box>

        {/* User Avatar + Name + Chat Preview */}
        <Box sx={{ p: { xs: 2.5, sm: 3 }, mt: -5, position: 'relative' }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2.5, justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                src={user?.avatarThumb || user?.avatar}
                alt={user?.username}
                sx={{
                  width: { xs: 68, sm: 80 },
                  height: { xs: 68, sm: 80 },
                  borderRadius: '22px',
                  border: '3px solid rgba(255, 255, 255, 0.25)',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
                  bgcolor: '#312e81',
                  fontSize: '1.5rem',
                  fontWeight: 800,
                }}
              >
                {user?.username?.[0]?.toUpperCase()}
              </Avatar>

              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography
                    variant="h6"
                    fontWeight={800}
                    sx={{
                      color: previewColor || rankInfo.color || '#ffffff',
                      textShadow: previewColor ? `0 0 16px ${previewColor}88` : 'none',
                      letterSpacing: '-0.02em',
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {user?.username || 'You'}
                  </Typography>
                  <RankIcon rank={userRank} size={22} />
                  {previewBadge && (
                    <Chip
                      label={previewBadge}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        background: 'rgba(99, 102, 241, 0.18)',
                        border: '1px solid rgba(99, 102, 241, 0.4)',
                        color: '#a5b4fc',
                      }}
                    />
                  )}
                </Box>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', display: 'block', mt: 0.3 }}>
                  Rank {userRank} • {rankInfo.label} • {user?.xp ?? 0} XP
                </Typography>
              </Box>
            </Box>

            {/* Simulated Live Chat Bubble */}
            <Box
              sx={{
                p: 1.8,
                borderRadius: '16px',
                maxWidth: { xs: '100%', sm: 380 },
                width: '100%',
                ...bubbleConfig,
                transition: 'all 0.3s ease',
              }}
            >
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)', display: 'block', mb: 0.5, fontSize: '0.65rem' }}>
                Chat Bubble Preview:
              </Typography>
              <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 500, fontSize: '0.85rem' }}>
                &ldquo;Welcome to the next generation of social interaction in XR-World. 🚀✨&rdquo;
              </Typography>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* ── Category Tabs ─────────────────────────────────────────────────── */}
      <Box sx={{ width: '100%', maxWidth: 960 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 46,
            background: 'rgba(255, 255, 255, 0.04)',
            backdropFilter: 'blur(20px)',
            borderRadius: '18px',
            p: 0.6,
            border: '1px solid rgba(255, 255, 255, 0.08)',
            '& .MuiTabs-indicator': {
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              height: '100%',
              borderRadius: '14px',
              zIndex: 0,
            },
            '& .MuiTab-root': {
              minHeight: 38,
              borderRadius: '14px',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.82rem',
              color: 'rgba(255, 255, 255, 0.6)',
              zIndex: 1,
              transition: 'all 0.2s ease',
              gap: 1,
              '&.Mui-selected': {
                color: '#ffffff',
              },
            },
          }}
        >
          <Tab icon={<Image01Icon size={16} />} iconPosition="start" label="Profile Banners" />
          <Tab icon={<ColorPickerIcon size={16} />} iconPosition="start" label="Rank & Name Glow" />
          <Tab icon={<Message01Icon size={16} />} iconPosition="start" label="Chat Bubbles" />
          <Tab icon={<Shield01Icon size={16} />} iconPosition="start" label="Digital Badges" />
        </Tabs>
      </Box>

      {/* ── Tab Content Panels ────────────────────────────────────────────── */}
      <Box sx={{ width: '100%', maxWidth: 960 }}>
        {/* ── TAB 0: BANNERS ── */}
        {activeTab === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Custom URL Input */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.03)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 1.5,
                alignItems: { xs: 'stretch', sm: 'center' },
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Or paste custom banner image URL (https://...)"
                value={customBannerUrl}
                onChange={(e) => {
                  setCustomBannerUrl(e.target.value);
                  setPreviewCover(e.target.value);
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: 'rgba(0, 0, 0, 0.25)',
                    color: '#fff',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  },
                }}
              />
              <Button
                variant="contained"
                disabled={!customBannerUrl.trim() || saving}
                onClick={() => handleEquip({ cover: customBannerUrl.trim() }, 'Custom Banner')}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  borderRadius: 2,
                  px: 3,
                  fontWeight: 700,
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Apply Custom
              </Button>
            </Paper>

            <Grid container spacing={2}>
              {BANNER_ITEMS.map((item) => {
                const isEquipped = (user?.cover || '') === item.url;
                const isLocked = userRank < item.minRank;

                return (
                  <Grid item xs={12} sm={6} md={4} key={item.id}>
                    <Paper
                      elevation={0}
                      onClick={() => setPreviewCover(item.url)}
                      sx={{
                        p: 1.8,
                        borderRadius: '20px',
                        background: (previewCover === item.url)
                          ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.18), rgba(20, 20, 35, 0.88))'
                          : 'rgba(255, 255, 255, 0.03)',
                        backdropFilter: 'blur(20px)',
                        border: `1px solid ${previewCover === item.url ? '#818cf8' : 'rgba(255, 255, 255, 0.09)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                          transform: 'translateY(-3px)',
                          borderColor: 'rgba(255, 255, 255, 0.25)',
                        },
                      }}
                    >
                      {/* Banner thumbnail */}
                      <Box
                        sx={{
                          height: 100,
                          borderRadius: '14px',
                          background: item.url
                            ? `url(${item.url}) center/cover no-repeat`
                            : item.previewColor || '#1e1b4b',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          mb: 1.5,
                          position: 'relative',
                        }}
                      >
                        {isEquipped && (
                          <Chip
                            label="EQUIPPED"
                            size="small"
                            color="success"
                            sx={{ position: 'absolute', top: 8, right: 8, fontWeight: 800, fontSize: '0.62rem', height: 20 }}
                          />
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ color: '#fff' }}>
                          {item.name}
                        </Typography>
                        {item.minRank > 0 && (
                          <Chip
                            label={`Rank ${item.minRank}+`}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: '0.6rem',
                              background: isLocked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                              color: isLocked ? '#f87171' : '#a5b4fc',
                            }}
                          />
                        )}
                      </Box>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block', mb: 1.5, minHeight: 32 }}>
                        {item.desc}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          fullWidth
                          size="small"
                          disabled={isLocked || isEquipped || saving}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEquip({ cover: item.url }, item.name);
                          }}
                          sx={{
                            background: isEquipped
                              ? 'rgba(34, 197, 94, 0.2)'
                              : 'linear-gradient(135deg, #6366f1, #7c3aed)',
                            color: '#fff',
                            borderRadius: '12px',
                            fontWeight: 700,
                            textTransform: 'none',
                            fontSize: '0.75rem',
                          }}
                        >
                          {isEquipped ? 'Equipped' : isLocked ? `Locked (Rank ${item.minRank})` : 'Equip'}
                        </Button>
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        )}

        {/* ── TAB 1: GLOW COLORS ── */}
        {activeTab === 1 && (
          <Grid container spacing={2}>
            {COLOR_ITEMS.map((item) => {
              const isEquipped = (user?.usernameColor || '') === item.color;
              const isLocked = userRank < item.minRank;

              return (
                <Grid item xs={12} sm={6} md={3} key={item.id}>
                  <Paper
                    elevation={0}
                    onClick={() => setPreviewColor(item.color)}
                    sx={{
                      p: 2.2,
                      borderRadius: '20px',
                      background: previewColor === item.color
                        ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.18), rgba(20, 20, 35, 0.88))'
                        : 'rgba(255, 255, 255, 0.03)',
                      backdropFilter: 'blur(20px)',
                      border: `1px solid ${previewColor === item.color ? item.hex : 'rgba(255, 255, 255, 0.09)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                      textAlign: 'center',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: item.hex,
                        boxShadow: `0 0 20px ${item.hex}88`,
                        mx: 'auto',
                        mb: 1.5,
                      }}
                    />

                    <Typography variant="body2" fontWeight={700} sx={{ color: item.hex, mb: 0.5 }}>
                      {item.name}
                    </Typography>

                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)', display: 'block', mb: 1.5 }}>
                      {item.minRank > 0 ? `Unlocked at Rank ${item.minRank}` : 'All Members'}
                    </Typography>

                    <Button
                      fullWidth
                      size="small"
                      disabled={isLocked || isEquipped || saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEquip({ usernameColor: item.color }, item.name);
                      }}
                      sx={{
                        background: isEquipped
                          ? 'rgba(34, 197, 94, 0.2)'
                          : 'linear-gradient(135deg, #6366f1, #7c3aed)',
                        color: '#fff',
                        borderRadius: '12px',
                        fontWeight: 700,
                        textTransform: 'none',
                        fontSize: '0.75rem',
                      }}
                    >
                      {isEquipped ? 'Equipped' : isLocked ? `Rank ${item.minRank}` : 'Equip'}
                    </Button>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* ── TAB 2: CHAT BUBBLES ── */}
        {activeTab === 2 && (
          <Grid container spacing={2}>
            {BUBBLE_ITEMS.map((item) => {
              const isEquipped = (user?.chatBubble || 'default') === item.id;
              const isLocked = userRank < item.minRank;

              return (
                <Grid item xs={12} sm={6} key={item.id}>
                  <Paper
                    elevation={0}
                    onClick={() => setPreviewBubble(item.id)}
                    sx={{
                      p: 2.5,
                      borderRadius: '20px',
                      background: previewBubble === item.id
                        ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.16), rgba(20, 20, 35, 0.88))'
                        : 'rgba(255, 255, 255, 0.03)',
                      backdropFilter: 'blur(20px)',
                      border: `1px solid ${previewBubble === item.id ? '#818cf8' : 'rgba(255, 255, 255, 0.09)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body1" fontWeight={700} sx={{ color: '#fff' }}>
                        {item.name}
                      </Typography>
                      {isEquipped && (
                        <Chip label="EQUIPPED" size="small" color="success" sx={{ height: 20, fontSize: '0.62rem', fontWeight: 800 }} />
                      )}
                    </Box>

                    {/* Preview box */}
                    <Box sx={{ p: 2, borderRadius: '14px', my: 1.5, ...item.style }}>
                      <Typography variant="body2" sx={{ color: '#fff' }}>
                        This is how your chat messages appear in rooms.
                      </Typography>
                    </Box>

                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block', mb: 2 }}>
                      {item.desc}
                    </Typography>

                    <Button
                      fullWidth
                      size="small"
                      disabled={isLocked || isEquipped || saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEquip({ chatBubble: item.id }, item.name);
                      }}
                      sx={{
                        background: isEquipped
                          ? 'rgba(34, 197, 94, 0.2)'
                          : 'linear-gradient(135deg, #6366f1, #7c3aed)',
                        color: '#fff',
                        borderRadius: '12px',
                        fontWeight: 700,
                        textTransform: 'none',
                      }}
                    >
                      {isEquipped ? 'Equipped' : isLocked ? `Rank ${item.minRank}` : 'Equip Bubble'}
                    </Button>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* ── TAB 3: BADGES ── */}
        {activeTab === 3 && (
          <Grid container spacing={2}>
            {BADGE_ITEMS.map((item) => {
              const isEquipped = (user?.equippedBadge || '') === item.label;
              const isLocked = userRank < item.minRank;

              return (
                <Grid item xs={12} sm={6} md={4} key={item.id}>
                  <Paper
                    elevation={0}
                    onClick={() => setPreviewBadge(item.label)}
                    sx={{
                      p: 2.5,
                      borderRadius: '20px',
                      background: previewBadge === item.label
                        ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.18), rgba(20, 20, 35, 0.88))'
                        : 'rgba(255, 255, 255, 0.03)',
                      backdropFilter: 'blur(20px)',
                      border: `1px solid ${previewBadge === item.label ? '#818cf8' : 'rgba(255, 255, 255, 0.09)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                      textAlign: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: '18px',
                        background: 'rgba(99, 102, 241, 0.15)',
                        border: '1px solid rgba(99, 102, 241, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.75rem',
                        mx: 'auto',
                        mb: 1.5,
                      }}
                    >
                      {item.icon || '⭕'}
                    </Box>

                    <Typography variant="body1" fontWeight={700} sx={{ color: '#fff', mb: 0.5 }}>
                      {item.name}
                    </Typography>

                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block', mb: 2, minHeight: 32 }}>
                      {item.desc}
                    </Typography>

                    <Button
                      fullWidth
                      size="small"
                      disabled={isLocked || isEquipped || saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEquip({ equippedBadge: item.label }, item.name);
                      }}
                      sx={{
                        background: isEquipped
                          ? 'rgba(34, 197, 94, 0.2)'
                          : 'linear-gradient(135deg, #6366f1, #7c3aed)',
                        color: '#fff',
                        borderRadius: '12px',
                        fontWeight: 700,
                        textTransform: 'none',
                      }}
                    >
                      {isEquipped ? 'Equipped' : isLocked ? `Rank ${item.minRank}` : 'Equip Badge'}
                    </Button>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Box>
  );
}