import { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Chip, Button, IconButton, Avatar, TextField,
  Tooltip, Paper, Divider
  Tooltip, Paper, Divider, Slider, Menu, MenuItem, CircularProgress
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { useAuthStore } from '../../store/authStore';
import { videoApi } from '../../api/client';
import { getMediaUrl } from '../../utils/media.js';
import RankIcon from '../../components/RankIcon';
import { YOUTUBE_FEEDS, extractYouTubeId } from '../../services/videoFeedService.js';
import {
  FREE_STREAM_CINEMA_CATALOG,
  searchArchiveMovies,
} from '../../services/videoFeedService.js';
import toast from 'react-hot-toast';

const Ico = ({ icon, size = 20, color, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} color={color} {...props} />;
};

const SearchIcon = (p) => <Ico icon={HugeIcons.SearchIcon} {...p} />;
const Cancel01Icon = (p) => <Ico icon={HugeIcons.Cancel01Icon} {...p} />;
const PlayIcon = (p) => <Ico icon={HugeIcons.PlayIcon} {...p} />;
const PauseIcon = (p) => <Ico icon={HugeIcons.PauseIcon} {...p} />;
const VolumeHighIcon = (p) => <Ico icon={HugeIcons.VolumeHighIcon} {...p} />;
const VolumeMute02Icon = (p) => <Ico icon={HugeIcons.VolumeMute02Icon} {...p} />;
const FullScreenIcon = (p) => <Ico icon={HugeIcons.MaximizeScreenIcon || HugeIcons.ComputerIcon} {...p} />;
const FavouriteIcon = (p) => <Ico icon={HugeIcons.FavouriteIcon} {...p} />;
const Share01Icon = (p) => <Ico icon={HugeIcons.Share01Icon} {...p} />;
const BookmarkIcon = (p) => <Ico icon={HugeIcons.Bookmark02Icon || HugeIcons.BookmarkIcon} {...p} />;
const CheckmarkBadge01Icon = (p) => <Ico icon={HugeIcons.CheckmarkBadge01Icon} {...p} />;
const Download01Icon = (p) => <Ico icon={HugeIcons.Download01Icon} {...p} />;
const SparklesIcon = (p) => <Ico icon={HugeIcons.SparklesIcon} {...p} />;
const Server01Icon = (p) => <Ico icon={HugeIcons.AiNetworkIcon || HugeIcons.ComputerIcon} {...p} />;
const ThumbsDownIcon = (p) => <Ico icon={HugeIcons.ThumbsDownIcon || HugeIcons.ArrowDown01Icon} {...p} />;

const CATEGORIES = ['All', 'Cyberpunk', 'AI', 'Music', 'Sci-Fi Movies', 'Community Uploads'];
const CATEGORIES = [
  'All',
  'Cyberpunk & Sci-Fi',
  'Animated Cinema',
  'Sci-Fi Classics',
  'Feature Films',
  'Synthwave & Beats',
  'Community Uploads',
];

// ── Initial Mock YouTube Comments ─────────────────────────────────────────────
const INITIAL_COMMENTS = [
  {
    id: 'c1',
    user: 'TechOracleXR',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    rank: 9,
    time: '2 hours ago',
    likes: 428,
    text: 'The holographic lighting and audio fidelity in this stream is unmatched. XR-World watch parties are the future.',
    text: 'Streaming direct high-bandwidth video from free hosting servers with zero ads and cinema audio fidelity. This is peak internet freedom.',
  },
  {
    id: 'c2',
    user: 'MemeLordXR',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
    rank: 8,
    user: 'CyberRacerXR',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
    rank: 7,
    time: '4 hours ago',
    likes: 182,
    text: 'Bro really spawned in 2077 with RTX 5090 shaders on 💀🔥',
    text: 'The multi-server switcher works flawlessly just like the legendary movie streaming websites. Server 1 archive quality is crisp 🔥',
  },
  {
    id: 'c3',
    user: 'AnimeMindXR',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    rank: 8,
    time: '6 hours ago',
    likes: 95,
    text: 'Listening to this while coding synthwave shaders. Absolute masterpiece.',
    text: 'Watching open source cinema classics in XR theater mode while chatting in the side lounge. Masterpiece.',
  },
];

export default function WatchTab() {
  const { user } = useAuthStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Active Video State (YouTube or Native MP4)
  const [activeVideo, setActiveVideo] = useState(YOUTUBE_FEEDS.All[0]);
  const [searchingArchive, setSearchingArchive] = useState(false);

  // Active Film / Video
  const [activeFilm, setActiveFilm] = useState(FREE_STREAM_CINEMA_CATALOG[0]);
  const [activeServerIdx, setActiveServerIdx] = useState(0);
  const [catalogList, setCatalogList] = useState(FREE_STREAM_CINEMA_CATALOG);

  // HTML5 Video Player State
  const videoRef = useRef(null);
  const playerContainerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [theaterMode, setTheaterMode] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [speedMenuAnchor, setSpeedMenuAnchor] = useState(null);
  const hideControlsTimer = useRef(null);

  // YouTube Interaction State
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(activeVideo.likes || 184200);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(activeFilm.likes || 184200);
  const [showFullDesc, setShowFullDesc] = useState(false);
  

  // Comments
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [newCommentText, setNewCommentText] = useState('');

  // Community Videos
  // Community Uploads
  const [communityVideos, setCommunityVideos] = useState([]);

  // Load Community Uploaded Videos
  useEffect(() => {
    const fetchVids = typeof videoApi.list === 'function'
      ? videoApi.list({ filter: 'mostLiked', limit: 6 })
      : videoApi.getVideos('mostLiked', 1, 6);
      ? videoApi.list({ filter: 'mostLiked', limit: 8 })
      : videoApi.getVideos('mostLiked', 1, 8);

    fetchVids
      .then((res) => setCommunityVideos(res.data?.videos || []))
      .catch(() => {});
  }, []);

  // Update like count when active video changes
  // Update like count & reset server index when active film changes
  useEffect(() => {
    setIsLiked(false);
    setLikeCount(activeVideo.likes || Math.floor(12000 + Math.random() * 80000));
    setIsDisliked(false);
    setLikeCount(activeFilm.likes || Math.floor(12000 + Math.random() * 80000));
    setShowFullDesc(false);
  }, [activeVideo]);
    setActiveServerIdx(0);
    setCurrentTime(0);
    setIsPlaying(false);
  }, [activeFilm]);

  // Handle Search / YouTube URL load
  const handleSearch = (e) => {
  // Current active stream URL from selected server
  const currentStreamUrl = activeFilm.servers?.[activeServerIdx]?.url || activeFilm.videoUrl || '';

  // Video Event Handlers
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e, val) => {
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolumeChange = (e, val) => {
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    videoRef.current.muted = nextMute;
    setIsMuted(nextMute);
  };

  const handleSpeedSelect = (speed) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setSpeedMenuAnchor(null);
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Video stream error failover (auto-switch server)
  const handleStreamError = () => {
    const servers = activeFilm.servers || [];
    if (servers.length > 1) {
      const nextIdx = (activeServerIdx + 1) % servers.length;
      if (nextIdx !== activeServerIdx) {
        toast.error(`Server buffer timeout. Auto-switching to ${servers[nextIdx].name}...`, { icon: '🔄' });
        const savedTime = videoRef.current?.currentTime || 0;
        setActiveServerIdx(nextIdx);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.currentTime = savedTime;
            videoRef.current.play().catch(() => {});
          }
        }, 300);
        return;
      }
    }
    toast.error('Stream source unreachable. Please try another server.');
  };

  // Switch server manually (preserving playback timestamp)
  const switchServer = (idx) => {
    if (idx === activeServerIdx) return;
    const savedTime = videoRef.current?.currentTime || 0;
    setActiveServerIdx(idx);
    toast.success(`Switched to ${activeFilm.servers[idx].name}`);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = savedTime;
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }, 250);
  };

  // Controls auto-hide
  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3200);
  };

  // Format seconds to mm:ss or hh:mm:ss
  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '00:00';
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    if (h > 0) {
      return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Search films (Local Curated + Live Internet Archive API)
  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;

    const extractedId = extractYouTubeId(searchQuery);
    if (extractedId) {
      setActiveVideo({
        id: 'yt-custom-' + Date.now(),
        youtubeId: extractedId,
        title: `YouTube Video: ${extractedId}`,
        channelTitle: 'External YouTube Stream',
        channelAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=100&q=80',
        subscribers: '100K subscribers',
        views: '1,200,000 views',
        publishedAt: 'Just now',
        duration: 'HD',
        thumbnail: `https://img.youtube.com/vi/${extractedId}/hqdefault.jpg`,
        description: `Streaming live directly from YouTube in XR-World Cinema.\nVideo ID: ${extractedId}`,
        tags: ['YouTube', 'XRWorld'],
        likes: 5400,
      });
      toast.success('Loaded YouTube stream!');
    // Direct MP4 / WebM URL paste
    if (searchQuery.startsWith('http') && (searchQuery.includes('.mp4') || searchQuery.includes('.webm'))) {
      const customFilm = {
        id: 'direct-stream-' + Date.now(),
        title: `Custom Direct Stream: ${searchQuery.split('/').pop().slice(0, 30)}`,
        creator: 'Direct Stream Host',
        channelAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
        subscribers: 'External CDN',
        year: 'Live',
        duration: 'Direct Stream',
        views: '1 view',
        category: 'Custom Stream',
        thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
        description: `Direct MP4/WebM stream fetched from custom free hosting URL:\n${searchQuery}`,
        tags: ['DirectStream', 'MP4'],
        likes: 1,
        servers: [{ name: 'Server 1 (Direct URL)', url: searchQuery, quality: 'Direct' }],
      };
      setActiveFilm(customFilm);
      setCatalogList((prev) => [customFilm, ...prev]);
      toast.success('Loaded direct video stream!');
      setSearchQuery('');
      return;
    }

    // Keyword filter on existing videos
    const found = YOUTUBE_FEEDS.All.find(
    // Check local catalog first
    const found = FREE_STREAM_CINEMA_CATALOG.find(
      (v) =>
        v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.channelTitle.toLowerCase().includes(searchQuery.toLowerCase())
        v.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.tags && v.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())))
    );

    if (found) {
      setActiveVideo(found);
      setActiveFilm(found);
      toast.success(`Playing "${found.title}"`);
    } else {
      toast('Filtered related videos below', { icon: '🔍' });
    }

    // Live query Internet Archive Video API
    setSearchingArchive(true);
    try {
      const archiveDocs = await searchArchiveMovies(searchQuery.trim(), 8);
      if (archiveDocs.length > 0) {
        setCatalogList([...archiveDocs, ...FREE_STREAM_CINEMA_CATALOG]);
        if (!found) {
          setActiveFilm(archiveDocs[0]);
          toast.success(`Playing archive movie "${archiveDocs[0].title}"`);
        } else {
          toast.success(`Found ${archiveDocs.length} matching films in Archive repository`);
        }
      } else if (!found) {
        toast('No matching films found. Showing curated catalog.', { icon: '🔍' });
      }
    } catch {
      if (!found) toast.error('Error querying archive video servers');
    } finally {
      setSearchingArchive(false);
    }
  };

  // Interactions
  const handleSubscribe = () => {
    setIsSubscribed(!isSubscribed);
    toast.success(isSubscribed ? `Unsubscribed from ${activeVideo.channelTitle}` : `Subscribed to ${activeVideo.channelTitle}! 🔔`);
    toast.success(isSubscribed ? `Unsubscribed from ${activeFilm.creator}` : `Subscribed to ${activeFilm.creator}! 🔔`);
  };

  const handleToggleLike = () => {
    if (isLiked) {
      setIsLiked(false);
      setLikeCount((prev) => prev - 1);
    } else {
      setIsLiked(true);
      setIsDisliked(false);
      setLikeCount((prev) => prev + 1);
      toast.success('Added to Liked Videos 👍');
    }
  };

  const handleToggleDislike = () => {
    if (isDisliked) {
      setIsDisliked(false);
    } else {
      setIsDisliked(true);
      if (isLiked) {
        setIsLiked(false);
        setLikeCount((prev) => prev - 1);
      }
    }
  };

  const handleShare = () => {
    const url = activeVideo.youtubeId
      ? `https://www.youtube.com/watch?v=${activeVideo.youtubeId}`
      : window.location.href;
    navigator.clipboard?.writeText(url);
    toast.success('Link copied to clipboard! 📋');
    navigator.clipboard.writeText(window.location.href);
    toast.success('Cinema link copied to clipboard! 📋');
  };

  const handleToggleWatchlist = () => {
    setIsSaved(!isSaved);
    toast.success(isSaved ? 'Removed from Watchlist' : 'Saved to Watchlist! 🔖');
  };

  const handleDownload = () => {
    if (!currentStreamUrl) return toast.error('No stream URL available');
    const a = document.createElement('a');
    a.href = currentStreamUrl;
    a.download = `${activeFilm.title.replace(/[^a-zA-Z0-9]/g, '_')}.mp4`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('Starting direct MP4 download from server...');
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment = {
      id: 'c-' + Date.now(),
      user: user?.username || 'You',
      avatar: user?.avatarThumb || user?.avatar,
      rank: user?.rank ?? 1,
      avatar: user?.avatar ? getMediaUrl(user.avatar) : undefined,
      rank: user?.rank || 1,
      time: 'Just now',
      likes: 0,
      text: newCommentText.trim(),
    };
    setComments([newComment, ...comments]);
    setNewCommentText('');
    toast.success('Comment posted!');
  };

  // Filtered sidebar videos
  const feedList = YOUTUBE_FEEDS[selectedCategory] || YOUTUBE_FEEDS.All;
  const filteredSidebar = feedList.filter((v) => {
    if (!searchQuery.trim()) return true;
    return (
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.channelTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });
  // Filtered Up-Next Playlist
  const filteredPlaylist = selectedCategory === 'All'
    ? catalogList
    : selectedCategory === 'Community Uploads'
    ? []
    : catalogList.filter((f) => f.category === selectedCategory || f.tags?.includes(selectedCategory));

  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        p: { xs: 1.5, sm: 2.5, md: 3 },
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2.5,
        gap: 3,
        pb: 8,
      }}
    >
      {/* ── YouTube-Style Header: Search Bar & URL Input ──────────────────── */}
      {/* ── YouTube-Style Top Cinema Header & Search Bar ───────────────────── */}
      <Box
        component="form"
        onSubmit={handleSearch}
        sx={{
          width: '100%',
          maxWidth: 1350,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
          mt: 1,
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            maxWidth: 680,
            width: '100%',
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: '40px',
            px: 2,
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '30px',
            px: 2.2,
            py: 0.5,
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.15), 0 8px 24px rgba(0,0,0,0.4)',
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.12), 0 8px 24px rgba(0,0,0,0.3)',
            transition: 'all 0.2s ease',
            '&:focus-within': {
              borderColor: '#818cf8',
              boxShadow: '0 0 16px rgba(99, 102, 241, 0.35)',
              boxShadow: '0 0 18px rgba(99, 102, 241, 0.35)',
            },
          }}
        >
          <SearchIcon size={20} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 10 }} />
          <TextField
            variant="standard"
            placeholder="Search YouTube or paste URL (e.g. https://youtube.com/watch?v=...)"
            placeholder="Search free films, sci-fi cinema, animation or paste direct .mp4 stream URL..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{ disableUnderline: true }}
            fullWidth
            sx={{
              '& input': {
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 500,
                py: 0.8,
              },
            }}
          />
          {searchQuery && (
            <IconButton size="small" onClick={() => setSearchQuery('')} sx={{ color: 'rgba(255,255,255,0.5)' }}>
              <Cancel01Icon size={16} />
            </IconButton>
          )}
        </Box>

        <Button
          type="submit"
          variant="contained"
          disabled={searchingArchive}
          sx={{
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            borderRadius: '30px',
            px: 3,
            py: 1,
            py: 1.1,
            fontWeight: 700,
            fontSize: '0.82rem',
            fontSize: '0.84rem',
            textTransform: 'none',
            boxShadow: '0 0 18px rgba(239, 68, 68, 0.4)',
            whiteSpace: 'nowrap',
          }}
        >
          Watch
          {searchingArchive ? <CircularProgress size={18} color="inherit" /> : 'Search Cinema'}
        </Button>
      </Box>

      {/* ── YouTube-Style Category Filter Chips ───────────────────────────── */}
      {/* ── Category Filter Chips ─────────────────────────────────────────── */}
      <Box
        sx={{
          width: '100%',
          maxWidth: 1350,
          display: 'flex',
          gap: 1,
          overflowX: 'auto',
          pb: 0.5,
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            onClick={() => setSelectedCategory(cat)}
            sx={{
              background: selectedCategory === cat ? '#ffffff' : 'rgba(255, 255, 255, 0.08)',
              color: selectedCategory === cat ? '#000000' : 'rgba(255, 255, 255, 0.85)',
              fontWeight: 700,
              fontSize: '0.78rem',
              borderRadius: '10px',
              px: 0.5,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                background: selectedCategory === cat ? '#ffffff' : 'rgba(255, 255, 255, 0.16)',
              },
            }}
          />
        ))}
      </Box>

      {/* ── Main YouTube Layout Grid: Player (Left) + Up Next Sidebar (Right) */}
      {/* ── Main Layout: Player Column (Left) + Up-Next Queue (Right) ────── */}
      <Box
        sx={{
          width: '100%',
          maxWidth: 1350,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 400px' },
          gridTemplateColumns: theaterMode ? '1fr' : { xs: '1fr', lg: '1fr 380px' },
          gap: 3,
          alignItems: 'start',
          transition: 'all 0.3s ease',
        }}
      >
        {/* ── Left Column: Video Player, Channel Info, Description, Comments ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* YouTube 16:9 Video Player Container */}
        {/* ── Left Column: Player, Server Switcher, Title, Channel, Comments ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.2 }}>

          {/* Piracy Movie Site Style Stream Server Switcher Bar */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              px: 2,
              py: 1.2,
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mr: 1 }}>
              <Server01Icon size={16} color="#10b981" />
              <Typography variant="caption" fontWeight={800} sx={{ color: '#10b981', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Stream Servers:
              </Typography>
            </Box>

            {(activeFilm.servers || [{ name: 'Server 1 (Primary)', url: currentStreamUrl }]).map((srv, idx) => {
              const isActive = idx === activeServerIdx;
              return (
                <Chip
                  key={srv.name}
                  label={srv.name}
                  onClick={() => switchServer(idx)}
                  size="small"
                  sx={{
                    background: isActive ? 'linear-gradient(135deg, #059669, #10b981)' : 'rgba(255, 255, 255, 0.07)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '0.74rem',
                    borderRadius: '8px',
                    border: `1px solid ${isActive ? '#34d399' : 'rgba(255, 255, 255, 0.12)'}`,
                    boxShadow: isActive ? '0 0 14px rgba(16, 185, 129, 0.4)' : 'none',
                    cursor: 'pointer',
                    '&:hover': {
                      background: isActive ? 'linear-gradient(135deg, #059669, #10b981)' : 'rgba(255, 255, 255, 0.15)',
                    },
                  }}
                />
              );
            })}
          </Box>

          {/* Native HTML5 Cinema Video Player Container */}
          <Paper
            ref={playerContainerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
            elevation={0}
            sx={{
              width: '100%',
              borderRadius: '20px',
              borderRadius: theaterMode ? 0 : '24px',
              overflow: 'hidden',
              background: '#000',
              aspectRatio: '16/9',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 25px rgba(99, 102, 241, 0.2)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.9), 0 0 35px rgba(99, 102, 241, 0.25)',
              position: 'relative',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: showControls ? 'default' : 'none',
            }}
          >
            {activeVideo.youtubeId ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'block',
            {/* Direct Free Video Stream Player */}
            <video
              ref={videoRef}
              src={currentStreamUrl}
              poster={activeFilm.thumbnail}
              onClick={togglePlay}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => { setIsBuffering(false); setIsPlaying(true); }}
              onPause={() => setIsPlaying(false)}
              onError={handleStreamError}
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                background: '#000',
              }}
            />

            {/* Buffering Spinner */}
            {isBuffering && (
              <Box sx={{ position: 'absolute', pointerEvents: 'none', zIndex: 10 }}>
                <CircularProgress size={56} sx={{ color: '#818cf8' }} />
              </Box>
            )}

            {/* Big Play / Pause Overlay Icon on Click */}
            {!isPlaying && !isBuffering && (
              <Box
                onClick={togglePlay}
                sx={{
                  position: 'absolute',
                  zIndex: 8,
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'rgba(15, 23, 42, 0.75)',
                  backdropFilter: 'blur(12px)',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.1)',
                    borderColor: '#818cf8',
                    boxShadow: '0 0 25px rgba(99, 102, 241, 0.6)',
                  },
                }}
              />
            ) : (
              <video
                src={activeVideo.videoUrl}
                poster={activeVideo.thumbnail}
                controls
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  background: '#000',
                }}
              />
              >
                <PlayIcon size={34} color="#ffffff" style={{ marginLeft: 3 }} />
              </Box>
            )}

            {/* Custom Cinema Player Bottom Controls Bar */}
            <AnimatePresence>
              {showControls && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                    padding: '16px 20px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    zIndex: 12,
                  }}
                >
                  {/* Timeline Scrubber */}
                  <Slider
                    size="small"
                    value={currentTime}
                    max={duration || 100}
                    onChange={handleSeek}
                    sx={{
                      color: '#ef4444',
                      height: 4,
                      p: 0,
                      '& .MuiSlider-thumb': {
                        width: 13,
                        height: 13,
                        transition: '0.2s',
                        '&:hover, &.Mui-focusVisible': {
                          boxShadow: '0 0 0 8px rgba(239, 68, 68, 0.25)',
                        },
                      },
                      '& .MuiSlider-rail': {
                        background: 'rgba(255, 255, 255, 0.3)',
                      },
                    }}
                  />

                  {/* Player Controls Row */}
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {/* Left: Play/Pause, Volume, Time */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <IconButton onClick={togglePlay} size="small" sx={{ color: '#fff' }}>
                        {isPlaying ? <PauseIcon size={24} /> : <PlayIcon size={24} />}
                      </IconButton>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: 130 }}>
                        <IconButton onClick={toggleMute} size="small" sx={{ color: '#fff' }}>
                          {isMuted || volume === 0 ? <VolumeMute02Icon size={20} /> : <VolumeHighIcon size={20} />}
                        </IconButton>
                        <Slider
                          size="small"
                          value={isMuted ? 0 : volume}
                          min={0}
                          max={1}
                          step={0.05}
                          onChange={handleVolumeChange}
                          sx={{
                            color: '#fff',
                            height: 3,
                            '& .MuiSlider-thumb': { width: 10, height: 10 },
                          }}
                        />
                      </Box>

                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.85)', fontWeight: 600, ml: 1 }}>
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </Typography>
                    </Box>

                    {/* Right: Server Badge, Speed, Theater, Fullscreen */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {/* Current Server Pill */}
                      <Chip
                        label={activeFilm.servers?.[activeServerIdx]?.quality || 'HD'}
                        size="small"
                        sx={{
                          height: 22,
                          background: 'rgba(255, 255, 255, 0.15)',
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          borderRadius: '4px',
                        }}
                      />

                      {/* Speed Menu Button */}
                      <Button
                        size="small"
                        onClick={(e) => setSpeedMenuAnchor(e.currentTarget)}
                        sx={{
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          minWidth: 'auto',
                          px: 1,
                          py: 0.3,
                          borderRadius: '6px',
                          background: 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        {playbackSpeed}x
                      </Button>

                      {/* Theater Mode Button */}
                      <Tooltip title={theaterMode ? 'Default View' : 'Theater Mode'}>
                        <IconButton onClick={() => setTheaterMode(!theaterMode)} size="small" sx={{ color: '#fff' }}>
                          <Box sx={{ width: 18, height: 12, border: '2px solid #fff', borderRadius: '2px' }} />
                        </IconButton>
                      </Tooltip>

                      {/* Fullscreen Button */}
                      <Tooltip title="Fullscreen">
                        <IconButton onClick={toggleFullscreen} size="small" sx={{ color: '#fff' }}>
                          <FullScreenIcon size={20} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Playback Speed Menu */}
            <Menu
              anchorEl={speedMenuAnchor}
              open={Boolean(speedMenuAnchor)}
              onClose={() => setSpeedMenuAnchor(null)}
              PaperProps={{
                sx: {
                  background: 'rgba(15, 23, 42, 0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#fff',
                },
              }}
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((spd) => (
                <MenuItem
                  key={spd}
                  onClick={() => handleSpeedSelect(spd)}
                  selected={playbackSpeed === spd}
                  sx={{ fontSize: '0.82rem', fontWeight: 600 }}
                >
                  {spd === 1 ? 'Normal (1x)' : `${spd}x`}
                </MenuItem>
              ))}
            </Menu>
          </Paper>

          {/* Video Title */}
          <Typography
            variant="h5"
            fontWeight={800}
            sx={{
              color: '#ffffff',
              letterSpacing: '-0.02em',
              lineHeight: 1.3,
            }}
          >
            {activeVideo.title}
            {activeFilm.title}
          </Typography>

          {/* YouTube Channel Info Bar & Action Buttons */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              pb: 1,
            }}
          >
            {/* Channel info */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                src={activeVideo.channelAvatar}
                src={activeFilm.channelAvatar}
                sx={{
                  width: 44,
                  height: 44,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                {activeVideo.channelTitle?.[0]}
                {activeFilm.creator?.[0]}
              </Avatar>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant="body1" fontWeight={700} sx={{ color: '#ffffff' }}>
                    {activeVideo.channelTitle}
                    {activeFilm.creator}
                  </Typography>
                  <Tooltip title="Verified Channel">
                  <Tooltip title="Verified Cinema Vault">
                    <span>
                      <CheckmarkBadge01Icon size={16} color="#818cf8" />
                    </span>
                  </Tooltip>
                </Box>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {activeVideo.subscribers || '1.2M subscribers'}
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)' }}>
                  {activeFilm.subscribers}
                </Typography>
              </Box>

              {/* YouTube Subscribe Button */}
              <Button
                variant="contained"
                onClick={handleSubscribe}
                sx={{
                  ml: 1.5,
                  borderRadius: '24px',
                  px: 2.5,
                  py: 0.8,
                  px: 2.2,
                  py: 0.7,
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  fontSize: '0.8rem',
                  textTransform: 'none',
                  background: isSubscribed
                    ? 'rgba(255, 255, 255, 0.12)'
                    : '#ffffff',
                  color: isSubscribed ? 'rgba(255, 255, 255, 0.85)' : '#000000',
                  boxShadow: isSubscribed ? 'none' : '0 0 16px rgba(255, 255, 255, 0.25)',
                  background: isSubscribed ? 'rgba(255, 255, 255, 0.15)' : '#ffffff',
                  color: isSubscribed ? '#ffffff' : '#000000',
                  boxShadow: isSubscribed ? 'none' : '0 0 16px rgba(255, 255, 255, 0.3)',
                  '&:hover': {
                    background: isSubscribed
                      ? 'rgba(255, 255, 255, 0.2)'
                      : '#f1f1f1',
                    background: isSubscribed ? 'rgba(255, 255, 255, 0.25)' : '#f1f1f1',
                  },
                }}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </Button>
            </Box>

            {/* YouTube Action Buttons: Like/Dislike, Share, Save */}
            {/* Action Buttons: Like/Dislike, Share, Download, Watchlist */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {/* Like / Dislike pill */}
              {/* Like / Dislike pill group */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '24px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  overflow: 'hidden',
                }}
              >
                <Button
                  onClick={handleToggleLike}
                  startIcon={<FavouriteIcon size={16} color={isLiked ? '#ef4444' : '#ffffff'} />}
                  startIcon={<FavouriteIcon size={17} color={isLiked ? '#ef4444' : '#fff'} />}
                  sx={{
                    color: isLiked ? '#ef4444' : '#ffffff',
                    color: '#fff',
                    textTransform: 'none',
                    fontWeight: 700,
                    textTransform: 'none',
                    fontSize: '0.8rem',
                    py: 0.7,
                    px: 1.8,
                    borderRadius: 0,
                    '&:hover': { background: 'rgba(255, 255, 255, 0.12)' },
                  }}
                >
                  {likeCount >= 1000 ? `${(likeCount / 1000).toFixed(1)}K` : likeCount}
                  {likeCount.toLocaleString()}
                </Button>
                <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255, 255, 255, 0.15)' }} />
                <Button
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    minWidth: 42,
                    px: 1.2,
                    borderRadius: 0,
                  }}
                <IconButton
                  onClick={handleToggleDislike}
                  size="small"
                  sx={{ px: 1.2, py: 0.7, color: isDisliked ? '#818cf8' : 'rgba(255, 255, 255, 0.7)' }}
                >
                  👎
                </Button>
                  <ThumbsDownIcon size={16} />
                </IconButton>
              </Box>

              {/* Share button */}
              {/* Share */}
              <Button
                onClick={handleShare}
                startIcon={<Share01Icon size={16} />}
                startIcon={<Share01Icon size={17} />}
                sx={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  color: '#fff',
                  borderRadius: '24px',
                  px: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  py: 0.7,
                  px: 1.8,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { background: 'rgba(255, 255, 255, 0.15)' },
                  '&:hover': { background: 'rgba(255, 255, 255, 0.14)' },
                }}
              >
                Share
              </Button>

              {/* Save button */}
              {/* Direct MP4 Download from Hosting Server */}
              <Button
                onClick={() => toast.success('Saved to your XR Library! 💾')}
                startIcon={<BookmarkIcon size={16} />}
                onClick={handleDownload}
                startIcon={<Download01Icon size={17} />}
                sx={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  color: '#fff',
                  borderRadius: '24px',
                  px: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  py: 0.7,
                  px: 1.8,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { background: 'rgba(255, 255, 255, 0.15)' },
                  '&:hover': { background: 'rgba(255, 255, 255, 0.14)' },
                }}
              >
                Save
                Download
              </Button>

              {/* Watchlist */}
              <IconButton
                onClick={handleToggleWatchlist}
                sx={{
                  background: isSaved ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                  color: isSaved ? '#818cf8' : '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { background: 'rgba(255, 255, 255, 0.14)' },
                }}
              >
                <BookmarkIcon size={18} />
              </IconButton>
            </Box>
          </Box>

          {/* YouTube Description Box */}
          <Paper
            elevation={0}
          <Box
            onClick={() => setShowFullDesc(!showFullDesc)}
            sx={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              borderRadius: '16px',
              p: 2,
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              transition: 'background 0.2s',
              '&:hover': { background: 'rgba(255, 255, 255, 0.08)' },
              transition: 'background 0.2s ease',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.08)',
              },
            }}
          >
            <Typography variant="body2" fontWeight={700} sx={{ color: '#ffffff', mb: 0.8 }}>
              {activeVideo.views} • {activeVideo.publishedAt} •{' '}
              {activeVideo.tags?.map((t) => `#${t} `)}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.8 }}>
              <Typography variant="body2" fontWeight={800} sx={{ color: '#ffffff' }}>
                {activeFilm.views}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                •
              </Typography>
              <Typography variant="body2" fontWeight={600} sx={{ color: 'rgba(255, 255, 255, 0.75)' }}>
                {activeFilm.publishedAt}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                •
              </Typography>
              <Chip
                label={activeFilm.category || 'Cinema'}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  background: 'rgba(99, 102, 241, 0.2)',
                  color: '#818cf8',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
              />
            </Box>

            {/* Tags */}
            {activeFilm.tags && (
              <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mb: 1 }}>
                {activeFilm.tags.map((tag) => (
                  <Typography key={tag} variant="caption" sx={{ color: '#38bdf8', fontWeight: 700 }}>
                    #{tag}
                  </Typography>
                ))}
              </Box>
            )}

            {/* Description Text */}
            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                whiteSpace: 'pre-wrap',
                color: 'rgba(255, 255, 255, 0.85)',
                whiteSpace: 'pre-line',
                lineHeight: 1.6,
                display: showFullDesc ? 'block' : '-webkit-box',
                fontSize: '0.88rem',
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: showFullDesc ? 'unset' : 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {activeVideo.description}
              {activeFilm.description}
            </Typography>

            <Typography variant="caption" fontWeight={700} sx={{ color: '#a5b4fc', mt: 1, display: 'block' }}>
            <Typography variant="caption" fontWeight={700} sx={{ color: '#818cf8', display: 'block', mt: 0.8 }}>
              {showFullDesc ? 'Show less' : '...more'}
            </Typography>
          </Paper>
          </Box>

          {/* YouTube Comments Section */}
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="h6" fontWeight={800} sx={{ color: '#ffffff' }}>
                {comments.length} Comments
              </Typography>
              <Typography variant="body2" fontWeight={600} sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                Sort by Top
              </Typography>
            </Box>

            {/* Add a comment */}
            <Box
              component="form"
              onSubmit={handleAddComment}
              sx={{ display: 'flex', gap: 2, mb: 3 }}
            >
            {/* Comment Input Box */}
            <Box component="form" onSubmit={handleAddComment} sx={{ display: 'flex', gap: 1.8 }}>
              <Avatar
                src={user?.avatarThumb || user?.avatar}
                sx={{ width: 40, height: 40, bgcolor: '#4f46e5' }}
                src={user?.avatar ? getMediaUrl(user.avatar) : undefined}
                sx={{ width: 40, height: 40, border: '1px solid rgba(255, 255, 255, 0.2)' }}
              >
                {user?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <TextField
                  variant="standard"
                  placeholder="Add a public comment..."
                  placeholder="Add a comment on this stream..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  fullWidth
                  sx={{
                    '& input': { color: '#fff', fontSize: '0.9rem', py: 0.8 },
                    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
                  multiline
                  InputProps={{
                    disableUnderline: false,
                    sx: {
                      color: '#fff',
                      fontSize: '0.88rem',
                      '&:before': { borderColor: 'rgba(255, 255, 255, 0.2)' },
                      '&:hover:before': { borderColor: '#818cf8 !important' },
                      '&:after': { borderColor: '#818cf8' },
                    },
                  }}
                />
                {newCommentText && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 0.5 }}>
                    <Button
                      size="small"
                      onClick={() => setNewCommentText('')}
                      sx={{ color: 'rgba(255, 255, 255, 0.6)', textTransform: 'none' }}
                      sx={{ color: 'rgba(255, 255, 255, 0.6)', textTransform: 'none', fontWeight: 600 }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="small"
                      type="submit"
                      variant="contained"
                      size="small"
                      sx={{
                        background: '#3b82f6',
                        color: '#fff',
                        borderRadius: '20px',
                        background: '#38bdf8',
                        color: '#000',
                        fontWeight: 700,
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: '18px',
                        px: 2,
                        '&:hover': { background: '#0284c7', color: '#fff' },
                      }}
                    >
                      Comment
                    </Button>
                  </Box>
                )}
              </Box>
            </Box>

            {/* Comments List */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {comments.map((c) => (
                <Box key={c.id} sx={{ display: 'flex', gap: 2 }}>
                  <Avatar src={c.avatar} sx={{ width: 38, height: 38 }}>
                    {c.user?.[0]}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {comments.map((comment) => (
                <Box key={comment.id} sx={{ display: 'flex', gap: 1.8, alignItems: 'flex-start' }}>
                  <Avatar src={comment.avatar} sx={{ width: 36, height: 36 }}>
                    {comment.user[0]}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                      <Typography variant="body2" fontWeight={700} sx={{ color: '#ffffff' }}>
                        @{c.user}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" fontWeight={700} sx={{ color: '#ffffff' }}>
                        @{comment.user}
                      </Typography>
                      {c.rank && <RankIcon rank={c.rank} size={15} />}
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                        {c.time}
                      {comment.rank && <RankIcon rank={comment.rank} size={13} />}
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)' }}>
                        {comment.time}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.88)', lineHeight: 1.5 }}>
                      {c.text}
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.88)', mt: 0.3, lineHeight: 1.5 }}>
                      {comment.text}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
                      <IconButton size="small" sx={{ color: 'rgba(255, 255, 255, 0.5)', p: 0.5 }}>
                      <IconButton size="small" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                        <FavouriteIcon size={14} />
                      </IconButton>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                        {c.likes}
                        {comment.likes || 0}
                      </Typography>
                      <Button size="small" sx={{ color: 'rgba(255, 255, 255, 0.5)', textTransform: 'none', fontSize: '0.72rem' }}>
                      <Button size="small" sx={{ color: 'rgba(255, 255, 255, 0.6)', textTransform: 'none', fontSize: '0.75rem', fontWeight: 600 }}>
                        Reply
                      </Button>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* ── Right Column: YouTube Up Next / Related Videos Sidebar ─────────── */}
        {/* ── Right Column: YouTube "Up Next" / Recommended Queue ─────────── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#ffffff' }}>
            Up Next
          <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#ffffff', letterSpacing: '-0.01em' }}>
            Up Next • Free Cinema Streams
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
            {filteredSidebar.map((vid) => {
              const isCurrent = (vid.youtubeId && vid.youtubeId === activeVideo.youtubeId) || vid.id === activeVideo.id;

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {filteredPlaylist.map((film) => {
              const isCurrent = film.id === activeFilm.id;
              return (
                <Paper
                  key={vid.id}
                  key={film.id}
                  elevation={0}
                  onClick={() => setActiveVideo(vid)}
                  onClick={() => {
                    setActiveFilm(film);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    p: 1,
                    borderRadius: '16px',
                    background: isCurrent
                      ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.2), rgba(18, 18, 30, 0.9))'
                      : 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '14px',
                    background: isCurrent ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${isCurrent ? '#818cf8' : 'rgba(255, 255, 255, 0.08)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.09)',
                      transform: 'translateX(3px)',
                      borderColor: 'rgba(255, 255, 255, 0.25)',
                    },
                  }}
                >
                  {/* Thumbnail with duration badge */}
                  <Box
                    sx={{
                      width: { xs: 120, sm: 140 },
                      position: 'relative',
                      width: 140,
                      height: 80,
                      borderRadius: '10px',
                      background: `url(${vid.thumbnail}) center/cover no-repeat`,
                      position: 'relative',
                      overflow: 'hidden',
                      flexShrink: 0,
                      background: '#12121e',
                    }}
                  >
                    <Chip
                      label={vid.duration || 'HD'}
                      size="small"
                    <img
                      src={film.thumbnail}
                      alt={film.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        height: 18,
                        fontSize: '0.62rem',
                        background: 'rgba(0, 0, 0, 0.82)',
                        color: '#fff',
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        background: 'rgba(0, 0, 0, 0.85)',
                        color: '#ffffff',
                        px: 0.6,
                        py: 0.2,
                        borderRadius: '4px',
                      }}
                    />
                    >
                      {film.duration}
                    </Box>
                  </Box>

                  {/* Video Details */}
                  <Box sx={{ flex: 1, minWidth: 0, py: 0.3 }}>
                  {/* Title & metadata */}
                  <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        color: '#ffffff',
                        color: isCurrent ? '#818cf8' : '#ffffff',
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitBoxOrient: 'vertical',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.3,
                        mb: 0.5,
                        mb: 0.4,
                      }}
                    >
                      {vid.title}
                      {film.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block' }}>
                      {vid.channelTitle}

                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', display: 'block' }} noWrap>
                      {film.creator}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)', display: 'block' }}>
                      {vid.views} • {vid.publishedAt}

                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)', display: 'block' }}>
                      {film.views}
                    </Typography>
                  </Box>
                </Paper>
              );
            })}
          </Box>

            {/* Community Uploads in Sidebar */}
            {communityVideos.length > 0 && (
              <>
                <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                <Typography variant="caption" fontWeight={800} sx={{ color: '#818cf8', letterSpacing: 0.5 }}>
                  COMMUNITY CLIPS
                </Typography>
                {communityVideos.map((cv) => (
          {/* Community Video Uploads */}
          {communityVideos.length > 0 && (
            <>
              <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', my: 1 }} />
              <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#ffffff', letterSpacing: '-0.01em' }}>
                Community Uploads
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                {communityVideos.slice(0, 4).map((cv) => (
                  <Paper
                    key={cv._id}
                    elevation={0}
                    onClick={() => {
                      setActiveVideo({
                      setActiveFilm({
                        id: cv._id,
                        videoUrl: getMediaUrl(cv.videoUrl),
                        title: cv.title || 'Community Video',
                        channelTitle: cv.uploader?.username || 'Community Member',
                        creator: cv.uploader?.username || 'Community Creator',
                        channelAvatar: cv.uploader?.avatar ? getMediaUrl(cv.uploader.avatar) : undefined,
                        subscribers: 'Community Creator',
                        year: 'Recent',
                        duration: 'XR Clip',
                        views: `${cv.views || 1} views`,
                        publishedAt: 'Community',
                        duration: 'Clip',
                        thumbnail: cv.thumbnailUrl ? getMediaUrl(cv.thumbnailUrl) : undefined,
                        description: cv.description || 'Uploaded by ' + (cv.uploader?.username || 'Community'),
                        category: 'Community Uploads',
                        thumbnail: cv.thumbnail ? getMediaUrl(cv.thumbnail) : 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
                        description: cv.description || 'Uploaded by XR-World member.',
                        tags: ['Community', 'XR'],
                        likes: cv.likes?.length || 1,
                        likes: cv.likesCount || 0,
                        servers: [{ name: 'Server 1 (XR Cloud)', url: getMediaUrl(cv.videoUrl), quality: 'HD' }],
                      });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    sx={{
                      display: 'flex',
                      gap: 1.5,
                      gap: 1.2,
                      p: 1,
                      borderRadius: '16px',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.07)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateX(3px)' },
                      '&:hover': { background: 'rgba(255, 255, 255, 0.08)' },
                    }}
                  >
                    <Box
                      sx={{
                        width: 120,
                        height: 75,
                        borderRadius: '10px',
                        background: cv.thumbnailUrl
                          ? `url(${getMediaUrl(cv.thumbnailUrl)}) center/cover no-repeat`
                          : 'linear-gradient(135deg, #312e81, #1e1b4b)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <PlayIcon size={20} color="#fff" />
                    <Box sx={{ width: 100, height: 60, borderRadius: '8px', overflow: 'hidden', flexShrink: 0, background: '#111' }}>
                      <img
                        src={cv.thumbnail ? getMediaUrl(cv.thumbnail) : 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=300&q=80'}
                        alt={cv.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{
                          color: '#fff',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {cv.title || 'Community Video'}
                    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <Typography variant="body2" fontWeight={700} sx={{ color: '#fff' }} noWrap>
                        {cv.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block' }}>
                        {cv.uploader?.username || 'Member'}
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                        @{cv.uploader?.username}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
              </>
            )}
          </Box>
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}