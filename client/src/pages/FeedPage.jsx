import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, TextField, Avatar, IconButton, Divider, CircularProgress } from '@mui/material';
import { Image as ImageIcon, Favorite, FavoriteBorder, Comment, ChatBubbleOutline, Delete } from '@mui/icons-material';
import { newsApi } from '../api/client';
import { useAuthStore } from '../store/authStore';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import toast from 'react-hot-toast';

dayjs.extend(relativeTime);

export default function FeedPage() {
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
    <Box sx={{ maxWidth: 680, mx: 'auto', py: 4, px: 2 }}>
      <Typography variant="h5" fontWeight={800} mb={3}>Friends Wall</Typography>

      {/* Post Composer */}
      <Box sx={{ background: '#18181b', p: 2, borderRadius: 2, border: '1px solid #27272a', mb: 4 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Avatar src={user?.avatar ? `/uploads/${user.avatar}` : undefined}>
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
          <TextField 
            fullWidth multiline minRows={2} placeholder={`What's on your mind, ${user?.username}?`}
            value={content} onChange={(e) => setContent(e.target.value)}
            sx={{ '.MuiOutlinedInput-root': { background: '#27272a' } }}
          />
        </Box>
        {file && (
          <Box sx={{ ml: 7, mt: 1 }}>
             <Typography variant="caption" sx={{ background: '#3f3f46', px: 1, py: 0.5, borderRadius: 1 }}>
               Attached: {file.name}
             </Typography>
          </Box>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, ml: 7 }}>
          <Button 
            startIcon={<ImageIcon />} 
            onClick={() => fileInputRef.current?.click()}
            sx={{ color: '#a1a1aa', textTransform: 'none' }}
          >
            Photo/Image
          </Button>
          <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          
          <Button 
            variant="contained" 
            onClick={handleCreate}
            disabled={!content && !file}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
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

        {loading && <CircularProgress sx={{ mx: 'auto', display: 'block', mt: 2 }} />}
        
        {hasMore && !loading && (
          <Button onClick={() => loadPosts(page + 1)} sx={{ color: '#a1a1aa' }}>
            Load older posts
          </Button>
        )}
        {!hasMore && !loading && posts.length > 0 && (
          <Typography textAlign="center" color="text.secondary" mt={2}>You are all caught up!</Typography>
        )}
      </Box>
    </Box>
  );
}

function PostCard({ post, user, onLike, onDelete, onReply }) {
  const [replyText, setReplyText] = useState('');
  const [showReplies, setShowReplies] = useState(false);
  const isLiked = post.likes?.includes(user?._id);
  const canDelete = post.author?._id === user?._id || user?.rank >= 8;

  return (
    <Box sx={{ background: '#18181b', borderRadius: 2, border: '1px solid #27272a', overflow: 'hidden' }}>
      
      {/* Header */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar src={post.author?.avatar ? `/uploads/${post.author.avatar}` : undefined}>
          {post.author?.username?.[0]?.toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={700}>{post.author?.username}</Typography>
          <Typography variant="caption" color="text.secondary">{dayjs(post.createdAt).fromNow()}</Typography>
        </Box>
        {canDelete && (
          <IconButton size="small" onClick={onDelete} sx={{ color: '#f87171' }}>
            <Delete fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* Content */}
      {post.content && (
        <Typography variant="body1" sx={{ px: 2, pb: 1, whiteSpace: 'pre-wrap' }}>
          {post.content}
        </Typography>
      )}

      {/* Image */}
      {post.hasFile && post.fileId && (
        <Box sx={{ width: '100%', maxHeight: 500, background: '#09090b', display: 'flex', justifyContent: 'center' }}>
          <img src={`/uploads/${post.fileId.fileName}`} alt="post content" style={{ maxWidth: '100%', maxHeight: 500, objectFit: 'contain' }} />
        </Box>
      )}

      <Divider sx={{ borderColor: '#27272a', mt: post.hasFile ? 0 : 1 }} />

      {/* Action Bar */}
      <Box sx={{ display: 'flex', px: 2, py: 1, gap: 4 }}>
        <Button 
          startIcon={isLiked ? <Favorite sx={{ color: '#f43f5e' }} /> : <FavoriteBorder />}
          onClick={onLike}
          sx={{ color: isLiked ? '#f43f5e' : '#a1a1aa', textTransform: 'none' }}
        >
          {post.likes?.length || 0} Likes
        </Button>
        <Button 
          startIcon={<ChatBubbleOutline />}
          onClick={() => setShowReplies(!showReplies)}
          sx={{ color: '#a1a1aa', textTransform: 'none' }}
        >
          {post.replies?.length || 0} Comments
        </Button>
      </Box>

      {/* Replies */}
      {showReplies && (
        <Box sx={{ background: '#09090b', p: 2 }}>
          {post.replies.map((reply, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
              <Avatar src={reply.author?.avatar ? `/uploads/${reply.author.avatar}` : undefined} sx={{ width: 28, height: 28 }}>
                {reply.author?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ background: '#27272a', px: 2, py: 1, borderRadius: 2 }}>
                <Typography variant="caption" fontWeight={700}>{reply.author?.username}</Typography>
                <Typography variant="body2">{reply.content}</Typography>
              </Box>
            </Box>
          ))}

          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <TextField 
              fullWidth size="small" placeholder="Write a comment..." 
              value={replyText} onChange={(e) => setReplyText(e.target.value)}
              sx={{ '.MuiOutlinedInput-root': { background: '#27272a' } }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && replyText.trim()) {
                  onReply(replyText);
                  setReplyText('');
                }
              }}
            />
            <Button disabled={!replyText.trim()} onClick={() => { onReply(replyText); setReplyText(''); }}>Post</Button>
          </Box>
        </Box>
      )}

    </Box>
  );
}
