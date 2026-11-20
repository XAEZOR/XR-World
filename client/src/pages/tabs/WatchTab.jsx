import { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Chip, Button, IconButton, Slider, Avatar,
  TextField, Tooltip, Paper, Divider, CircularProgress
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { useAuthStore } from '../../store/authStore';
import { videoApi } from '../../api/client';
import { getMediaUrl } from '../../utils/media.js';
import RankIcon from '../../components/RankIcon';
import toast from 'react-hot-toast';

const Ico = ({ icon, size = 20, color, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} color={color} {...props} />;
};

const PlayIcon = (p) => <Ico icon={HugeIcons.PlayIcon} {...p} />;
const PauseIcon = (p) => <Ico icon={HugeIcons.PauseIcon} {...p} />;
const VolumeHighIcon = (p) => <Ico icon={HugeIcons.VolumeHighIcon} {...p} />;
const VolumeMute01Icon = (p) => <Ico icon={HugeIcons.VolumeMute01Icon} {...p} />;
const FullScreenIcon = (p) => <Ico icon={HugeIcons.FullScreenIcon} {...p} />;
const SentIcon = (p) => <Ico icon={HugeIcons.SentIcon} {...p} />;
const SparklesIcon = (p) => <Ico icon={HugeIcons.SparklesIcon} {...p} />;
const FavouriteIcon = (p) => <Ico icon={HugeIcons.FavouriteIcon} {...p} />;

// ── Curated XR Cinema Channels ───────────────────────────────────────────────
const CHANNELS = [
  {
    id: 'ch-cyber',
    title: 'Cyberpunk 2077 Night City Holo-Stream',
    genre: 'Ambient Sci-Fi',
    viewers: 284,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    poster: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    description: 'High-tech visual journey through futuristic cybernetic realms and neural landscapes.',
  },
  {
    id: 'ch-sora',
    title: 'XR Neural Sora & Sora-Gen Showcase',
    genre: 'AI Cinema',
    viewers: 412,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    poster: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
    description: 'Next-generation synthetic video creations rendered by neural generative models.',
  },
  {
    id: 'ch-lofi',
    title: 'Lofi Cyber Beats & Midnight Rain',
    genre: 'Music & Vibes',
    viewers: 195,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    description: 'Chill downtempo beats and neon reflections for hacking and deep relaxation.',
  },
];

// ── Initial Mock Live Chat Messages ──────────────────────────────────────────
const INITIAL_COMMENTS = [
  { id: '1', user: 'TechOracleXR', rank: 9, text: 'The neural rendering pipeline on this stream is unbelievable.', time: 'Just now' },
  { id: '2', user: 'MemeLordXR', rank: 8, text: 'POV: You woke up in 2077 and forgot to update your cyberware 😂', time: '1m ago' },
  { id: '3', user: 'CyberNomad', rank: 4, text: 'Spatial audio is so crisp right now!', time: '2m ago' },
  { id: '4', user: 'AnimeMindXR', rank: 8, text: 'This aesthetic is peak cyberpunk anime vibes 🌸⚡', time: '3m ago' },
];

export default function WatchTab() {
  const { user } = useAuthStore();
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [currentChannel, setCurrentChannel] = useState(CHANNELS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [theaterMode, setTheaterMode] = useState(false);

  // Chat comments
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [inputComment, setInputComment] = useState('');

  // Floating reaction particles
  const [particles, setParticles] = useState([]);

  // Community uploaded videos
  const [communityVideos, setCommunityVideos] = useState([]);
  const [loadingCommunity, setLoadingCommunity] = useState(true);

  // Load community videos
  useEffect(() => {
    const fetchVideos = typeof videoApi.list === 'function'
      ? videoApi.list({ filter: 'mostLiked', limit: 8 })
      : videoApi.getVideos('mostLiked', 1, 8);

    fetchVideos
      .then((res) => {
        setCommunityVideos(res.data?.videos || []);
      })
      .catch(() => {})
      .finally(() => setLoadingCommunity(false));
  }, []);

  // Sync play/pause & volume
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSeek = (_, value) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const addReaction = (emoji) => {
    const id = Date.now() + Math.random();
    const newParticle = {
      id,
      emoji,
      x: 30 + Math.random() * 40, // percent
    };
    setParticles((prev) => [...prev, newParticle]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 2000);
  };

  const handleSendComment = (e) => {
    e?.preventDefault();
    if (!inputComment.trim()) return;

    const newMsg = {
      id: Date.now().toString(),
      user: user?.username || 'You',
      rank: user?.rank ?? 1,
      text: inputComment.trim(),
      time: 'Just now',
    };
    setComments((prev) => [newMsg, ...prev]);
    setInputComment('');
  };

  const selectVideo = (vid) => {
    setCurrentChannel({
      id: vid._id,
      title: vid.title || 'Community Video',
      genre: 'Community Clip',
      viewers: (vid.views || 0) + 1,
      url: getMediaUrl(vid.videoUrl),
      poster: vid.thumbnailUrl ? getMediaUrl(vid.thumbnailUrl) : undefined,
      description: vid.description || 'Uploaded by ' + (vid.uploader?.username || 'Community Member'),
    });
    setIsPlaying(false);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }, 100);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        p: { xs: 2, sm: 3 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
      }}
    >
      {/* ── Main Stage Grid: Theater + Live Chat ───────────────────────────── */}
      <Box
        sx={{
          width: '100%',
          maxWidth: theaterMode ? 1400 : 1100,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: theaterMode ? '1fr' : '1fr 340px' },
          gap: 2.5,
          transition: 'all 0.3s ease',
        }}
      >
        {/* ── Left / Center: Cinema Screen ────────────────────────────────── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Cinema Screen Container */}
          <Paper
            ref={containerRef}
            elevation={0}
            sx={{
              position: 'relative',
              borderRadius: '24px',
              overflow: 'hidden',
              background: '#06060c',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 35px rgba(99, 102, 241, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              aspectRatio: '16/9',
              minHeight: 280,
            }}
          >
            {/* Live Indicator */}
            <Box
              sx={{
                position: 'absolute',
                top: 16,
                left: 16,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Chip
                label="LIVE XR STAGE"
                size="small"
                sx={{
                  background: 'rgba(239, 68, 68, 0.88)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.65rem',
                  letterSpacing: 0.8,
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 0 16px rgba(239, 68, 68, 0.6)',
                }}
              />
              <Chip
                label={`👁️ ${currentChannel.viewers} watching`}
                size="small"
                sx={{
                  background: 'rgba(0, 0, 0, 0.65)',
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontWeight: 600,
                  fontSize: '0.65rem',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              />
            </Box>

            {/* Video Element */}
            <video
              ref={videoRef}
              src={currentChannel.url}
              poster={currentChannel.poster}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setIsPlaying(false)}
              onClick={togglePlay}
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                cursor: 'pointer',
                background: '#080812',
              }}
            />

            {/* Floating Reaction Particles Overlay */}
            <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 12 }}>
              <AnimatePresence>
                {particles.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 1, y: '80%', x: `${p.x}%`, scale: 0.8 }}
                    animate={{ opacity: 0, y: '15%', scale: 1.8 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.8, ease: 'easeOut' }}
                    style={{ position: 'absolute', fontSize: '2rem' }}
                  >
                    {p.emoji}
                  </motion.div>
                ))}
              </AnimatePresence>
            </Box>

            {/* On-Screen Bottom Control Bar */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 15,
                background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 70%, transparent 100%)',
                p: { xs: 1.5, sm: 2 },
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              {/* Scrub Slider */}
              <Slider
                size="small"
                value={currentTime}
                max={duration || 100}
                onChange={handleSeek}
                sx={{
                  color: '#818cf8',
                  height: 4,
                  p: 0,
                  '& .MuiSlider-thumb': {
                    width: 12,
                    height: 12,
                    transition: '0.2s',
                    '&:hover, &.Mui-focusVisible': {
                      boxShadow: '0 0 0 8px rgba(129, 140, 248, 0.25)',
                    },
                  },
                }}
              />

              {/* Action Buttons & Volume */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <IconButton onClick={togglePlay} sx={{ color: '#fff' }} size="small">
                    {isPlaying ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
                  </IconButton>

                  <IconButton onClick={() => setIsMuted(!isMuted)} sx={{ color: '#fff' }} size="small">
                    {isMuted || volume === 0 ? <VolumeMute01Icon size={20} /> : <VolumeHighIcon size={20} />}
                  </IconButton>

                  <Box sx={{ width: { xs: 50, sm: 80 } }}>
                    <Slider
                      size="small"
                      value={isMuted ? 0 : volume}
                      min={0}
                      max={1}
                      step={0.05}
                      onChange={(_, v) => {
                        setVolume(v);
                        if (isMuted) setIsMuted(false);
                      }}
                      sx={{ color: '#fff', height: 3 }}
                    />
                  </Box>

                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.72rem' }}>
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button
                    size="small"
                    onClick={() => setTheaterMode(!theaterMode)}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.8)',
                      textTransform: 'none',
                      fontSize: '0.72rem',
                      display: { xs: 'none', lg: 'inline-flex' },
                    }}
                  >
                    {theaterMode ? 'Exit Theater' : 'Theater Mode'}
                  </Button>

                  <IconButton onClick={toggleFullscreen} sx={{ color: '#fff' }} size="small">
                    <FullScreenIcon size={20} />
                  </IconButton>
                </Box>
              </Box>
            </Box>
          </Paper>

          {/* Stream Info + Reaction Bar */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: '20px',
              background: 'linear-gradient(145deg, rgba(22, 22, 36, 0.85) 0%, rgba(12, 12, 22, 0.94) 100%)',
              backdropFilter: 'blur(25px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2,
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Typography variant="h6" fontWeight={800} sx={{ color: '#fff' }}>
                  {currentChannel.title}
                </Typography>
                <Chip
                  label={currentChannel.genre}
                  size="small"
                  sx={{
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    fontWeight: 700,
                    fontSize: '0.65rem',
                  }}
                />
              </Box>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                {currentChannel.description}
              </Typography>
            </Box>

            {/* Quick Live Reactions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {['🔥', '💜', '⚡', '🚀', '🤖', '🍿'].map((emoji) => (
                <motion.div whileHover={{ scale: 1.25 }} whileTap={{ scale: 0.85 }} key={emoji}>
                  <Button
                    onClick={() => addReaction(emoji)}
                    size="small"
                    sx={{
                      minWidth: 38,
                      height: 38,
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      fontSize: '1.15rem',
                      '&:hover': {
                        background: 'rgba(99, 102, 241, 0.25)',
                        borderColor: '#818cf8',
                      },
                    }}
                  >
                    {emoji}
                  </Button>
                </motion.div>
              ))}
            </Box>
          </Paper>
        </Box>

        {/* ── Right: Live Watch Party Discussion ────────────────────────────── */}
        {(!theaterMode || window.innerWidth < 1200) && (
          <Paper
            elevation={0}
            sx={{
              borderRadius: '24px',
              background: 'linear-gradient(145deg, rgba(20, 20, 32, 0.88) 0%, rgba(12, 12, 20, 0.95) 100%)',
              backdropFilter: 'blur(25px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              height: { xs: 400, lg: '100%' },
              minHeight: 450,
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <Box sx={{ p: 2, borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#fff', letterSpacing: 0.5 }}>
                WATCH PARTY CHAT
              </Typography>
              <Chip
                label="LIVE"
                size="small"
                color="error"
                sx={{ height: 18, fontSize: '0.62rem', fontWeight: 800 }}
              />
            </Box>

            {/* Messages Scroll Area */}
            <Box sx={{ flex: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column-reverse', gap: 1.5 }}>
              {comments.map((c) => (
                <Box
                  key={c.id}
                  sx={{
                    p: 1.3,
                    borderRadius: '14px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                      <RankIcon rank={c.rank} size={15} />
                      <Typography variant="caption" fontWeight={700} sx={{ color: '#c7d2fe' }}>
                        {c.user}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.65rem' }}>
                      {c.time}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.82rem', lineHeight: 1.4 }}>
                    {c.text}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Send Comment Form */}
            <Box
              component="form"
              onSubmit={handleSendComment}
              sx={{
                p: 1.5,
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                gap: 1,
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Say something to the room..."
                value={inputComment}
                onChange={(e) => setInputComment(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: '#fff',
                    fontSize: '0.82rem',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  },
                }}
              />
              <IconButton
                type="submit"
                disabled={!inputComment.trim()}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: '#fff',
                  borderRadius: 2,
                  p: 1,
                  '&:hover': { background: '#7c3aed' },
                }}
              >
                <SentIcon size={18} />
              </IconButton>
            </Box>
          </Paper>
        )}
      </Box>

      {/* ── Channel Selector & Community Showcase ─────────────────────────── */}
      <Box sx={{ width: '100%', maxWidth: theaterMode ? 1400 : 1100 }}>
        <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#fff', mb: 2, letterSpacing: 0.5 }}>
          FEATURED CHANNELS & STAGES
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 4 }}>
          {CHANNELS.map((ch) => {
            const isSelected = currentChannel.id === ch.id;

            return (
              <Paper
                key={ch.id}
                elevation={0}
                onClick={() => {
                  setCurrentChannel(ch);
                  setIsPlaying(false);
                }}
                sx={{
                  p: 2,
                  borderRadius: '20px',
                  background: isSelected
                    ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.22), rgba(18, 18, 30, 0.95))'
                    : 'rgba(255, 255, 255, 0.03)',
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${isSelected ? '#818cf8' : 'rgba(255, 255, 255, 0.08)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    borderColor: 'rgba(255, 255, 255, 0.25)',
                  },
                }}
              >
                <Box
                  sx={{
                    height: 110,
                    borderRadius: '14px',
                    background: `url(${ch.poster}) center/cover no-repeat`,
                    mb: 1.5,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    position: 'relative',
                  }}
                >
                  <Chip
                    label={`LIVE • ${ch.viewers}`}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      background: 'rgba(0,0,0,0.7)',
                      color: '#f87171',
                      fontWeight: 800,
                      fontSize: '0.62rem',
                    }}
                  />
                </Box>
                <Typography variant="body2" fontWeight={800} sx={{ color: '#fff', mb: 0.5 }}>
                  {ch.title}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {ch.genre}
                </Typography>
              </Paper>
            );
          })}
        </Box>

        {/* Community Uploaded Videos */}
        {communityVideos.length > 0 && (
          <>
            <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#fff', mb: 2, letterSpacing: 0.5 }}>
              COMMUNITY CINEMA CAROUSEL
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2 }}>
              {communityVideos.map((vid) => (
                <Paper
                  key={vid._id}
                  elevation={0}
                  onClick={() => selectVideo(vid)}
                  sx={{
                    p: 1.5,
                    borderRadius: '18px',
                    background: currentChannel.id === vid._id
                      ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.22), rgba(18, 18, 30, 0.95))'
                      : 'rgba(255, 255, 255, 0.03)',
                    border: `1px solid ${currentChannel.id === vid._id ? '#818cf8' : 'rgba(255, 255, 255, 0.08)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      height: 120,
                      borderRadius: '12px',
                      background: vid.thumbnailUrl
                        ? `url(${getMediaUrl(vid.thumbnailUrl)}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #1e1b4b, #312e81)',
                      mb: 1.2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'rgba(0, 0, 0, 0.65)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                      }}
                    >
                      <PlayIcon size={18} />
                    </Box>
                  </Box>

                  <Typography variant="body2" fontWeight={700} sx={{ color: '#fff', noWrap: true, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {vid.title || 'Community Video'}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.5 }}>
                    <RankIcon rank={vid.uploader?.rank} size={14} />
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.72rem' }}>
                      {vid.uploader?.username || 'Member'}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}