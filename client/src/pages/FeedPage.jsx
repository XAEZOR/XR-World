import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, TextField, Avatar, IconButton, Divider, CircularProgress } from '@mui/material';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';

const IconWrapper = ({ icon, size = 20, color, variant = 'stroke' }) => {
  return <HugeiconsIcon icon={icon} width={size} height={size} color={color} variant={variant} />;
};

const ImageIcon = (p) => <IconWrapper icon={HugeIcons.Image01Icon} {...p} />;
const FavouriteIcon = (p) => <IconWrapper icon={HugeIcons.FavouriteIcon} {...p} />;
const CommentIcon = (p) => <IconWrapper icon={HugeIcons.Comment01Icon} {...p} />;
const DeleteIcon = (p) => <IconWrapper icon={HugeIcons.Delete02Icon} {...p} />;
const ArrowLeftIcon = (p) => <IconWrapper icon={HugeIcons.ArrowLeft01Icon} {...p} />;
import { motion } from 'framer-motion';
import { newsApi } from '../api/client';
import { useAuthStore } from '../store/authStore';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import toast from 'react-hot-toast';
import RankIcon from '../components/RankIcon';
import { getRankInfo } from '../constants/ranks';
import { getMediaUrl } from '../utils/media.js';

dayjs.extend(relativeTime);

export default function FeedPage({ onBack }) {
  const { user } = useAuthStore();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // Composer state
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadPosts(1);
  }, []);

  const loadPosts = async (p) => {
    setLoading(true);
    try {
      const res = await newsApi.getFeed(p);
      if (p === 1) setPosts(res.data.posts);
      else setPosts((prev) => [...prev, ...res.data.posts]);
      setHasMore(res.data.hasMore);
      setPage(p);
    } catch (err) {
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!content && !file) return;
    try {
      const fd = new FormData();
      if (content) fd.append('content', content);
      if (file) fd.append('image', file);
      
      const res = await newsApi.createPost(fd);
      setPosts([res.data.post, ...posts]);
      setContent('');
      setFile(null);
      toast.success('Posted to wall!');
    } catch (err) {
      toast.error('Failed to post');
    }
  };

  const handleDelete = async (id) => {
    try {
      await newsApi.deletePost(id);
      setPosts(posts.filter((p) => p._id !== id));
      toast.success('Post deleted');
    } catch (err) {
      toast.error('Failed to delete post');
    }
  };

  const handleLike = async (id) => {
    try {
      const res = await newsApi.toggleLike(id);
      setPosts(posts.map((p) => p._id === id ? { ...p, likes: res.data.likes } : p));
    } catch (err) {}
  };

  const handleReply = async (id, replyContent) => {
    try {
      const res = await newsApi.addReply(id, replyContent);
      setPosts(posts.map((p) => p._id === id ? { ...p, replies: res.data.replies } : p));
    } catch (err) {
      toast.error('Failed to reply');
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 680, mx: 'auto', py: { xs: 2, sm: 4 }, px: { xs: 1.5, sm: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        {onBack && (
          <IconButton onClick={onBack} sx={{ color: 'rgba(255, 255, 255, 0.8)', background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 2.5, '&:hover': { background: 'rgba(255, 255, 255, 0.15)' } }}>
            <ArrowLeftIcon size={18} />
          </IconButton>
        )}
        <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.02em', color: '#ffffff' }}>Friends Wall</Typography>
      </Box>

      {/* Post Composer */}
      <Box sx={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.09) 0%, rgba(15, 23, 42, 0.65) 50%, rgba(99, 102, 241, 0.08) 100%)',
        backdropFilter: 'blur(24px) saturate(190%)',
        WebkitBackdropFilter: 'blur(24px) saturate(190%)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: 3.5,
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
        p: { xs: 2, sm: 2.5 },
        mb: 3.5,
        transition: 'all 0.25s ease'
      }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <Avatar src={user?.avatar ? getMediaUrl(user.avatar) : undefined} sx={{ width: 42, height: 42, border: '1.5px solid rgba(255, 255, 255, 0.2)' }}>
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
          <TextField 
            fullWidth multiline minRows={2} placeholder={`What's on your mind, ${user?.username}?`}
            value={content} onChange={(e) => setContent(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                background: 'rgba(255, 255, 255, 0.06)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                fontSize: '0.92rem',
                '& fieldset': { border: 'none' },
                '&.Mui-focused': { border: '1px solid #818cf8', boxShadow: '0 0 12px rgba(99, 102, 241, 0.35)' }
              },
              '& .MuiInputBase-input::placeholder': { color: 'rgba(255, 255, 255, 0.5)', opacity: 1 }
            }}
          />
        </Box>
        {file && (
          <Box sx={{ ml: { xs: 0, sm: 7 }, mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
             <Typography variant="caption" sx={{ background: 'rgba(99, 102, 241, 0.2)', border: '1px solid rgba(99, 102, 241, 0.35)', px: 1.5, py: 0.6, borderRadius: 2, color: '#a5b4fc', fontWeight: 600 }}>
               Attached: {file.name}
             </Typography>
          </Box>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, ml: { xs: 0, sm: 7 } }}>
          <Button 
            startIcon={<ImageIcon size={18} color="#4ade80" />} 
            onClick={() => fileInputRef.current?.click()}
            sx={{
              color: 'rgba(255, 255, 255, 0.75)', textTransform: 'none', fontWeight: 600,
              borderRadius: 2, px: 1.5,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              '&:hover': { background: 'rgba(255, 255, 255, 0.12)', color: '#ffffff' }
            }}
          >
            Photo/Image
          </Button>
          <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          
          <Button 
            variant="contained" 
            onClick={handleCreate}
            disabled={!content && !file}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
              boxShadow: '0 4px 16px rgba(99, 102, 241, 0.45)',
              px: 3, py: 0.8,
              textTransform: 'none', fontWeight: 600,
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5 0%, #6d28d9 100%)',
                boxShadow: '0 6px 20px rgba(99, 102, 241, 0.6)',
              },
              '&:disabled': { opacity: 0.45, background: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.4)' },
            }}
          >
            Post
          </Button>
        </Box>
      </Box>

      {/* Feed List */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {posts.map((post) => (
          <PostCard 
            key={post._id} post={post} user={user} 
            onLike={() => handleLike(post._id)}
            onDelete={() => handleDelete(post._id)}
            onReply={(txt) => handleReply(post._id, txt)}
          />
        ))}

        {loading && <CircularProgress sx={{ mx: 'auto', display: 'block', mt: 2, color: '#818cf8' }} />}
        
        {hasMore && !loading && (
          <Button
            onClick={() => loadPosts(page + 1)}
            sx={{
              color: 'rgba(255, 255, 255, 0.75)',
              background: 'rgba(255, 255, 255, 0.06)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 2.5,
              py: 1, textTransform: 'none', fontWeight: 600,
              '&:hover': { background: 'rgba(255, 255, 255, 0.12)', color: '#ffffff' }
            }}
          >
            Load older posts
          </Button>
        )}
        {!hasMore && !loading && posts.length > 0 && (
          <Typography textAlign="center" color="text.secondary" mt={2} sx={{ fontSize: '0.85rem' }}>You are all caught up!</Typography>
        )}
      </Box>
    </Box>
  );
}

function PostCard({ post, user, onLike, onDelete, onReply }) {
  const [replyText, setReplyText] = useState('');
  const [showReplies, setShowReplies] = useState(false);
  const isLiked = post.likes?.some(id => id.toString() === user?._id.toString());
  const canDelete = post.author?._id === user?._id || user?.rank >= 8;

  return (
    <Box sx={{
      background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.07) 0%, rgba(15, 23, 42, 0.6) 45%, rgba(99, 102, 241, 0.05) 100%)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      border: '1px solid rgba(255, 255, 255, 0.13)',
      borderRadius: 3.5,
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.2)',
      overflow: 'hidden',
      color: '#ffffff',
      transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      '&:hover': {
        borderColor: 'rgba(255, 255, 255, 0.22)',
        boxShadow: '0 14px 38px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.28)'
      }
    }}>
      
      {/* Header */}
      <Box sx={{ p: { xs: 1.8, sm: 2.2 }, display: 'flex', alignItems: 'center', gap: 1.8 }}>
        <Avatar src={post.author?.avatar ? getMediaUrl(post.author.avatar) : undefined} sx={{ width: 40, height: 40, border: '1.5px solid rgba(255, 255, 255, 0.2)' }}>
          {post.author?.username?.[0]?.toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#ffffff' }}>
            <RankIcon rank={post.author?.rank} size={18} /> {post.author?.username}
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.72rem' }}>{dayjs(post.createdAt).fromNow()}</Typography>
        </Box>
        {canDelete && (
          <IconButton size="small" onClick={onDelete} sx={{ color: '#f87171', '&:hover': { background: 'rgba(248, 113, 113, 0.15)' } }}>
            <DeleteIcon size={18} color="#f87171" />
          </IconButton>
        )}
      </Box>

      {/* Content */}
      {post.content && (
        <Typography variant="body1" sx={{ px: { xs: 1.8, sm: 2.2 }, pb: 1.5, whiteSpace: 'pre-wrap', lineHeight: 1.5, color: '#f1f5f9' }}>
          {post.content}
        </Typography>
      )}

      {/* Image */}
      {post.hasFile && (post.fileId || post.aiImageUrl) && (
        <Box sx={{ width: '100%', maxHeight: 520, background: '#09090b', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
          <img src={post.aiImageUrl ? post.aiImageUrl : getMediaUrl(post.fileId.url || post.fileId.fileName)} alt="post content" style={{ maxWidth: '100%', maxHeight: 520, objectFit: 'contain', display: 'block' }} />
        </Box>
      )}

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', mt: post.hasFile ? 0 : 1 }} />

      {/* Action Bar */}
      <Box sx={{ display: 'flex', px: { xs: 1.5, sm: 2.2 }, py: 1, gap: 2 }}>
        <Button 
          startIcon={
            <motion.div
              key={isLiked ? 'liked' : 'unliked'}
              initial={{ scale: 0.7, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            >
              {isLiked ? <FavouriteIcon size={20} variant="solid" color="#f43f5e" /> : <FavouriteIcon size={20} color="rgba(255, 255, 255, 0.6)" />}
            </motion.div>
          }
          onClick={onLike}
          sx={{ 
            color: isLiked ? '#f43f5e' : 'rgba(255, 255, 255, 0.7)', 
            textTransform: 'none',
            fontWeight: isLiked ? 700 : 500,
            borderRadius: 2,
            px: 1.5,
            '&:hover': { background: 'rgba(255, 255, 255, 0.08)' }
          }}
        >
          {post.likes?.length || 0} Likes
        </Button>
        <Button 
          startIcon={<CommentIcon size={18} color="rgba(255, 255, 255, 0.6)" />}
          onClick={() => setShowReplies(!showReplies)}
          sx={{
            color: 'rgba(255, 255, 255, 0.7)', textTransform: 'none', fontWeight: 500,
            borderRadius: 2, px: 1.5,
            '&:hover': { background: 'rgba(255, 255, 255, 0.08)' }
          }}
        >
          {post.replies?.length || 0} Comments
        </Button>
      </Box>

      {/* Replies */}
      {showReplies && (
        <Box sx={{ background: 'rgba(0, 0, 0, 0.35)', backdropFilter: 'blur(12px)', p: { xs: 1.5, sm: 2.2 }, borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          {post.replies.map((reply, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 1.8 }}>
              <Avatar src={reply.author?.avatar ? getMediaUrl(reply.author.avatar) : undefined} sx={{ width: 30, height: 30, fontSize: 13, border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                {reply.author?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ background: 'rgba(255, 255, 255, 0.07)', backdropFilter: 'blur(8px)', px: 2, py: 1, borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <Typography variant="caption" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#818cf8' }}>
                  <RankIcon rank={reply.author?.rank} size={16} /> {reply.author?.username}
                </Typography>
                <Typography variant="body2" sx={{ color: '#ffffff', fontSize: '0.85rem', mt: 0.3 }}>{reply.content}</Typography>
              </Box>
            </Box>
          ))}

          <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
            <TextField 
              fullWidth size="small" placeholder="Write a comment..." 
              value={replyText} onChange={(e) => setReplyText(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2.5,
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  '& fieldset': { border: 'none' },
                  '&.Mui-focused': { border: '1px solid #818cf8' }
                },
                '& .MuiInputBase-input::placeholder': { color: 'rgba(255, 255, 255, 0.45)', opacity: 1 }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && replyText.trim()) {
                  onReply(replyText);
                  setReplyText('');
                }
              }}
            />
            <Button
              disabled={!replyText.trim()}
              onClick={() => { onReply(replyText); setReplyText(''); }}
              sx={{
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
                color: '#fff',
                px: 2.5,
                textTransform: 'none', fontWeight: 600,
                '&:disabled': { opacity: 0.4, background: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.4)' }
              }}
            >
              Post
            </Button>
          </Box>
        </Box>
      )}

    </Box>
  );
}
