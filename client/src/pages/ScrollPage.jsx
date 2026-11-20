import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box, Typography, IconButton, CircularProgress, Switch, FormControlLabel,
  Chip, Avatar, TextField, Button,
} from '@mui/material';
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
import { OPEN_SHORT_VIDEOS } from '../services/videoFeedService.js';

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

// ── Liquid Glass Upload Modal ──────────────────────────────────────────────────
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
      toast.success('Video uploaded successfully!');
      onUploaded(res.data.video);
      onClose();
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: 'rgba(5, 5, 12, 0.78)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, sm: 3 },
      }}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 16 }}
        transition={{ type: 'spring', damping: 26, stiffness: 320 }}
      >
        <Box
          sx={{
            background: 'linear-gradient(145deg, rgba(30, 30, 44, 0.88) 0%, rgba(18, 18, 28, 0.94) 100%)',
            backdropFilter: 'blur(30px) saturate(190%)',
            WebkitBackdropFilter: 'blur(30px) saturate(190%)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.5), 0 28px 70px -15px rgba(0, 0, 0, 0.8)',
            borderRadius: '24px',
            p: { xs: 2.5, sm: 3.5 },
            width: { xs: '92vw', sm: 460 },
            maxWidth: '100%',
            color: '#fff',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ letterSpacing: '-0.02em' }}>
                Upload Video
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)' }}>
                Share your short clip with the XR community
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={onClose}
              sx={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.7)',
                '&:hover': { background: 'rgba(255, 255, 255, 0.16)', color: '#fff' },
              }}
            >
              <Ico icon={HugeIcons.Cancel01Icon} size={18} />
            </IconButton>
          </Box>

          <Box
            onClick={() => fileRef.current?.click()}
            sx={{
              border: '2px dashed rgba(99, 102, 241, 0.45)',
              background: 'rgba(99, 102, 241, 0.04)',
              borderRadius: '16px',
              p: { xs: 3, sm: 4 },
              textAlign: 'center',
              cursor: 'pointer',
              mb: 2.5,
              transition: 'all 0.22s ease',
              '&:hover': {
                borderColor: '#6366f1',
                background: 'rgba(99, 102, 241, 0.09)',
                transform: 'scale(1.01)',
              },
            }}
          >
            {file ? (
              <Box>
                <Ico icon={HugeIcons.Video01Icon} size={36} color="#818cf8" />
                <Typography fontWeight={600} sx={{ color: '#fff', mt: 1, wordBreak: 'break-all', fontSize: '0.9rem' }}>
                  {file.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {(file.size / (1024 * 1024)).toFixed(1)} MB
                </Typography>
              </Box>
            ) : (
              <>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(168, 85, 247, 0.2))',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1.5,
                  }}
                >
                  <Ico icon={HugeIcons.Video01Icon} size={28} color="#818cf8" />
                </Box>
                <Typography fontWeight={600} sx={{ color: '#fff', fontSize: '0.95rem' }}>
                  Tap or drop video file
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block', mt: 0.5 }}>
                  MP4, WebM, MOV · Up to 200MB
                </Typography>
              </>
            )}
          </Box>
          <input ref={fileRef} type="file" hidden accept="video/*" onChange={(e) => setFile(e.target.files[0])} />

          <TextField
            fullWidth
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            size="small"
            sx={{
              mb: 1.5,
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '14px',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)',
                '& fieldset': { border: 'none' },
                '&:hover': { border: '1px solid rgba(255, 255, 255, 0.22)' },
                '&.Mui-focused': { border: '1px solid #6366f1', boxShadow: '0 0 14px rgba(99,102,241,0.25)' },
              },
            }}
          />
          <TextField
            fullWidth
            placeholder="Description (optional)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            size="small"
            multiline
            rows={2}
            sx={{
              mb: 2.5,
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '14px',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)',
                '& fieldset': { border: 'none' },
                '&:hover': { border: '1px solid rgba(255, 255, 255, 0.22)' },
                '&.Mui-focused': { border: '1px solid #6366f1', boxShadow: '0 0 14px rgba(99,102,241,0.25)' },
              },
            }}
          />

          {uploading && (
            <Box sx={{ mb: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                  Uploading...
                </Typography>
                <Typography variant="caption" sx={{ color: '#818cf8', fontWeight: 700 }}>
                  {progress}%
                </Typography>
              </Box>
              <Box sx={{ height: 6, borderRadius: 3, background: 'rgba(255, 255, 255, 0.08)', overflow: 'hidden' }}>
                <Box
                  sx={{
                    height: '100%',
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                    boxShadow: '0 0 12px rgba(99,102,241,0.6)',
                    transition: 'width 0.25s ease',
                  }}
                />
              </Box>
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              fullWidth
              onClick={onClose}
              disabled={uploading}
              sx={{
                borderRadius: '14px',
                py: 1,
                color: 'rgba(255, 255, 255, 0.75)',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { background: 'rgba(255, 255, 255, 0.12)', color: '#fff' },
              }}
            >
              Cancel
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleUpload}
              disabled={uploading || !file}
              sx={{
                borderRadius: '14px',
                py: 1,
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.35), 0 8px 24px rgba(99,102,241,0.4)',
                textTransform: 'none',
                fontWeight: 700,
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                  boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.45), 0 12px 28px rgba(99,102,241,0.55)',
                },
              }}
            >
              {uploading ? <CircularProgress size={18} color="inherit" /> : 'Publish Video'}
            </Button>
          </Box>
        </Box>
      </motion.div>
    </Box>
  );
}

// ── Liquid Glass Comment Sheet (Mobile Bottom Sheet / Desktop Drawer) ──────────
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
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      style={{
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '100%',
        maxWidth: 390,
        zIndex: 25,
      }}
    >
      <Box
        sx={{
          height: '100%',
          background: 'linear-gradient(180deg, rgba(20, 20, 30, 0.88) 0%, rgba(12, 12, 18, 0.94) 100%)',
          backdropFilter: 'blur(32px) saturate(200%)',
          WebkitBackdropFilter: 'blur(32px) saturate(200%)',
          borderLeft: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.2), -10px 0 40px rgba(0, 0, 0, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          color: '#fff',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Ico icon={HugeIcons.Comment01Icon} size={20} color="#818cf8" />
            <Typography fontWeight={700} sx={{ fontSize: '0.95rem' }}>
              Comments ({comments.length})
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={onClose}
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              background: 'rgba(255, 255, 255, 0.06)',
              '&:hover': { background: 'rgba(255, 255, 255, 0.12)', color: '#fff' },
            }}
          >
            <Ico icon={HugeIcons.Cancel01Icon} size={18} />
          </IconButton>
        </Box>

        {/* Comment List */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            '&::-webkit-scrollbar': { width: '4px' },
            '&::-webkit-scrollbar-thumb': { background: 'rgba(255, 255, 255, 0.15)', borderRadius: '4px' },
          }}
        >
          {comments.length === 0 && (
            <Box sx={{ py: 6, textAlign: 'center', color: 'rgba(255, 255, 255, 0.45)' }}>
              <Ico icon={HugeIcons.Comment01Icon} size={36} color="rgba(255, 255, 255, 0.25)" />
              <Typography variant="body2" sx={{ mt: 1 }}>
                No comments yet. Start the conversation!
              </Typography>
            </Box>
          )}

          {comments.map((c, i) => (
            <Box
              key={c._id || i}
              sx={{
                display: 'flex',
                gap: 1.2,
                p: 1.2,
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Avatar
                src={c.author?.avatar ? getMediaUrl(c.author.avatar) : undefined}
                sx={{
                  width: 32,
                  height: 32,
                  fontSize: 12,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                {c.author?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.3 }}>
                  <Typography variant="caption" fontWeight={700} sx={{ color: '#fff', fontSize: '0.78rem' }}>
                    {c.author?.username}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.65rem' }}>
                    {c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.82)', fontSize: '0.8rem', wordBreak: 'break-word', lineHeight: 1.4 }}>
                  {c.content}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>

        {/* Input box */}
        <Box
          sx={{
            p: 2,
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            gap: 1,
            background: 'rgba(255, 255, 255, 0.02)',
            pb: 'max(16px, env(safe-area-inset-bottom, 16px))',
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Add a comment..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255, 255, 255, 0.06)',
                borderRadius: '16px',
                color: '#fff',
                fontSize: '0.85rem',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                '& fieldset': { border: 'none' },
                '&:hover': { border: '1px solid rgba(255, 255, 255, 0.22)' },
                '&.Mui-focused': { border: '1px solid #6366f1' },
              },
            }}
          />
          <IconButton
            onClick={send}
            disabled={sending || !text.trim()}
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white',
              p: 1.2,
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
              '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' },
              '&.Mui-disabled': { opacity: 0.4, color: 'rgba(255,255,255,0.4)' },
            }}
          >
            {sending ? <CircularProgress size={18} color="inherit" /> : <Ico icon={HugeIcons.SendHorizontal} size={18} color="white" />}
          </IconButton>
        </Box>
      </Box>
    </motion.div>
  );
}

// ── Liquid Glass Video Card ───────────────────────────────────────────────────
function VideoCard({ video, isActive, autoplay, isMuted, onLike, onDelete, onCommented, onMuteToggle, onEnded }) {
  const videoRef = useRef(null);
  const { user } = useAuthStore();
  const [showComments, setShowComments] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const rankInfo = getRankInfo(video?.uploader?.rank || 0);
  const isLiked = video?.likes?.some((id) => id.toString() === user?._id?.toString());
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
    if (el.paused) {
      el.play();
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', background: '#000', flexShrink: 0, overflow: 'hidden' }}>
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
          <motion.div
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 15,
            }}
          >
            <Ico icon={HugeIcons.FavouriteIcon} size={84} color="#f43f5e" variant="solid" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Play/pause center indicator */}
      <AnimatePresence>
        {!playing && isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 10,
            }}
          >
            <Box
              sx={{
                background: 'rgba(15, 15, 22, 0.65)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3), 0 12px 30px rgba(0,0,0,0.6)',
                borderRadius: '50%',
                p: 2.2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ico icon={HugeIcons.PlayIcon} size={42} color="white" />
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom gradient & Author Overlay */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.92) 100%)',
          pt: 8,
          pb: 'max(24px, env(safe-area-inset-bottom, 24px))',
          px: { xs: 2, sm: 3 },
          pr: { xs: 9, sm: 12 },
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1.2,
            mb: 1.2,
            background: 'rgba(20, 20, 30, 0.65)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '24px',
            py: 0.6,
            px: 1.2,
            pointerEvents: 'auto',
          }}
        >
          <Avatar
            src={video?.uploader?.avatar ? getMediaUrl(video.uploader.avatar) : undefined}
            sx={{
              width: 32,
              height: 32,
              border: `2px solid ${rankInfo.color}`,
              boxShadow: `0 0 10px ${rankInfo.color}40`,
            }}
          >
            {video?.uploader?.username?.[0]?.toUpperCase()}
          </Avatar>
          <Typography
            fontWeight={700}
            sx={{
              color: '#fff',
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
            }}
          >
            <RankIcon rank={video?.uploader?.rank} size={16} />
            {video?.uploader?.username}
          </Typography>
        </Box>

        {video?.title && (
          <Typography
            fontWeight={700}
            sx={{
              color: '#fff',
              mb: 0.6,
              fontSize: { xs: '0.92rem', sm: '1.05rem' },
              textShadow: '0 2px 8px rgba(0,0,0,0.8)',
              pointerEvents: 'auto',
            }}
          >
            {video.title}
          </Typography>
        )}
        {video?.description && (
          <Typography
            variant="body2"
            sx={{
              color: 'rgba(255, 255, 255, 0.85)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: '0.82rem',
              lineHeight: 1.45,
              textShadow: '0 1px 4px rgba(0,0,0,0.8)',
              pointerEvents: 'auto',
            }}
          >
            {video.description}
          </Typography>
        )}
      </Box>

      {/* Right Floating Liquid Glass Actions */}
      <Box
        sx={{
          position: 'absolute',
          right: { xs: 10, sm: 18 },
          bottom: { xs: 'max(90px, calc(env(safe-area-inset-bottom, 0px) + 90px))', sm: 120 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2.2,
          alignItems: 'center',
          zIndex: 12,
        }}
      >
        {/* Like */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
          <motion.div whileTap={{ scale: 0.84 }} whileHover={{ scale: 1.08 }}>
            <IconButton
              onClick={() => onLike(video._id)}
              sx={{
                background: isLiked
                  ? 'rgba(244, 63, 94, 0.28)'
                  : 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                border: `1px solid ${isLiked ? 'rgba(244, 63, 94, 0.5)' : 'rgba(255, 255, 255, 0.22)'}`,
                boxShadow: isLiked
                  ? 'inset 0 1px 1px rgba(255,255,255,0.4), 0 0 18px rgba(244,63,94,0.45)'
                  : 'inset 0 1px 1px rgba(255,255,255,0.3), 0 8px 24px rgba(0,0,0,0.5)',
                color: isLiked ? '#f43f5e' : 'white',
                p: { xs: 1.3, sm: 1.5 },
                '&:hover': {
                  background: isLiked ? 'rgba(244, 63, 94, 0.4)' : 'rgba(255, 255, 255, 0.2)',
                },
              }}
            >
              <motion.div
                key={isLiked ? 'liked' : 'unliked'}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 15 }}
              >
                <Ico
                  icon={HugeIcons.FavouriteIcon}
                  size={24}
                  color={isLiked ? '#f43f5e' : 'white'}
                  variant={isLiked ? 'solid' : 'stroke'}
                />
              </motion.div>
            </IconButton>
          </motion.div>
          <Typography variant="caption" sx={{ color: 'white', fontWeight: 700, fontSize: '0.72rem', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
            {video?.likesCount || 0}
          </Typography>
        </Box>

        {/* Comment */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
          <motion.div whileTap={{ scale: 0.84 }} whileHover={{ scale: 1.08 }}>
            <IconButton
              onClick={() => setShowComments(true)}
              sx={{
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3), 0 8px 24px rgba(0,0,0,0.5)',
                color: 'white',
                p: { xs: 1.3, sm: 1.5 },
                '&:hover': { background: 'rgba(255, 255, 255, 0.22)' },
              }}
            >
              <Ico icon={HugeIcons.Comment01Icon} size={24} color="white" />
            </IconButton>
          </motion.div>
          <Typography variant="caption" sx={{ color: 'white', fontWeight: 700, fontSize: '0.72rem', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
            {video?.commentsCount || 0}
          </Typography>
        </Box>

        {/* Mute */}
        <motion.div whileTap={{ scale: 0.84 }} whileHover={{ scale: 1.08 }}>
          <IconButton
            onClick={onMuteToggle}
            sx={{
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3), 0 8px 24px rgba(0,0,0,0.5)',
              color: 'white',
              p: { xs: 1.3, sm: 1.5 },
              '&:hover': { background: 'rgba(255, 255, 255, 0.22)' },
            }}
          >
            <Ico icon={isMuted ? HugeIcons.VolumeOffIcon : HugeIcons.VolumeHighIcon} size={24} color="white" />
          </IconButton>
        </motion.div>

        {/* Delete */}
        {canDelete && (
          <motion.div whileTap={{ scale: 0.84 }} whileHover={{ scale: 1.08 }}>
            <IconButton
              onClick={() => onDelete(video._id)}
              sx={{
                background: 'rgba(244, 63, 94, 0.22)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(244, 63, 94, 0.35)',
                color: '#f87171',
                p: { xs: 1.2, sm: 1.4 },
                '&:hover': { background: 'rgba(244, 63, 94, 0.35)' },
              }}
            >
              <Ico icon={HugeIcons.Delete02Icon} size={20} color="#f87171" />
            </IconButton>
          </motion.div>
        )}
      </Box>

      {/* Sleek Progress Bar */}
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3.5, background: 'rgba(255,255,255,0.15)' }}>
        <Box
          sx={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #6366f1, #a855f7)',
            boxShadow: '0 0 10px rgba(99,102,241,0.8)',
            transition: 'width 0.1s linear',
          }}
        />
      </Box>

      {/* Comments Panel */}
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
      let data = res.data.videos || [];
      // If community uploads are few on initial load, merge with open TikTok-style short videos
      if (p === 1 && data.length < 3) {
        data = [...data, ...OPEN_SHORT_VIDEOS];
      }
      if (p === 1) setVideos(data);
      else appendVideos(data);
      setHasMore(res.data.hasMore || false);
      setPage(p);
    } catch {
      if (p === 1) setVideos(OPEN_SHORT_VIDEOS);
    } finally {
      setLoading(false);
    }
  }, [setVideos, appendVideos, setLoading, setHasMore, setPage]);

  // Load on filter change (or initial mount)
  useEffect(() => {
    loadVideos(filter, 1);
    loadedFilter.current = filter;
  }, [filter, loadVideos]);

  // IntersectionObserver for active video
  useEffect(() => {
    const cards = cardRefs.current;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
            const idx = cards.indexOf(entry.target);
            if (idx !== -1) setActiveIndex(idx);
          }
        });
      },
      { threshold: 0.7 }
    );

    cards.forEach((el) => {
      if (el) obs.observe(el);
    });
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
  }, [autoplay, activeIndex, videos.length, hasMore, loading, filter, page, loadVideos]);

  const handleLike = async (id) => {
    try {
      const res = await videoApi.toggleLike(id);
      updateVideoLikes(id, res.data.likes, res.data.likesCount);
    } catch {
      toast.error('Failed to like');
    }
  };

  const handleDelete = async (id) => {
    try {
      await videoApi.deleteVideo(id);
      removeVideo(id);
      toast.success('Deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleUploaded = (video) => {
    setVideos([video, ...videos]);
    setActiveIndex(0);
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#000', position: 'relative' }}>
      {/* ── Top Floating Liquid Glass Controls ── */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          background: 'linear-gradient(180deg, rgba(10, 10, 16, 0.88) 0%, rgba(10, 10, 16, 0.4) 60%, transparent 100%)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          px: { xs: 1.5, sm: 2.5 },
          pt: { xs: 'calc(10px + env(safe-area-inset-top, 0px))', sm: 2 },
          pb: 2.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.2,
        }}
      >
        {/* Filter chips */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
            pb: 0.5,
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
          }}
        >
          {FILTERS.map((f) => {
            const isSelected = filter === f.key;
            return (
              <Chip
                key={f.key}
                label={f.label}
                size="small"
                onClick={() => setFilter(f.key)}
                sx={{
                  background: isSelected
                    ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.95), rgba(168, 85, 247, 0.95))'
                    : 'rgba(255, 255, 255, 0.1)',
                  color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.75)',
                  fontWeight: isSelected ? 700 : 500,
                  fontSize: '0.78rem',
                  height: 30,
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: `1px solid ${isSelected ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.12)'}`,
                  boxShadow: isSelected
                    ? 'inset 0 1px 1px rgba(255,255,255,0.4), 0 0 16px rgba(99,102,241,0.4)'
                    : 'none',
                  '&:hover': {
                    background: isSelected
                      ? 'linear-gradient(135deg, #6366f1, #a855f7)'
                      : 'rgba(255, 255, 255, 0.18)',
                    color: '#fff',
                  },
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.2s ease',
                }}
              />
            );
          })}
        </Box>

        {/* Autoplay toggle + Upload */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              px: 1.5,
              py: 0.4,
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={autoplay}
                  onChange={toggleAutoplay}
                  size="small"
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#6366f1',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#6366f1',
                    },
                  }}
                />
              }
              label={
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 600, fontSize: '0.75rem' }}>
                  Autoplay
                </Typography>
              }
              sx={{ m: 0 }}
            />
          </Box>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => setShowUpload(true)}
              startIcon={<Ico icon={HugeIcons.Upload01Icon} size={18} color="white" />}
              sx={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: 'white',
                px: 2,
                py: 0.7,
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.35), 0 6px 18px rgba(99,102,241,0.4)',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.8rem',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                  boxShadow: '0 8px 24px rgba(99,102,241,0.55)',
                },
              }}
            >
              Upload
            </Button>
          </motion.div>
        </Box>
      </Box>

      {/* ── Video Feed ── */}
      <Box
        ref={containerRef}
        sx={{
          flex: 1,
          overflowY: 'scroll',
          scrollSnapType: 'y mandatory',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
        }}
      >
        {videos.map((video, idx) => (
          <Box
            key={video._id}
            ref={(el) => { cardRefs.current[idx] = el; }}
            sx={{
              height: '100%',
              scrollSnapAlign: 'start',
              scrollSnapStop: 'always',
              position: 'relative',
              flexShrink: 0,
            }}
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
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2.5,
              px: 3,
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 90,
                height: 90,
                borderRadius: '30px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15))',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ico icon={HugeIcons.Video01Icon} size={46} color="rgba(255,255,255,0.4)" />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#fff', mb: 0.5 }}>
                No videos available yet
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', maxWidth: 320 }}>
                Be the trendsetter! Upload the very first video clip to the XR feed.
              </Typography>
            </Box>
            <Button
              variant="contained"
              onClick={() => setShowUpload(true)}
              sx={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                borderRadius: '16px',
                px: 3,
                py: 1,
                textTransform: 'none',
                fontWeight: 700,
                boxShadow: '0 8px 25px rgba(99,102,241,0.4)',
              }}
            >
              Upload Video
            </Button>
          </Box>
        )}

        {/* Loading spinner */}
        {loading && (
          <Box sx={{ height: videos.length === 0 ? '100%' : '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress size={30} sx={{ color: '#818cf8' }} />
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
