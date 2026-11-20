import { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Chip, Button, IconButton, Avatar, TextField,
  Tooltip, Paper, Divider
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { useAuthStore } from '../../store/authStore';
import { videoApi } from '../../api/client';
import { getMediaUrl } from '../../utils/media.js';
import RankIcon from '../../components/RankIcon';
import { YOUTUBE_FEEDS, extractYouTubeId } from '../../services/videoFeedService.js';
import toast from 'react-hot-toast';

const Ico = ({ icon, size = 20, color, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} color={color} {...props} />;
};

const SearchIcon = (p) => <Ico icon={HugeIcons.SearchIcon} {...p} />;
const Cancel01Icon = (p) => <Ico icon={HugeIcons.Cancel01Icon} {...p} />;
const PlayIcon = (p) => <Ico icon={HugeIcons.PlayIcon} {...p} />;
const FavouriteIcon = (p) => <Ico icon={HugeIcons.FavouriteIcon} {...p} />;
const Share01Icon = (p) => <Ico icon={HugeIcons.Share01Icon} {...p} />;
const BookmarkIcon = (p) => <Ico icon={HugeIcons.Bookmark02Icon || HugeIcons.BookmarkIcon} {...p} />;
const CheckmarkBadge01Icon = (p) => <Ico icon={HugeIcons.CheckmarkBadge01Icon} {...p} />;
const SparklesIcon = (p) => <Ico icon={HugeIcons.SparklesIcon} {...p} />;

const CATEGORIES = ['All', 'Cyberpunk', 'AI', 'Music', 'Sci-Fi Movies', 'Community Uploads'];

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
  },
  {
    id: 'c2',
    user: 'MemeLordXR',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
    rank: 8,
    time: '4 hours ago',
    likes: 182,
    text: 'Bro really spawned in 2077 with RTX 5090 shaders on 💀🔥',
  },
  {
    id: 'c3',
    user: 'AnimeMindXR',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    rank: 8,
    time: '6 hours ago',
    likes: 95,
    text: 'Listening to this while coding synthwave shaders. Absolute masterpiece.',
  },
];

export default function WatchTab() {
  const { user } = useAuthStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Active Video State (YouTube or Native MP4)
  const [activeVideo, setActiveVideo] = useState(YOUTUBE_FEEDS.All[0]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(activeVideo.likes || 184200);
  const [showFullDesc, setShowFullDesc] = useState(false);
  
  // Comments
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [newCommentText, setNewCommentText] = useState('');

  // Community Videos
  const [communityVideos, setCommunityVideos] = useState([]);

  // Load Community Uploaded Videos
  useEffect(() => {
    const fetchVids = typeof videoApi.list === 'function'
      ? videoApi.list({ filter: 'mostLiked', limit: 6 })
      : videoApi.getVideos('mostLiked', 1, 6);

    fetchVids
      .then((res) => setCommunityVideos(res.data?.videos || []))
      .catch(() => {});
  }, []);

  // Update like count when active video changes
  useEffect(() => {
    setIsLiked(false);
    setLikeCount(activeVideo.likes || Math.floor(12000 + Math.random() * 80000));
    setShowFullDesc(false);
  }, [activeVideo]);

  // Handle Search / YouTube URL load
  const handleSearch = (e) => {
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
      setSearchQuery('');
      return;
    }

    // Keyword filter on existing videos
    const found = YOUTUBE_FEEDS.All.find(
      (v) =>
        v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.channelTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (found) {
      setActiveVideo(found);
      toast.success(`Playing "${found.title}"`);
    } else {
      toast('Filtered related videos below', { icon: '🔍' });
    }
  };

  const handleSubscribe = () => {
    setIsSubscribed(!isSubscribed);
    toast.success(isSubscribed ? `Unsubscribed from ${activeVideo.channelTitle}` : `Subscribed to ${activeVideo.channelTitle}! 🔔`);
  };

  const handleToggleLike = () => {
    if (isLiked) {
      setIsLiked(false);
      setLikeCount((prev) => prev - 1);
    } else {
      setIsLiked(true);
      setLikeCount((prev) => prev + 1);
      toast.success('Added to Liked Videos 👍');
    }
  };

  const handleShare = () => {
    const url = activeVideo.youtubeId
      ? `https://www.youtube.com/watch?v=${activeVideo.youtubeId}`
      : window.location.href;
    navigator.clipboard?.writeText(url);
    toast.success('Link copied to clipboard! 📋');
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment = {
      id: 'c-' + Date.now(),
      user: user?.username || 'You',
      avatar: user?.avatarThumb || user?.avatar,
      rank: user?.rank ?? 1,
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

  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        p: { xs: 1.5, sm: 2.5, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2.5,
      }}
    >
      {/* ── YouTube-Style Header: Search Bar & URL Input ──────────────────── */}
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
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            maxWidth: 680,
            width: '100%',
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: '40px',
            px: 2,
            py: 0.5,
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.15), 0 8px 24px rgba(0,0,0,0.4)',
            transition: 'all 0.2s ease',
            '&:focus-within': {
              borderColor: '#818cf8',
              boxShadow: '0 0 16px rgba(99, 102, 241, 0.35)',
            },
          }}
        >
          <SearchIcon size={20} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 10 }} />
          <TextField
            variant="standard"
            placeholder="Search YouTube or paste URL (e.g. https://youtube.com/watch?v=...)"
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
          sx={{
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            borderRadius: '30px',
            px: 3,
            py: 1,
            fontWeight: 700,
            fontSize: '0.82rem',
            textTransform: 'none',
            boxShadow: '0 0 18px rgba(239, 68, 68, 0.4)',
            whiteSpace: 'nowrap',
          }}
        >
          Watch
        </Button>
      </Box>

      {/* ── YouTube-Style Category Filter Chips ───────────────────────────── */}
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
      <Box
        sx={{
          width: '100%',
          maxWidth: 1350,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 400px' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* ── Left Column: Video Player, Channel Info, Description, Comments ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* YouTube 16:9 Video Player Container */}
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              borderRadius: '20px',
              overflow: 'hidden',
              background: '#000',
              aspectRatio: '16/9',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 25px rgba(99, 102, 241, 0.2)',
              position: 'relative',
              border: '1px solid rgba(255, 255, 255, 0.1)',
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
            )}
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
                sx={{
                  width: 44,
                  height: 44,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                {activeVideo.channelTitle?.[0]}
              </Avatar>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant="body1" fontWeight={700} sx={{ color: '#ffffff' }}>
                    {activeVideo.channelTitle}
                  </Typography>
                  <Tooltip title="Verified Channel">
                    <span>
                      <CheckmarkBadge01Icon size={16} color="#818cf8" />
                    </span>
                  </Tooltip>
                </Box>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {activeVideo.subscribers || '1.2M subscribers'}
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
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  textTransform: 'none',
                  background: isSubscribed
                    ? 'rgba(255, 255, 255, 0.12)'
                    : '#ffffff',
                  color: isSubscribed ? 'rgba(255, 255, 255, 0.85)' : '#000000',
                  boxShadow: isSubscribed ? 'none' : '0 0 16px rgba(255, 255, 255, 0.25)',
                  '&:hover': {
                    background: isSubscribed
                      ? 'rgba(255, 255, 255, 0.2)'
                      : '#f1f1f1',
                  },
                }}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </Button>
            </Box>

            {/* YouTube Action Buttons: Like/Dislike, Share, Save */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {/* Like / Dislike pill */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '24px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  overflow: 'hidden',
                }}
              >
                <Button
                  onClick={handleToggleLike}
                  startIcon={<FavouriteIcon size={16} color={isLiked ? '#ef4444' : '#ffffff'} />}
                  sx={{
                    color: isLiked ? '#ef4444' : '#ffffff',
                    fontWeight: 700,
                    textTransform: 'none',
                    fontSize: '0.8rem',
                    px: 1.8,
                    borderRadius: 0,
                  }}
                >
                  {likeCount >= 1000 ? `${(likeCount / 1000).toFixed(1)}K` : likeCount}
                </Button>
                <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255, 255, 255, 0.15)' }} />
                <Button
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    minWidth: 42,
                    px: 1.2,
                    borderRadius: 0,
                  }}
                >
                  👎
                </Button>
              </Box>

              {/* Share button */}
              <Button
                onClick={handleShare}
                startIcon={<Share01Icon size={16} />}
                sx={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  borderRadius: '24px',
                  px: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '0.8rem',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { background: 'rgba(255, 255, 255, 0.15)' },
                }}
              >
                Share
              </Button>

              {/* Save button */}
              <Button
                onClick={() => toast.success('Saved to your XR Library! 💾')}
                startIcon={<BookmarkIcon size={16} />}
                sx={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  borderRadius: '24px',
                  px: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '0.8rem',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { background: 'rgba(255, 255, 255, 0.15)' },
                }}
              >
                Save
              </Button>
            </Box>
          </Box>

          {/* YouTube Description Box */}
          <Paper
            elevation={0}
            onClick={() => setShowFullDesc(!showFullDesc)}
            sx={{
              p: 2,
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              transition: 'background 0.2s',
              '&:hover': { background: 'rgba(255, 255, 255, 0.08)' },
            }}
          >
            <Typography variant="body2" fontWeight={700} sx={{ color: '#ffffff', mb: 0.8 }}>
              {activeVideo.views} • {activeVideo.publishedAt} •{' '}
              {activeVideo.tags?.map((t) => `#${t} `)}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                display: showFullDesc ? 'block' : '-webkit-box',
                WebkitLineClamp: showFullDesc ? 'unset' : 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {activeVideo.description}
            </Typography>

            <Typography variant="caption" fontWeight={700} sx={{ color: '#a5b4fc', mt: 1, display: 'block' }}>
              {showFullDesc ? 'Show less' : '...more'}
            </Typography>
          </Paper>

          {/* YouTube Comments Section */}
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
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
              <Avatar
                src={user?.avatarThumb || user?.avatar}
                sx={{ width: 40, height: 40, bgcolor: '#4f46e5' }}
              >
                {user?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <TextField
                  variant="standard"
                  placeholder="Add a public comment..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  fullWidth
                  sx={{
                    '& input': { color: '#fff', fontSize: '0.9rem', py: 0.8 },
                    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                />
                {newCommentText && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 0.5 }}>
                    <Button
                      size="small"
                      onClick={() => setNewCommentText('')}
                      sx={{ color: 'rgba(255, 255, 255, 0.6)', textTransform: 'none' }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="small"
                      type="submit"
                      variant="contained"
                      sx={{
                        background: '#3b82f6',
                        color: '#fff',
                        borderRadius: '20px',
                        textTransform: 'none',
                        fontWeight: 700,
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
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                      <Typography variant="body2" fontWeight={700} sx={{ color: '#ffffff' }}>
                        @{c.user}
                      </Typography>
                      {c.rank && <RankIcon rank={c.rank} size={15} />}
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                        {c.time}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.88)', lineHeight: 1.5 }}>
                      {c.text}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
                      <IconButton size="small" sx={{ color: 'rgba(255, 255, 255, 0.5)', p: 0.5 }}>
                        <FavouriteIcon size={14} />
                      </IconButton>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                        {c.likes}
                      </Typography>
                      <Button size="small" sx={{ color: 'rgba(255, 255, 255, 0.5)', textTransform: 'none', fontSize: '0.72rem' }}>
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#ffffff' }}>
            Up Next
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
            {filteredSidebar.map((vid) => {
              const isCurrent = (vid.youtubeId && vid.youtubeId === activeVideo.youtubeId) || vid.id === activeVideo.id;

              return (
                <Paper
                  key={vid.id}
                  elevation={0}
                  onClick={() => setActiveVideo(vid)}
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    p: 1,
                    borderRadius: '16px',
                    background: isCurrent
                      ? 'linear-gradient(145deg, rgba(99, 102, 241, 0.2), rgba(18, 18, 30, 0.9))'
                      : 'rgba(255, 255, 255, 0.03)',
                    border: `1px solid ${isCurrent ? '#818cf8' : 'rgba(255, 255, 255, 0.08)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateX(3px)',
                      borderColor: 'rgba(255, 255, 255, 0.25)',
                    },
                  }}
                >
                  {/* Thumbnail with duration badge */}
                  <Box
                    sx={{
                      width: { xs: 120, sm: 140 },
                      height: 80,
                      borderRadius: '10px',
                      background: `url(${vid.thumbnail}) center/cover no-repeat`,
                      position: 'relative',
                      flexShrink: 0,
                    }}
                  >
                    <Chip
                      label={vid.duration || 'HD'}
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        height: 18,
                        fontSize: '0.62rem',
                        fontWeight: 800,
                        background: 'rgba(0, 0, 0, 0.85)',
                        color: '#ffffff',
                      }}
                    />
                  </Box>

                  {/* Video Details */}
                  <Box sx={{ flex: 1, minWidth: 0, py: 0.3 }}>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        color: '#ffffff',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.3,
                        mb: 0.5,
                      }}
                    >
                      {vid.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block' }}>
                      {vid.channelTitle}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)', display: 'block' }}>
                      {vid.views} • {vid.publishedAt}
                    </Typography>
                  </Box>
                </Paper>
              );
            })}

            {/* Community Uploads in Sidebar */}
            {communityVideos.length > 0 && (
              <>
                <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                <Typography variant="caption" fontWeight={800} sx={{ color: '#818cf8', letterSpacing: 0.5 }}>
                  COMMUNITY CLIPS
                </Typography>
                {communityVideos.map((cv) => (
                  <Paper
                    key={cv._id}
                    elevation={0}
                    onClick={() => {
                      setActiveVideo({
                        id: cv._id,
                        videoUrl: getMediaUrl(cv.videoUrl),
                        title: cv.title || 'Community Video',
                        channelTitle: cv.uploader?.username || 'Community Member',
                        channelAvatar: cv.uploader?.avatar ? getMediaUrl(cv.uploader.avatar) : undefined,
                        subscribers: 'Community Creator',
                        views: `${cv.views || 1} views`,
                        publishedAt: 'Community',
                        duration: 'Clip',
                        thumbnail: cv.thumbnailUrl ? getMediaUrl(cv.thumbnailUrl) : undefined,
                        description: cv.description || 'Uploaded by ' + (cv.uploader?.username || 'Community'),
                        tags: ['Community', 'XR'],
                        likes: cv.likes?.length || 1,
                      });
                    }}
                    sx={{
                      display: 'flex',
                      gap: 1.5,
                      p: 1,
                      borderRadius: '16px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateX(3px)' },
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
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block' }}>
                        {cv.uploader?.username || 'Member'}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}