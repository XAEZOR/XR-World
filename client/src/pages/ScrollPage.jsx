import { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Typography, IconButton, CircularProgress, Switch, FormControlLabel, Chip, Avatar, TextField, Button } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { videoApi } from '../api/client';
import { useVideoStore } from '../store/videoStore';
import { useAuthStore } from '../store/authStore';
import { getRankInfo } from '../constants/ranks';
import RankIcon from '../components/RankIcon';
import toast from 'react-hot-toast';
import { getMediaUrl } from '../utils/media.js';


const Ico = ({ icon, size = 24, color, variant = 'stroke' }) => (
  <HugeiconsIcon icon={icon} width={size} height={size} color={color} variant={variant} />
);

const FILTERS = [
  { key: 'latest', label: 'Latest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'mostLiked', label: 'Most Liked' },
  { key: 'mostCommented', label: 'Most Commented' },
  { key: 'random', label: 'Random' },
];

// ── Upload Modal ──────────────────────────────────────────────────────────────
function UploadModal({ onClose, onUploaded }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const handleUpload = async () => {
    if (!file) return toast.error('Select a video file first');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('video', file);
      fd.append('title', title);
      fd.append('description', desc);
      const res = await videoApi.upload(fd, (e) => setProgress(Math.round((e.loaded / e.total) * 100)));
      toast.success('Video uploaded!');
      onUploaded(res.data.video);
      onClose();
    } catch (err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box sx={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <Box sx={{ background: 'var(--bg-800)', border: '1px solid var(--border)', borderRadius: 3, p: 3, width: 420, maxWidth: '95vw' }}>
          <Typography variant="h6" fontWeight={700} mb={2}>Upload Video</Typography>
          <Box
            onClick={() => fileRef.current?.click()}
            sx={{ border: '2px dashed var(--border)', borderRadius: 2, p: 4, textAlign: 'center', cursor: 'pointer', mb: 2, '&:hover': { borderColor: 'var(--brand)' }, transition: '0.2s' }}
          >
            {file ? (
              <Typography color="var(--text-primary)" fontWeight={600}>{file.name}</Typography>
            ) : (
              <>
                <Ico icon={HugeIcons.Video01Icon} size={40} color="var(--text-secondary)" />
                <Typography color="var(--text-secondary)" mt={1}>Click to select MP4 / WebM / MOV</Typography>
                <Typography variant="caption" color="var(--text-secondary)">Max 200MB</Typography>
              </>
            )}
          </Box>
          <input ref={fileRef} type="file" hidden accept="video/*" onChange={(e) => setFile(e.target.files[0])} />
          <TextField fullWidth label="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} size="small" sx={{ mb: 1.5 }} />
          <TextField fullWidth label="Description (optional)" value={desc} onChange={(e) => setDesc(e.target.value)} size="small" multiline rows={2} sx={{ mb: 2 }} />
          {uploading && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ height: 4, borderRadius: 2, background: 'var(--bg-600)', overflow: 'hidden' }}>
                <Box sx={{ height: '100%', width: `${progress}%`, background: 'var(--brand)', transition: 'width 0.3s' }} />
              </Box>
              <Typography variant="caption" color="var(--text-secondary)">{progress}%</Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button fullWidth variant="outlined" onClick={onClose} disabled={uploading} sx={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>Cancel</Button>
            <Button fullWidth variant="contained" onClick={handleUpload} disabled={uploading || !file} sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
              {uploading ? <CircularProgress size={18} color="inherit" /> : 'Upload'}
            </Button>
          </Box>
        </Box>
      </motion.div>
    </Box>
  );
}

// ── Comment Panel ─────────────────────────────────────────────────────────────
function CommentPanel({ video, onClose, onCommented }) {
  const [text, setText] = useState('');
  const [comments, setComments] = useState(video?.comments || []);
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      const res = await videoApi.addComment(video._id, text);
      setComments(res.data.comments || []);
      onCommented(video._id, res.data.comments, res.data.commentsCount);
      setText('');
    } catch { toast.error('Failed to post comment'); }
    finally { setSending(false); }
  };

  return (
    <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25 }}
      style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 340, zIndex: 10 }}>
      <Box sx={{ height: '100%', background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(20px)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography fontWeight={700}>Comments ({video?.commentsCount || 0})</Typography>
          <IconButton size="small" onClick={onClose}><Ico icon={HugeIcons.Cancel01Icon} size={18} color="var(--text-secondary)" /></IconButton>
        </Box>
        <Box sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {comments.length === 0 && <Typography color="var(--text-secondary)" textAlign="center" mt={4}>No comments yet</Typography>}
          {comments.map((c, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1.5 }}>
              <Avatar src={c.author?.avatar ? getMediaUrl(c.author.avatar) : undefined} sx={{ width: 30, height: 30, fontSize: 12 }}>
                {c.author?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="caption" fontWeight={700} color="var(--text-primary)">{c.author?.username}</Typography>
                <Typography variant="body2" color="var(--text-secondary)">{c.content}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
        <Box sx={{ p: 2, borderTop: '1px solid var(--border)', display: 'flex', gap: 1 }}>
          <TextField fullWidth size="small" placeholder="Add a comment..." value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            sx={{ '.MuiOutlinedInput-root': { background: 'var(--bg-700)', color: 'var(--text-primary)' } }} />
          <IconButton onClick={send} disabled={sending} sx={{ background: 'var(--brand)', color: 'white', '&:hover': { background: 'var(--brand)', opacity: 0.9 } }}>
            <Ico icon={HugeIcons.SendHorizontal} size={18} color="white" />
          </IconButton>
        </Box>
      </Box>
    </motion.div>
  );
}

// ── Video Card ────────────────────────────────────────────────────────────────
function VideoCard({ video, isActive, autoplay, isMuted, onLike, onDelete, onCommented, onMuteToggle, onEnded }) {
  const videoRef = useRef(null);
  const { user } = useAuthStore();
  const [showComments, setShowComments] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const rankInfo = getRankInfo(video?.uploader?.rank || 0);
  const isLiked = video?.likes?.some(id => id.toString() === user?._id?.toString());
  const canDelete = video?.uploader?._id === user?._id || user?.rank >= 8;

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isActive) {
      el.muted = isMuted;
      el.play().catch(() => {});
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [isActive, isMuted]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = isMuted;
  }, [isMuted]);

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || !el.duration) return;
    setProgress((el.currentTime / el.duration) * 100);
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      onLike(video._id);
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 900);
    }
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) { el.play(); setPlaying(true); }
    else { el.pause(); setPlaying(false); }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', background: '#000', flexShrink: 0 }}>
      {/* Video element */}
      <video
        ref={videoRef}
        src={video?.url}
        loop={!autoplay}
        muted={isMuted}
        playsInline
        preload="metadata"
        onTimeUpdate={handleTimeUpdate}
        onEnded={onEnded}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        onClick={togglePlay}
        onDoubleClick={handleDoubleTap}
      />

      {/* Double-tap heart */}
      <AnimatePresence>
        {showHeart && (
          <motion.div initial={{ scale: 0, opacity: 1 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 0.8 }}
            style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 5 }}>
            <Ico icon={HugeIcons.FavouriteIcon} size={80} color="#f43f5e" variant="solid" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Play/pause center indicator */}
      <AnimatePresence>
        {!playing && isActive && (
          <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
            style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
            <Box sx={{ background: 'rgba(0,0,0,0.6)', borderRadius: '50%', p: 2 }}>
              <Ico icon={HugeIcons.PlayIcon} size={40} color="white" />
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom gradient overlay */}
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.85))', p: 2, pr: 10 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <Avatar src={video?.uploader?.avatar ? getMediaUrl(video.uploader.avatar) : undefined}
            sx={{ width: 36, height: 36, border: `2px solid ${rankInfo.color}` }}>
            {video?.uploader?.username?.[0]?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography fontWeight={700} sx={{ color: '#fff', lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <RankIcon rank={video?.uploader?.rank} size={18} /> {video?.uploader?.username}
            </Typography>
            <Typography variant="caption" sx={{ color: rankInfo.color, fontWeight: 600 }}></Typography>
          </Box>
        </Box>
        {video?.title && <Typography fontWeight={600} sx={{ color: '#fff', mb: 0.5 }}>{video.title}</Typography>}
        {video?.description && (
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {video.description}
          </Typography>
        )}
      </Box>

      {/* Right sidebar actions */}
      <Box sx={{ position: 'absolute', right: 12, bottom: 120, display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center' }}>
        {/* Like */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
          <motion.div whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.1 }}>
            <IconButton onClick={() => onLike(video._id)}
              sx={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', color: isLiked ? '#f43f5e' : 'white', p: 1.5, '&:hover': { background: 'rgba(0,0,0,0.7)' } }}>
              <motion.div key={isLiked ? 'liked' : 'unliked'} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 12 }}>
                <Ico icon={HugeIcons.FavouriteIcon} size={26} color={isLiked ? '#f43f5e' : 'white'} variant={isLiked ? 'solid' : 'stroke'} />
              </motion.div>
            </IconButton>
          </motion.div>
          <Typography variant="caption" sx={{ color: 'white', fontWeight: 700 }}>{video?.likesCount || 0}</Typography>
        </Box>

        {/* Comment */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
          <IconButton onClick={() => setShowComments(true)}
            sx={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', color: 'white', p: 1.5, '&:hover': { background: 'rgba(0,0,0,0.7)' } }}>
            <Ico icon={HugeIcons.Comment01Icon} size={26} color="white" />
          </IconButton>
          <Typography variant="caption" sx={{ color: 'white', fontWeight: 700 }}>{video?.commentsCount || 0}</Typography>
        </Box>

        {/* Mute */}
        <motion.div whileTap={{ scale: 0.8 }}>
          <IconButton onClick={onMuteToggle}
            sx={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', color: 'white', p: 1.5, '&:hover': { background: 'rgba(0,0,0,0.7)' } }}>
            <Ico icon={isMuted ? HugeIcons.VolumeOffIcon : HugeIcons.VolumeHighIcon} size={26} color="white" />
          </IconButton>
        </motion.div>

        {/* Delete */}
        {canDelete && (
          <motion.div whileTap={{ scale: 0.8 }}>
            <IconButton onClick={() => onDelete(video._id)}
              sx={{ background: 'rgba(243,63,94,0.3)', backdropFilter: 'blur(8px)', color: '#f43f5e', p: 1.5, '&:hover': { background: 'rgba(243,63,94,0.5)' } }}>
              <Ico icon={HugeIcons.Delete02Icon} size={22} color="#f43f5e" />
            </IconButton>
          </motion.div>
        )}
      </Box>

      {/* Progress bar */}
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.2)' }}>
        <Box sx={{ height: '100%', width: `${progress}%`, background: 'var(--brand)', transition: 'width 0.1s linear' }} />
      </Box>

      {/* Comments panel */}
      <AnimatePresence>
        {showComments && (
          <CommentPanel video={video} onClose={() => setShowComments(false)} onCommented={onCommented} />
        )}
      </AnimatePresence>
    </Box>
  );
}

// ── Main ScrollPage ───────────────────────────────────────────────────────────
export default function ScrollPage() {
  const { user } = useAuthStore();
  const {
    videos, activeIndex, isMuted, autoplay, filter, loading, hasMore, page,
    setVideos, appendVideos, setActiveIndex, setLoading, setHasMore, setPage,
    toggleMute, toggleAutoplay, setFilter,
    updateVideoLikes, updateVideoComments, removeVideo,
  } = useVideoStore();

  const [showUpload, setShowUpload] = useState(false);
  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const loadedFilter = useRef(null);

  const loadVideos = useCallback(async (f, p) => {
    setLoading(true);
    try {
      const res = await videoApi.getVideos(f, p, 8);
      const data = res.data.videos || [];
      if (p === 1) setVideos(data);
      else appendVideos(data);
      setHasMore(res.data.hasMore);
      setPage(p);
    } catch { toast.error('Failed to load videos'); }
    finally { setLoading(false); }
  }, [setVideos, appendVideos, setLoading, setHasMore, setPage]);

  // Load on filter change (or initial mount)
  useEffect(() => {
    loadVideos(filter, 1);
    loadedFilter.current = filter;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // IntersectionObserver for active video
  useEffect(() => {
    const cards = cardRefs.current;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
          const idx = cards.indexOf(entry.target);
          if (idx !== -1) setActiveIndex(idx);
        }
      });
    }, { threshold: 0.7 });

    cards.forEach((el) => { if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [videos, setActiveIndex]);

  // Auto-advance when video ends
  const handleVideoEnd = useCallback(() => {
    if (!autoplay) return;
    const next = activeIndex + 1;
    if (next < videos.length) {
      cardRefs.current[next]?.scrollIntoView({ behavior: 'smooth' });
    }
    // Load more if near end
    if (next >= videos.length - 2 && hasMore && !loading) {
      loadVideos(filter, page + 1);
    }
  }, [autoplay, activeIndex, videos.length, hasMore, loading, filter, page]);

  const handleLike = async (id) => {
    try {
      const res = await videoApi.toggleLike(id);
      updateVideoLikes(id, res.data.likes, res.data.likesCount);
    } catch { toast.error('Failed to like'); }
  };

  const handleDelete = async (id) => {
    try {
      await videoApi.deleteVideo(id);
      removeVideo(id);
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleUploaded = (video) => {
    setVideos([video, ...videos]);
    setActiveIndex(0);
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#000', position: 'relative' }}>
      {/* ── Top Controls ── */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
        background: 'linear-gradient(rgba(0,0,0,0.8), transparent)',
        px: 2, pt: 1.5, pb: 3,
        display: 'flex', flexDirection: 'column', gap: 1,
      }}>
        {/* Filter chips */}
        <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, '&::-webkit-scrollbar': { display: 'none' } }}>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={f.label} size="small" onClick={() => setFilter(f.key)}
              sx={{
                background: filter === f.key ? 'var(--brand)' : 'rgba(255,255,255,0.15)',
                color: 'white', fontWeight: filter === f.key ? 700 : 400,
                backdropFilter: 'blur(8px)', border: 'none',
                '&:hover': { background: filter === f.key ? 'var(--brand)' : 'rgba(255,255,255,0.25)' },
                cursor: 'pointer', flexShrink: 0,
              }} />
          ))}
        </Box>

        {/* Autoplay toggle + Upload */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <FormControlLabel
            control={<Switch checked={autoplay} onChange={toggleAutoplay} size="small" color="primary" />}
            label={<Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>Autoplay</Typography>}
            sx={{ m: 0 }}
          />
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <IconButton onClick={() => setShowUpload(true)}
              sx={{ background: 'var(--brand)', color: 'white', p: 1, '&:hover': { background: 'var(--brand)', opacity: 0.9 } }}>
              <Ico icon={HugeIcons.Upload01Icon} size={20} color="white" />
            </IconButton>
          </motion.div>
        </Box>
      </Box>

      {/* ── Video Feed ── */}
      <Box
        ref={containerRef}
        sx={{
          flex: 1, overflowY: 'scroll', scrollSnapType: 'y mandatory',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
        }}
      >
        {videos.map((video, idx) => (
          <Box
            key={video._id}
            ref={(el) => { cardRefs.current[idx] = el; }}
            sx={{ height: '100%', scrollSnapAlign: 'start', scrollSnapStop: 'always', position: 'relative', flexShrink: 0 }}
          >
            <VideoCard
              video={video}
              isActive={idx === activeIndex}
              autoplay={autoplay}
              isMuted={isMuted}
              onLike={handleLike}
              onDelete={handleDelete}
              onCommented={(id, comments, count) => updateVideoComments(id, comments, count)}
              onMuteToggle={toggleMute}
              onEnded={handleVideoEnd}
            />
          </Box>
        ))}

        {/* Empty state */}
        {!loading && videos.length === 0 && (
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <Ico icon={HugeIcons.Video01Icon} size={60} color="rgba(255,255,255,0.2)" />
            <Typography sx={{ color: 'rgba(255,255,255,0.5)' }}>No videos yet</Typography>
            <Button variant="contained" onClick={() => setShowUpload(true)}
              sx={{ background: 'var(--brand)', textTransform: 'none' }}>
              Upload the first video
            </Button>
          </Box>
        )}

        {/* Loading spinner */}
        {loading && (
          <Box sx={{ height: videos.length === 0 ? '100%' : '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress size={28} sx={{ color: 'white' }} />
          </Box>
        )}
      </Box>

      {/* Upload modal */}
      <AnimatePresence>
        {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUploaded={handleUploaded} />}
      </AnimatePresence>
    </Box>
  );
}
