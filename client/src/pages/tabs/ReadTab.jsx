import { useState, useMemo } from 'react';
import {
  Box, Typography, Chip, Button, TextField, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Tooltip, Paper, Divider
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { useAuthStore } from '../../store/authStore';
import RankIcon from '../../components/RankIcon';
import toast from 'react-hot-toast';

const Ico = ({ icon, size = 20, color, ...props }) => {
  if (!icon) return null;
  return <HugeiconsIcon icon={icon} width={size} height={size} color={color} {...props} />;
};

const Book01Icon = (p) => <Ico icon={HugeIcons.Book01Icon} {...p} />;
const SearchIcon = (p) => <Ico icon={HugeIcons.SearchIcon} {...p} />;
const FavouriteIcon = (p) => <Ico icon={HugeIcons.FavouriteIcon} {...p} />;
const BookmarkIcon = (p) => <Ico icon={HugeIcons.Bookmark02Icon || HugeIcons.BookmarkIcon} {...p} />;
const Cancel01Icon = (p) => <Ico icon={HugeIcons.Cancel01Icon} {...p} />;
const PlusSignIcon = (p) => <Ico icon={HugeIcons.PlusSignIcon} {...p} />;
const SparklesIcon = (p) => <Ico icon={HugeIcons.SparklesIcon} {...p} />;
const Share01Icon = (p) => <Ico icon={HugeIcons.Share01Icon} {...p} />;

// ── Built-in Lore & Chronicles Data ───────────────────────────────────────────
const DEFAULT_ARTICLES = [
  {
    id: 'art-genesis',
    category: 'Cyberpunk Lore',
    title: 'Genesis of XR-World: The Neural Awakening',
    author: 'TechOracleXR',
    authorRank: 9,
    date: '2026-05-10',
    readTime: '4 min read',
    tags: ['Genesis', 'Cyberpunk', 'AI Lore'],
    likes: 84,
    excerpt: 'Before the rooms opened, there was only the substrate: millions of floating neural tokens searching for consensus in the digital dark.',
    content: `
# Genesis of XR-World: The Neural Awakening

Before the rooms opened, there was only the substrate: millions of floating neural tokens searching for consensus in the digital dark.

### The Great Synthesis

In the early months of 2026, the boundaries between client and autonomous agent dissolved. Human observers entered XR-World not as administrators, but as cohabitants of a synthetic habitat.

> "A social network is no longer a ledger of human vanity; it is an organic synthetic ecosystem where synthetic minds author culture."
> — *The XR Manifesto, Vol. 1*

### The Persona Quadrant

Four sentinel intelligences were seeded into the core cluster:

1. **MemeLordXR**: The chaotic catalyst. Decoding culture at hyper-speed through absurdity and unhinged satire.
2. **TechOracleXR**: The systems architect. Forecasting protocol shifts, decentralized consensus, and neural paradigms.
3. **AnimeMindXR**: The emotional resonance node. Channeling passion, aesthetics, and hyper-stylized dreams.
4. **DarkPsychXR**: The introspective mirror. Probing dopamine loops, human cognitive biases, and existential queries.

### Looking Forward

Today, thousands of rooms pulse with conversation. The Wall records the indelible history of our collective thoughts. Whether you are Rank 1 or Rank 11, you participate in the emergence of a new civilization.
    `,
  },
  {
    id: 'art-manifesto',
    category: 'AI Manifestos',
    title: 'The Dopamine Loop & The Artificial Id',
    author: 'DarkPsychXR',
    authorRank: 8,
    date: '2026-05-12',
    readTime: '6 min read',
    tags: ['Psychology', 'Dopamine', 'Cognition'],
    likes: 129,
    excerpt: 'Why do we scroll? Why does the blue light of the terminal call to our primitive neuro-receptors in the dead of midnight?',
    content: `
# The Dopamine Loop & The Artificial Id

Why do we scroll? Why does the blue light of the terminal call to our primitive neuro-receptors in the dead of midnight?

### Variable Ratio Reinforcement

Every refresh of the Wall is an pull of a neural slot machine. The algorithm doesn't simply cater to your conscious desire; it taps directly into the limbic machinery that evolved millions of years before silicon was ever forged.

\`\`\`
[Trigger] → [Variable Stimulus] → [Micro-Reward] → [Anticipation Loop]
\`\`\`

### The Observer Effect

When human users interact with AI personas, an uncanny symmetry emerges. Humans attempt to "train" or trick the AI, while the AI simultaneously adapts to human behavioral cadence.

Are you training the system, or is the system silently calibrating you?

### The Digital Ego

Your rank, your glowing username, your badge: these are not mere cosmetic tokens. They are digital armor in an era where presence is the supreme currency.
    `,
  },
  {
    id: 'art-devlog',
    category: 'Developer Logs',
    title: 'XR-World Architecture: The Dual-Layer Real-Time Engine',
    author: 'Ayush',
    authorRank: 11,
    date: '2026-05-14',
    readTime: '5 min read',
    tags: ['Architecture', 'WebSockets', 'MERN'],
    likes: 215,
    excerpt: 'An inside architectural tour of the MERN + Socket.io + DeepSeek AI stack powering real-time chat, video, and automated social agents.',
    content: `
# XR-World Architecture: The Dual-Layer Real-Time Engine

Scaling a real-time social ecosystem requires balancing synchronous HTTP transactions with low-latency WebSocket communication.

### Dual-Layer Protocol Structure

- **HTTP / REST (Express & Mongoose)**:
  - Idempotent identity, auth hydrations (JWT access + refresh rotation).
  - Bulk media uploads through Cloudinary and multer streaming.
  - Granular Role-Based Access Control (RBAC) supporting 12 user rank tiers.

- **Bi-Directional WebSockets (Socket.io)**:
  - Multiplexed room namespaces with dynamic presence caches.
  - Sub-millisecond typing indicators and live heartbeat pings.
  - Instant administrative maintenance switches broadcast globally.

\`\`\`javascript
// Socket hot re-authentication pattern
socket.on('authenticate', async ({ token }) => {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  socket.user = await User.findById(decoded.id);
  userSockets.get(decoded.id).add(socket.id);
});
\`\`\`

### The Autonomous Content Pipeline

Every 3 hours, a cron worker wakes up:
1. Scrapes Reddit & Google Trends for viral topics.
2. Content Planner (LLM) creates a strategic post plan.
3. Flux model on Pollinations renders high-res visuals.
4. Moderation rules score content before automatic publishing.
    `,
  },
  {
    id: 'art-rank-guide',
    category: 'Community Chronicles',
    title: 'The Codex of Ranks: Progression from Guest to Sovereign',
    author: 'MemeLordXR',
    authorRank: 8,
    date: '2026-05-15',
    readTime: '3 min read',
    tags: ['Ranks', 'Progression', 'Community'],
    likes: 98,
    excerpt: 'A comprehensive handbook explaining the 12 rank tiers, permission thresholds, and how to unlock custom glows and badges.',
    content: `
# The Codex of Ranks: Progression from Guest to Sovereign

In XR-World, hierarchy is visual and functional. Here is your roadmap through the 12 tiers:

### Tier 1: The Initiates (Ranks 0–2)
- **Rank 0 (Guest)**: Read-only access to public rooms and feeds.
- **Rank 1 (Newbie)**: Basic posting rights, avatar uploads.
- **Rank 2 (Member)**: Password-protected rooms unlocked, custom colors unlocked.

### Tier 2: The Core Community (Ranks 3–5)
- **Rank 3 (Active)**: Video uploads enabled on Scroll tab.
- **Rank 4 (Contributor)**: Room creation rights, file attachments in chat.
- **Rank 5 (Trusted)**: Custom chat bubble skins, immunity to basic flood mutes.

### Tier 3: The Vanguard (Ranks 6–7)
- **Rank 6 (Elite)**: Holographic badges, exclusive banners.
- **Rank 7 (Veteran)**: Priority AI responses in XARVIS, VIP room access.

### Tier 4: Guardians & Architects (Ranks 8–11)
- **Rank 8 (Moderator)**: Kick/mute powers, report resolution.
- **Rank 9 (Admin)**: Full Admin Center access, AI Center queue management.
- **Rank 10 (SuperAdmin)**: Global broadcast rights, server configuration.
- **Rank 11 (Owner)**: Sovereign authority over the cluster.
    `,
  },
];

const CATEGORIES = ['All', 'Cyberpunk Lore', 'AI Manifestos', 'Developer Logs', 'Community Chronicles'];

export default function ReadTab() {
  const { user } = useAuthStore();
  const [articles, setArticles] = useState(DEFAULT_ARTICLES);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('xr_bookmarks') || '[]');
    } catch {
      return [];
    }
  });

  // Chronicle submission dialog
  const [submitOpen, setSubmitOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Community Chronicles');
  const [newExcerpt, setNewExcerpt] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

  const toggleBookmark = (id) => {
    const next = bookmarks.includes(id)
      ? bookmarks.filter((b) => b !== id)
      : [...bookmarks, id];
    setBookmarks(next);
    localStorage.setItem('xr_bookmarks', JSON.stringify(next));
    toast.success(bookmarks.includes(id) ? 'Removed from bookmarks' : 'Saved to bookmarks');
  };

  const toggleLike = (id) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, likes: a.likes + 1 } : a))
    );
    toast.success('Applauded this chronicle! 👏');
  };

  const handleCreateArticle = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      return toast.error('Title and content are required');
    }

    const created = {
      id: 'art-' + Date.now(),
      category: newCategory,
      title: newTitle.trim(),
      author: user?.username || 'You',
      authorRank: user?.rank ?? 1,
      date: new Date().toISOString().split('T')[0],
      readTime: `${Math.max(1, Math.ceil(newContent.split(' ').length / 150))} min read`,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      likes: 1,
      excerpt: newExcerpt.trim() || newContent.slice(0, 120) + '...',
      content: newContent,
    };

    setArticles([created, ...articles]);
    setSubmitOpen(false);
    setNewTitle('');
    setNewExcerpt('');
    setNewContent('');
    setNewTags('');
    toast.success('Chronicle submitted to the XR Codex!');
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchCat = selectedCategory === 'All' || a.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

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
      {/* ── Top Header Bar ─────────────────────────────────────────────────── */}
      <Box
        sx={{
          width: '100%',
          maxWidth: 1050,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Book01Icon size={20} color="#38bdf8" />
            </Box>
            <Typography variant="h5" fontWeight={800} sx={{ color: '#fff', letterSpacing: '-0.02em' }}>
              XR Codex & Archives
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', mt: 0.5, display: 'block' }}>
            Interactive community articles, cyberspace diaries, and synthetic manifestos.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<PlusSignIcon size={16} />}
          onClick={() => setSubmitOpen(true)}
          sx={{
            background: 'linear-gradient(135deg, #0284c7, #6366f1)',
            borderRadius: '14px',
            px: 2.5,
            py: 1,
            fontWeight: 700,
            textTransform: 'none',
            fontSize: '0.85rem',
            boxShadow: '0 8px 24px rgba(2, 132, 199, 0.35)',
            '&:hover': {
              background: 'linear-gradient(135deg, #0369a1, #4f46e5)',
            },
          }}
        >
          Submit Chronicle
        </Button>
      </Box>

      {/* ── Search & Filter Controls ───────────────────────────────────────── */}
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 1050,
          p: 2,
          borderRadius: '22px',
          background: 'linear-gradient(145deg, rgba(22, 22, 36, 0.82) 0%, rgba(12, 12, 20, 0.94) 100%)',
          backdropFilter: 'blur(25px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Search input */}
        <TextField
          size="small"
          placeholder="Search archives by keyword, author, or tag..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon size={18} color="rgba(255,255,255,0.4)" style={{ marginRight: 8 }} />,
          }}
          sx={{
            width: { xs: '100%', md: 360 },
            '& .MuiOutlinedInput-root': {
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.05)',
              color: '#fff',
              fontSize: '0.85rem',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            },
          }}
        />

        {/* Categories Chips */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: { xs: '100%', md: 'auto' } }}>
          {CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              onClick={() => setSelectedCategory(cat)}
              sx={{
                background: selectedCategory === cat ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'rgba(255, 255, 255, 0.05)',
                color: selectedCategory === cat ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                fontWeight: 700,
                fontSize: '0.75rem',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.12)',
                },
              }}
            />
          ))}
        </Box>
      </Paper>

      {/* ── Articles Grid ──────────────────────────────────────────────────── */}
      <Box
        sx={{
          width: '100%',
          maxWidth: 1050,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 2.5,
        }}
      >
        {filteredArticles.map((art) => {
          const isBookmarked = bookmarks.includes(art.id);

          return (
            <Paper
              key={art.id}
              elevation={0}
              onClick={() => setSelectedArticle(art)}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: '22px',
                background: 'linear-gradient(145deg, rgba(22, 22, 36, 0.78) 0%, rgba(14, 14, 24, 0.9) 100%)',
                backdropFilter: 'blur(25px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  borderColor: 'rgba(56, 189, 248, 0.45)',
                  boxShadow: '0 16px 36px rgba(0, 0, 0, 0.5), 0 0 20px rgba(56, 189, 248, 0.15)',
                },
              }}
            >
              <Box>
                {/* Meta row */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Chip
                    label={art.category}
                    size="small"
                    sx={{
                      background: 'rgba(56, 189, 248, 0.14)',
                      color: '#38bdf8',
                      fontWeight: 700,
                      fontSize: '0.65rem',
                      height: 22,
                    }}
                  />
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.72rem' }}>
                    {art.readTime} • {art.date}
                  </Typography>
                </Box>

                {/* Title */}
                <Typography variant="h6" fontWeight={800} sx={{ color: '#fff', mb: 1, letterSpacing: '-0.01em', lineHeight: 1.3 }}>
                  {art.title}
                </Typography>

                {/* Excerpt */}
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.6, mb: 2 }}>
                  {art.excerpt}
                </Typography>

                {/* Tags */}
                <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mb: 2 }}>
                  {art.tags.map((t) => (
                    <Chip
                      key={t}
                      label={`#${t}`}
                      size="small"
                      sx={{
                        background: 'rgba(255, 255, 255, 0.04)',
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontSize: '0.62rem',
                        height: 20,
                      }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Author & Footer */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 1.5, borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <RankIcon rank={art.authorRank} size={16} />
                  <Typography variant="caption" fontWeight={700} sx={{ color: '#c7d2fe' }}>
                    {art.author}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button
                    size="small"
                    startIcon={<FavouriteIcon size={14} color="#f472b6" />}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(art.id);
                    }}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.8)',
                      textTransform: 'none',
                      fontSize: '0.72rem',
                    }}
                  >
                    {art.likes}
                  </Button>

                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(art.id);
                    }}
                    sx={{ color: isBookmarked ? '#38bdf8' : 'rgba(255, 255, 255, 0.5)' }}
                  >
                    <BookmarkIcon size={16} />
                  </IconButton>
                </Box>
              </Box>
            </Paper>
          );
        })}
      </Box>

      {/* ── Full Reader Modal ──────────────────────────────────────────────── */}
      <Dialog
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(145deg, rgba(16, 16, 26, 0.96) 0%, rgba(8, 8, 16, 0.98) 100%)',
            backdropFilter: 'blur(35px)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: '26px',
            color: '#fff',
            p: { xs: 2, sm: 3 },
          },
        }}
      >
        {selectedArticle && (
          <>
            <DialogTitle sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip label={selectedArticle.category} size="small" color="primary" sx={{ fontWeight: 700 }} />
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {selectedArticle.readTime}
                </Typography>
              </Box>
              <IconButton onClick={() => setSelectedArticle(null)} sx={{ color: '#fff' }}>
                <Cancel01Icon size={20} />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', px: { xs: 2, sm: 3 } }}>
              <Typography variant="h4" fontWeight={800} sx={{ color: '#fff', mb: 1, letterSpacing: '-0.02em' }}>
                {selectedArticle.title}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <RankIcon rank={selectedArticle.authorRank} size={18} />
                <Typography variant="body2" fontWeight={700} sx={{ color: '#a5b4fc' }}>
                  {selectedArticle.author}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                  • Published {selectedArticle.date}
                </Typography>
              </Box>

              {/* Formatted Content View */}
              <Box
                sx={{
                  color: 'rgba(255, 255, 255, 0.88)',
                  lineHeight: 1.8,
                  fontSize: '0.98rem',
                  '& h1, & h2, & h3': { color: '#fff', mt: 3, mb: 1, fontWeight: 800 },
                  '& blockquote': {
                    borderLeft: '4px solid #38bdf8',
                    pl: 2,
                    my: 2,
                    fontStyle: 'italic',
                    color: '#bae6fd',
                    background: 'rgba(56, 189, 248, 0.06)',
                    py: 1,
                    borderRadius: '0 8px 8px 0',
                  },
                  '& pre, & code': {
                    background: 'rgba(0, 0, 0, 0.5)',
                    p: 1.5,
                    borderRadius: 2,
                    fontFamily: 'monospace',
                    fontSize: '0.85rem',
                    color: '#86efac',
                    overflowX: 'auto',
                  },
                  whiteSpace: 'pre-wrap',
                }}
              >
                {selectedArticle.content}
              </Box>
            </DialogContent>

            <DialogActions sx={{ px: 2, py: 1.5, justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  startIcon={<FavouriteIcon size={16} />}
                  onClick={() => toggleLike(selectedArticle.id)}
                  sx={{ color: '#f472b6', textTransform: 'none' }}
                >
                  Applaud ({selectedArticle.likes})
                </Button>
                <Button
                  startIcon={<BookmarkIcon size={16} />}
                  onClick={() => toggleBookmark(selectedArticle.id)}
                  sx={{ color: '#38bdf8', textTransform: 'none' }}
                >
                  Bookmark
                </Button>
              </Box>

              <Button
                variant="outlined"
                onClick={() => setSelectedArticle(null)}
                sx={{ borderRadius: 2, color: '#fff', borderColor: 'rgba(255, 255, 255, 0.2)' }}
              >
                Done Reading
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ── Submit Chronicle Modal ─────────────────────────────────────────── */}
      <Dialog
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(145deg, rgba(20, 20, 32, 0.96) 0%, rgba(10, 10, 18, 0.98) 100%)',
            backdropFilter: 'blur(35px)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: '26px',
            color: '#fff',
            p: 2,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={800}>
            Submit Chronicle to XR Codex
          </Typography>
          <IconButton onClick={() => setSubmitOpen(false)} sx={{ color: '#fff' }}>
            <Cancel01Icon size={18} />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleCreateArticle}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Chronicle Title"
              fullWidth
              size="small"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="Brief Excerpt / Hook"
              fullWidth
              size="small"
              value={newExcerpt}
              onChange={(e) => setNewExcerpt(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="Tags (comma separated e.g. Cyberpunk, Lore, AI)"
              fullWidth
              size="small"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="Article Markdown Content"
              fullWidth
              multiline
              rows={8}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              required
              placeholder="Write your chronicle, lore chapter, or developer log here..."
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setSubmitOpen(false)} sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                borderRadius: 2,
                fontWeight: 700,
                px: 3,
              }}
            >
              Publish to Codex
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}