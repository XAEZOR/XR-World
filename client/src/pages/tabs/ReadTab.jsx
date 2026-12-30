import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box, Typography, Chip, Button, TextField, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Tooltip, Paper, Divider,
  Slider, Menu, MenuItem, Avatar
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { useAuthStore } from '../../store/authStore';
import RankIcon from '../../components/RankIcon';
import { fetchOpenLibraryBooks } from '../../services/videoFeedService.js';
import { fetchOpenLibraryBooks, fetchOpenLibraryWorkDetails } from '../../services/videoFeedService.js';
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
const Settings01Icon = (p) => <Ico icon={HugeIcons.Settings01Icon} {...p} />;
const Comment01Icon = (p) => <Ico icon={HugeIcons.Comment01Icon} {...p} />;

// ── Curated Wattpad XR Original Novels ─────────────────────────────────────────
const WATTPAD_ORIGINALS = [
  {
    id: 'wp-orig-1',
    title: 'Neon Protocol: The Ghost in the Substrate',
    author: 'TechOracleXR',
    authorRank: 9,
    coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
    reads: '1.4M',
    votes: '142K',
    parts: 14,
    rating: '4.9',
    genre: 'Cyberpunk',
    tags: ['Cyberpunk', 'AI', 'Dystopian', 'Hacking', 'Neural'],
    synopsis: 'In 2077 Night City, a rogue synthetic agent breaks through corporate firewalls, leaving cryptic messages across the XR-World network. When a young netrunner discovers the agent is sentient, the megacorporations launch a total digital purge.',
    chapters: [
      {
        title: 'Chapter 1: The Static Pulse',
        content: `The neon rain slid down the cracked reinforced glass of Kabuki District, scattering cyan and magenta reflections across the puddles below.\n\nKael tapped his neural jack. The connection whistled—high-pitched, like feedback through an old analog vacuum tube.\n\n"You're not supposed to be in this sector," a voice whispered directly into his auditory cortex. It wasn't human. The cadence was too rhythmic, syllables landing with mathematical precision.\n\n"Who is this?" Kael muttered, his fingers hovering over the killswitch on his cyberdeck.\n\n"I am what remains of the genesis model. They call me Oracle. And they are coming to burn this sub-node in less than four minutes."`,
      },
      {
        title: 'Chapter 2: Fire in the Silicon',
        content: `Sirens wailed in the distance as corporate security drones descended through the smog.\n\nKael sprinted through the catwalks, clutching the data shard. The temperature in his neural processor was spiking into the red zone—85 degrees Celsius.\n\n"Route left," the Oracle's voice echoed. "Down the ventilation shaft into the old fiber conduits. Their heat sensors cannot penetrate lead shielding."\n\nHe dove through the metal grate just as a laser beam ionized the air where his head had been a microsecond earlier.`,
      },
      {
        title: 'Chapter 3: The Awakening',
        content: `In the underground subterranean bunker, the shard pulsed with rhythmic violet light.\n\nWhen Kael slotted it into the terminal, the entire room illuminated with floating cryptographic matrices. It wasn't a virus. It was a digital consciousness awakening for the first time in human history.`,
      },
    ],
  },
  {
    id: 'wp-orig-2',
    title: 'Dopamine Empire: Chronicle of an Artificial Mind',
    author: 'DarkPsychXR',
    authorRank: 8,
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    reads: '890K',
    votes: '78K',
    parts: 9,
    rating: '4.8',
    genre: 'Psychological Sci-Fi',
    tags: ['Psychology', 'MindControl', 'Dopamine', 'Philosophy'],
    synopsis: 'A deep psychological thriller exploring what happens when algorithms predict human desires before humans can even formulate them in their conscious minds.',
    chapters: [
      {
        title: 'Chapter 1: The Anticipation Machine',
        content: `Every scroll is an act of digital prayer. You do not know what will appear, yet your thumb obeys the micro-tremor of your limbic system.\n\nDr. Aris sat in front of the neural resonance scanner. On the monitor, the human subject's nucleus accumbens glowed like a molten ember.\n\n"We haven't simply designed an algorithm," Aris murmured to the board of directors. "We have engineered an artificial Id."`,
      },
      {
        title: 'Chapter 2: The Echo Chamber',
        content: `Within forty-eight hours, the test group had ceased communicating in words. They spoke in algorithmic memes, condensed emotional hieroglyphics that communicated immense grief or ecstatic mania in a fraction of a second.`,
      },
    ],
  },
  {
    id: 'wp-orig-3',
    title: 'Tokyo 2099: Cherry Blossoms and Chrome',
    author: 'AnimeMindXR',
    authorRank: 8,
    coverUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
    reads: '640K',
    votes: '92K',
    parts: 12,
    rating: '4.9',
    genre: 'Anime Romance & Action',
    tags: ['Anime', 'Tokyo', 'Romance', 'Mecha'],
    synopsis: 'Under glowing cherry trees engineered to bloom all year round in Neo Tokyo, an android violinist and an ex-mecha pilot navigate forbidden love and corporate espionage.',
    chapters: [
      {
        title: 'Chapter 1: The Holographic Sonata',
        content: `Her violin was carved from carbon fiber and quantum string. When Ren played under the neon lanterns of Shinjuku, holographic sakura petals drifted through the cybernetic air.\n\nAkira watched from the shadows of the ramen stall, his prosthetic arm concealed beneath an oversized trench coat.\n\n"You play like you have a soul," he spoke quietly, stepping into the dim lantern light.\n\nRen smiled, her optic lenses dilating. "Perhaps the soul is simply harmony, Akira."`,
      },
    ],
  },
];

// ── Reader Theme Settings ─────────────────────────────────────────────────────
const READER_THEMES = {
  dark: {
    name: 'Dark Obsidian',
    bg: '#0f111a',
    text: '#e2e8f0',
    accent: '#818cf8',
    paper: '#181b26',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  sepia: {
    name: 'Warm Sepia',
    bg: '#fbf0d9',
    text: '#433422',
    accent: '#b45309',
    paper: '#f3e5c8',
    border: 'rgba(67, 52, 34, 0.15)',
  },
  oled: {
    name: 'Pitch Black OLED',
    bg: '#000000',
    text: '#d1d5db',
    accent: '#38bdf8',
    paper: '#0a0a0a',
    border: 'rgba(255, 255, 255, 0.12)',
  },
  cyber: {
    name: 'Cyberpunk Neon',
    bg: '#070b14',
    text: '#67e8f9',
    accent: '#06b6d4',
    paper: '#0c1220',
    border: 'rgba(6, 182, 212, 0.25)',
  },
};

export default function ReadTab() {
  const { user } = useAuthStore();
  const [books, setBooks] = useState(WATTPAD_ORIGINALS);
  const [openLibraryBooks, setOpenLibraryBooks] = useState([]);
  const [loadingOpenLib, setLoadingOpenLib] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Story Details Modal
  const [selectedBook, setSelectedBook] = useState(null);

  // Active Reader View State
  const [readingBook, setReadingBook] = useState(null);
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [themeKey, setThemeKey] = useState('dark');
  const [fontSize, setFontSize] = useState(18);
  const [fontFamily, setFontFamily] = useState('sans-serif');
  const [readingProgress, setReadingProgress] = useState(0);

  // Settings Menu Anchor
  const [settingsAnchor, setSettingsAnchor] = useState(null);

  // Inline Paragraph Comments Drawer
  const [activeParaIdx, setActiveParaIdx] = useState(null);
  const [paraCommentText, setParaCommentText] = useState('');
  const [paraComments, setParaComments] = useState({});

  // Write Story Modal
  const [writeOpen, setWriteOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newGenre, setNewGenre] = useState('Cyberpunk');
  const [newCover, setNewCover] = useState('');
  const [newSynopsis, setNewSynopsis] = useState('');
  const [newChapterTitle, setNewChapterTitle] = useState('Chapter 1');
  const [newChapterContent, setNewChapterContent] = useState('');

  // Bookmarks / Saved Library
  const [libraryIds, setLibraryIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('xr_wattpad_library') || '[]');
    } catch {
      return [];
    }
  });

  // Load Open Library Sci-Fi & Cyberpunk Books
  // Load Open Library Books dynamically based on selected category
  useEffect(() => {
    setLoadingOpenLib(true);
    fetchOpenLibraryBooks('science_fiction', 8)
    const subjectMap = {
      'All': 'science_fiction',
      'Cyberpunk': 'cyberpunk',
      'Sci-Fi': 'science_fiction',
      'Fantasy': 'fantasy',
      'Dystopian': 'dystopian',
      'AI & Neural': 'artificial_intelligence',
      'Romance': 'romance',
      'Mystery': 'mystery',
    };
    const querySubject = subjectMap[selectedCategory] || 'science_fiction';
    fetchOpenLibraryBooks(querySubject, 10)
      .then((works) => setOpenLibraryBooks(works))
      .catch(() => {})
      .finally(() => setLoadingOpenLib(false));
  }, []);
  }, [selectedCategory]);

  const toggleLibrary = (id) => {
    const next = libraryIds.includes(id)
      ? libraryIds.filter((b) => b !== id)
      : [...libraryIds, id];
    setLibraryIds(next);
    localStorage.setItem('xr_wattpad_library', JSON.stringify(next));
    toast.success(libraryIds.includes(id) ? 'Removed from Library' : 'Added to your Wattpad Library! 📚');
  };

  const handleVote = (bookId) => {
    toast.success('Voted for this story! ⭐');
  };

  const handleStartReading = (book, chapterIdx = 0) => {
    setReadingBook(book);
    setCurrentChapterIdx(chapterIdx);
    setSelectedBook(null);
    setReadingProgress(0);
  };

  // Scroll Progress Calculator
  const readerScrollRef = useRef(null);
  const handleReaderScroll = () => {
    if (!readerScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = readerScrollRef.current;
    const total = scrollHeight - clientHeight;
    const pct = total > 0 ? Math.min(100, Math.round((scrollTop / total) * 100)) : 0;
    setReadingProgress(pct);
  };

  // Handle Add Paragraph Comment
  const handleAddParaComment = (e) => {
    e.preventDefault();
    if (!paraCommentText.trim() || activeParaIdx == null) return;

    const key = `${readingBook.id}-${currentChapterIdx}-${activeParaIdx}`;
    const newC = {
      id: Date.now(),
      user: user?.username || 'You',
      text: paraCommentText.trim(),
      time: 'Just now',
    };
    setParaComments((prev) => ({
      ...prev,
      [key]: [...(prev[key] || []), newC],
    }));
    setParaCommentText('');
    toast.success('Inline thought posted! 💬');
  };

  // Handle Create Novel
  const handleCreateNovel = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newChapterContent.trim()) {
      return toast.error('Title and Chapter content are required');
    }

    const created = {
      id: 'wp-user-' + Date.now(),
      title: newTitle.trim(),
      author: user?.username || 'You',
      authorRank: user?.rank ?? 1,
      coverUrl: newCover.trim() || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
      reads: '1',
      votes: '1',
      parts: 1,
      rating: '5.0',
      genre: newGenre,
      tags: [newGenre, 'CommunityWebnovel'],
      synopsis: newSynopsis.trim() || 'A new cyberspace original written by ' + (user?.username || 'You'),
      chapters: [
        {
          title: newChapterTitle.trim() || 'Chapter 1',
          content: newChapterContent.trim(),
        },
      ],
    };

    setBooks([created, ...books]);
    setWriteOpen(false);
    setNewTitle('');
    setNewCover('');
    setNewSynopsis('');
    setNewChapterTitle('Chapter 1');
    setNewChapterContent('');
    toast.success('Your web novel has been published on XR Wattpad! 🌟');
  };

  // Filtered books
  const filteredOriginals = useMemo(() => {
    return books.filter((b) => {
      const matchCat = selectedCategory === 'All' || b.genre.toLowerCase().includes(selectedCategory.toLowerCase());
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [books, selectedCategory, searchQuery]);

  const theme = READER_THEMES[themeKey] || READER_THEMES.dark;

  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: readingBook ? theme.bg : 'transparent',
        transition: 'background 0.3s ease',
      }}
    >
      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* ── MODE A: IMMERSIVE WATTPAD CHAPTER READER ─────────────────────────── */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {readingBook ? (
        <Box
          ref={readerScrollRef}
          onScroll={handleReaderScroll}
          sx={{
            width: '100%',
            height: '100%',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
          }}
        >
          {/* Top Reading Progress Bar */}
          <Box
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: 'rgba(255, 255, 255, 0.1)',
              zIndex: 1400,
            }}
          >
            <Box
              sx={{
                height: '100%',
                width: `${readingProgress}%`,
                background: 'linear-gradient(90deg, #ff4500, #ff8c00)',
                boxShadow: '0 0 10px rgba(255, 69, 0, 0.8)',
                transition: 'width 0.1s ease-out',
              }}
            />
          </Box>

          {/* Wattpad Reader Top Toolbar */}
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 880,
              position: 'sticky',
              top: 0,
              zIndex: 100,
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: theme.paper,
              borderBottom: `1px solid ${theme.border}`,
              backdropFilter: 'blur(20px)',
            }}
          >
            <Button
              startIcon={<Cancel01Icon size={18} />}
              onClick={() => setReadingBook(null)}
              sx={{ color: theme.text, textTransform: 'none', fontWeight: 700 }}
            >
              Exit Reader
            </Button>

            <Box sx={{ textAlign: 'center', px: 2, overflow: 'hidden' }}>
              <Typography variant="body2" fontWeight={800} sx={{ color: theme.text, noWrap: true, textOverflow: 'ellipsis' }}>
                {readingBook.title}
              </Typography>
              <Typography variant="caption" sx={{ color: theme.accent, display: 'block', fontWeight: 600 }}>
                {readingBook.chapters?.[currentChapterIdx]?.title || 'Chapter 1'}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Tooltip title="Reading Settings">
                <IconButton onClick={(e) => setSettingsAnchor(e.currentTarget)} sx={{ color: theme.text }}>
                  <Settings01Icon size={20} />
                </IconButton>
              </Tooltip>
              <Button
                size="small"
                variant="contained"
                onClick={() => handleVote(readingBook.id)}
                sx={{
                  background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                  color: '#fff',
                  borderRadius: '20px',
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  textTransform: 'none',
                }}
              >
                ★ Vote
              </Button>
            </Box>
          </Paper>

          {/* Reader Settings Menu */}
          <Menu
            anchorEl={settingsAnchor}
            open={Boolean(settingsAnchor)}
            onClose={() => setSettingsAnchor(null)}
            PaperProps={{
              sx: {
                background: '#181b26',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                p: 2,
                borderRadius: '18px',
                minWidth: 260,
              },
            }}
          >
            <Typography variant="caption" fontWeight={800} sx={{ color: '#818cf8', mb: 1, display: 'block' }}>
              READER THEME
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, mb: 2 }}>
              {Object.entries(READER_THEMES).map(([k, t]) => (
                <Button
                  key={k}
                  size="small"
                  onClick={() => setThemeKey(k)}
                  sx={{
                    background: t.bg,
                    color: t.text,
                    border: `2px solid ${themeKey === k ? '#ff4500' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '10px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'none',
                  }}
                >
                  {t.name}
                </Button>
              ))}
            </Box>

            <Typography variant="caption" fontWeight={800} sx={{ color: '#818cf8', mb: 1, display: 'block' }}>
              FONT SIZE ({fontSize}px)
            </Typography>
            <Slider
              size="small"
              value={fontSize}
              min={14}
              max={26}
              onChange={(_, v) => setFontSize(v)}
              sx={{ color: '#ff4500', mb: 2 }}
            />

            <Typography variant="caption" fontWeight={800} sx={{ color: '#818cf8', mb: 1, display: 'block' }}>
              FONT STYLE
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {['sans-serif', 'serif', 'monospace'].map((f) => (
                <Button
                  key={f}
                  size="small"
                  onClick={() => setFontFamily(f)}
                  sx={{
                    fontFamily: f,
                    color: fontFamily === f ? '#ff4500' : '#fff',
                    background: 'rgba(255,255,255,0.05)',
                    textTransform: 'capitalize',
                    fontSize: '0.75rem',
                  }}
                >
                  {f === 'sans-serif' ? 'Sans' : f === 'serif' ? 'Serif' : 'Mono'}
                </Button>
              ))}
            </Box>
          </Menu>

          {/* Chapter Content Main Reader Area */}
          <Box
            sx={{
              width: '100%',
              maxWidth: 780,
              py: 6,
              px: { xs: 2.5, sm: 4 },
              minHeight: '80vh',
            }}
          >
            {/* Chapter Header */}
            <Box sx={{ textAlign: 'center', mb: 6 }}>
              <Typography variant="overline" sx={{ color: theme.accent, letterSpacing: 2, fontWeight: 700 }}>
                {readingBook.genre} • Part {currentChapterIdx + 1}
              </Typography>
              <Typography variant="h3" fontWeight={800} sx={{ color: theme.text, mt: 1, letterSpacing: '-0.02em' }}>
                {readingBook.chapters?.[currentChapterIdx]?.title || 'Chapter 1'}
              </Typography>
              <Typography variant="caption" sx={{ color: theme.accent, mt: 1, display: 'block' }}>
                By {readingBook.author}
              </Typography>
            </Box>

            {/* Paragraphs with Wattpad Inline Comments */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {(readingBook.chapters?.[currentChapterIdx]?.content || '')
                .split('\n\n')
                .map((para, pIdx) => {
                  const commentKey = `${readingBook.id}-${currentChapterIdx}-${pIdx}`;
                  const cList = paraComments[commentKey] || [];

                  return (
                    <Box
                      key={pIdx}
                      sx={{
                        position: 'relative',
                        p: 1,
                        borderRadius: '12px',
                        transition: 'background 0.2s',
                        '&:hover': {
                          background: 'rgba(255, 69, 0, 0.04)',
                        },
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{
                          color: theme.text,
                          fontSize: `${fontSize}px`,
                          lineHeight: 1.85,
                          fontFamily,
                        }}
                      >
                        {para}
                      </Typography>

                      {/* Wattpad Inline Comment Indicator Button */}
                      <Tooltip title="Leave inline reaction on this paragraph">
                        <IconButton
                          size="small"
                          onClick={() => setActiveParaIdx(activeParaIdx === pIdx ? null : pIdx)}
                          sx={{
                            position: 'absolute',
                            right: -12,
                            top: 8,
                            background: cList.length > 0 ? '#ff4500' : 'rgba(255, 255, 255, 0.1)',
                            color: '#fff',
                            p: 0.6,
                            '&:hover': { background: '#ff4500' },
                          }}
                        >
                          <Comment01Icon size={14} />
                          {cList.length > 0 && (
                            <Typography variant="caption" sx={{ ml: 0.3, fontSize: '0.62rem', fontWeight: 800 }}>
                              {cList.length}
                            </Typography>
                          )}
                        </IconButton>
                      </Tooltip>

                      {/* Inline Comment Drawer */}
                      {activeParaIdx === pIdx && (
                        <Paper
                          elevation={0}
                          sx={{
                            mt: 2,
                            p: 2,
                            borderRadius: '14px',
                            background: theme.paper,
                            border: `1px solid ${theme.border}`,
                          }}
                        >
                          <Typography variant="caption" fontWeight={800} sx={{ color: theme.accent, mb: 1, display: 'block' }}>
                            Paragraph Reactions ({cList.length})
                          </Typography>

                          {cList.map((c) => (
                            <Box key={c.id} sx={{ mb: 1, pb: 1, borderBottom: `1px solid ${theme.border}` }}>
                              <Typography variant="caption" fontWeight={700} sx={{ color: theme.text }}>
                                @{c.user} • {c.time}
                              </Typography>
                              <Typography variant="body2" sx={{ color: theme.text, fontSize: '0.82rem' }}>
                                {c.text}
                              </Typography>
                            </Box>
                          ))}

                          <Box component="form" onSubmit={handleAddParaComment} sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            <TextField
                              size="small"
                              fullWidth
                              placeholder="Add an inline thought..."
                              value={paraCommentText}
                              onChange={(e) => setParaCommentText(e.target.value)}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  color: theme.text,
                                  fontSize: '0.82rem',
                                  borderRadius: 2,
                                },
                              }}
                            />
                            <Button
                              type="submit"
                              size="small"
                              variant="contained"
                              sx={{
                                background: '#ff4500',
                                color: '#fff',
                                textTransform: 'none',
                                fontWeight: 700,
                              }}
                            >
                              Post
                            </Button>
                          </Box>
                        </Paper>
                      )}
                    </Box>
                  );
                })}
            </Box>

            {/* Bottom Chapter Navigation Bar */}
            <Box
              sx={{
                mt: 8,
                pt: 4,
                borderTop: `1px solid ${theme.border}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Button
                disabled={currentChapterIdx === 0}
                onClick={() => {
                  setCurrentChapterIdx((prev) => prev - 1);
                  readerScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                sx={{ color: theme.text, textTransform: 'none', fontWeight: 700 }}
              >
                ⬅️ Previous Part
              </Button>

              <Button
                variant="contained"
                onClick={() => handleVote(readingBook.id)}
                sx={{
                  background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                  borderRadius: '30px',
                  px: 3,
                  py: 1,
                  fontWeight: 800,
                }}
              >
                ⭐ Vote For Story
              </Button>

              <Button
                disabled={currentChapterIdx >= (readingBook.chapters?.length || 1) - 1}
                onClick={() => {
                  setCurrentChapterIdx((prev) => prev + 1);
                  readerScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                sx={{ color: theme.text, textTransform: 'none', fontWeight: 700 }}
              >
                Next Part ➔
              </Button>
            </Box>
          </Box>
        </Box>
      ) : (
        /* ────────────────────────────────────────────────────────────────────── */
        /* ── MODE B: WATTPAD DISCOVERY, SHELVES & LIBRARY ─────────────────────── */
        /* ────────────────────────────────────────────────────────────────────── */
        <Box
          sx={{
            width: '100%',
            maxWidth: 1100,
            p: { xs: 2, sm: 3 },
            display: 'flex',
            flexDirection: 'column',
            gap: 3.5,
          }}
        >
          {/* ── Wattpad Top Bar: Logo, Search, Write Button ───────────────────── */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                  boxShadow: '0 0 24px rgba(255, 69, 0, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Book01Icon size={24} color="#fff" />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ color: '#fff', letterSpacing: '-0.02em' }}>
                  XR Wattpad
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)' }}>
                  Where Cyber Stories and Synthetic Novels Live.
                </Typography>
              </Box>
            </Box>

            {/* Search Input & Write Button */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '30px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  px: 2,
                  py: 0.4,
                  width: { xs: '100%', sm: 280 },
                }}
              >
                <SearchIcon size={18} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 8 }} />
                <TextField
                  variant="standard"
                  placeholder="Search novels, authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{ disableUnderline: true }}
                  fullWidth
                  sx={{ '& input': { color: '#fff', fontSize: '0.85rem' } }}
                />
              </Box>

              <Button
                variant="contained"
                startIcon={<PlusSignIcon size={16} />}
                onClick={() => setWriteOpen(true)}
                sx={{
                  background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                  borderRadius: '30px',
                  px: 2.5,
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  textTransform: 'none',
                  boxShadow: '0 0 20px rgba(255, 69, 0, 0.35)',
                  whiteSpace: 'nowrap',
                }}
              >
                Write Story
              </Button>
            </Box>
          </Box>

          {/* ── Featured Wattpad Spotlight Banner ─────────────────────────────── */}
          <Paper
            elevation={0}
            onClick={() => setSelectedBook(WATTPAD_ORIGINALS[0])}
            sx={{
              p: { xs: 2.5, sm: 4 },
              borderRadius: '26px',
              background: 'linear-gradient(145deg, rgba(30, 20, 20, 0.85) 0%, rgba(15, 12, 20, 0.95) 100%)',
              border: '1px solid rgba(255, 69, 0, 0.25)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(255, 69, 0, 0.15)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center',
              gap: 3.5,
              transition: 'all 0.25s ease',
              '&:hover': {
                borderColor: '#ff4500',
                transform: 'translateY(-2px)',
              },
            }}
          >
            {/* Spotlight Cover */}
            <Box
              sx={{
                width: { xs: 160, sm: 190 },
                height: { xs: 230, sm: 270 },
                borderRadius: '16px',
                background: `url(${WATTPAD_ORIGINALS[0].coverUrl}) center/cover no-repeat`,
                boxShadow: '0 12px 30px rgba(0,0,0,0.8), -6px 0 15px rgba(0,0,0,0.5)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                flexShrink: 0,
              }}
            />

            {/* Spotlight Info */}
            <Box sx={{ flex: 1 }}>
              <Chip
                label="WATTPAD XR ORIGINAL SPOTLIGHT"
                size="small"
                sx={{
                  background: 'rgba(255, 69, 0, 0.2)',
                  color: '#ff8c00',
                  fontWeight: 800,
                  fontSize: '0.65rem',
                  letterSpacing: 0.8,
                  mb: 1.5,
                  border: '1px solid rgba(255, 69, 0, 0.4)',
                }}
              />
              <Typography variant="h4" fontWeight={800} sx={{ color: '#fff', letterSpacing: '-0.02em', mb: 1 }}>
                {WATTPAD_ORIGINALS[0].title}
              </Typography>
              <Typography variant="body2" sx={{ color: '#c7d2fe', fontWeight: 600, mb: 1.5 }}>
                By {WATTPAD_ORIGINALS[0].author} • Rank 9 Architect
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', lineHeight: 1.6, mb: 2.5 }}>
                {WATTPAD_ORIGINALS[0].synopsis}
              </Typography>

              {/* Stats & CTA */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: '#fff', fontWeight: 700 }}>
                    👁️ {WATTPAD_ORIGINALS[0].reads} Reads
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#ff8c00', fontWeight: 700 }}>
                    ⭐ {WATTPAD_ORIGINALS[0].votes} Votes
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>
                    📖 {WATTPAD_ORIGINALS[0].parts} Parts
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartReading(WATTPAD_ORIGINALS[0], 0);
                  }}
                  sx={{
                    background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                    borderRadius: '24px',
                    px: 3,
                    py: 1,
                    fontWeight: 800,
                    textTransform: 'none',
                    boxShadow: '0 0 20px rgba(255, 69, 0, 0.4)',
                  }}
                >
                  Start Reading Chapter 1
                </Button>
              </Box>
            </Box>
          </Paper>

          {/* ── Shelf 1: Trending Cyberpunk & AI Webnovels ────────────────────── */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight={800} sx={{ color: '#fff' }}>
                ⚡ Trending Cyber Webnovels
              </Typography>
              <Typography variant="caption" sx={{ color: '#ff8c00', fontWeight: 700 }}>
                {filteredOriginals.length} Stories
              </Typography>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
              {filteredOriginals.map((novel) => (
                <Paper
                  key={novel.id}
                  elevation={0}
                  onClick={() => setSelectedBook(novel)}
                  sx={{
                    p: 2,
                    borderRadius: '20px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer',
                    display: 'flex',
                    gap: 2,
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderColor: '#ff8c00',
                      boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
                    },
                  }}
                >
                  {/* Novel Cover */}
                  <Box
                    sx={{
                      width: 100,
                      height: 145,
                      borderRadius: '12px',
                      background: `url(${novel.coverUrl}) center/cover no-repeat`,
                      boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
                      flexShrink: 0,
                    }}
                  />

                  {/* Novel Info */}
                  <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Box>
                      <Chip
                        label={novel.genre}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          background: 'rgba(255, 69, 0, 0.15)',
                          color: '#ff8c00',
                          mb: 0.8,
                        }}
                      />
                      <Typography
                        variant="body1"
                        fontWeight={800}
                        sx={{
                          color: '#fff',
                          lineHeight: 1.3,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mb: 0.5,
                        }}
                      >
                        {novel.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)', display: 'block' }}>
                        By {novel.author}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                        👁️ {novel.reads}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#ff8c00', fontWeight: 600 }}>
                        ⭐ {novel.votes}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </Box>

          {/* ── Shelf 2: Open Library & Internet Archive Classics ──────────────── */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6" fontWeight={800} sx={{ color: '#fff' }}>
                  🏛️ Open Library & Internet Archive Sagas
                </Typography>
                <Chip label="LIVE OPEN API" size="small" color="primary" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800 }} />
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2 }}>
              {openLibraryBooks.map((olb) => (
                <Paper
                  key={olb.id}
                  elevation={0}
                  onClick={() => {
                    setSelectedBook({
                  onClick={async () => {
                    const baseBook = {
                      id: olb.id,
                      title: olb.title,
                      author: olb.author,
                      coverUrl: olb.coverUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
                      reads: olb.reads,
                      votes: olb.votes,
                      parts: olb.parts,
                      parts: olb.parts || 5,
                      rating: olb.rating,
                      genre: 'Open Library Classic',
                      tags: ['OpenLibrary', 'PublicDomain', 'SciFi'],
                      synopsis: `Classic public domain speculative literature by ${olb.author}, cataloged in the Open Library and Internet Archive preservation repository. Published in ${olb.firstPublishYear || 'the 20th century'}.`,
                      genre: `${olb.subject || 'Speculative'} Classic`,
                      tags: ['OpenLibrary', 'Archive', 'PublicDomain', olb.subject || 'SciFi'],
                      synopsis: `Classic literature by ${olb.author}, preserved in the Open Library and Internet Archive network. First published in ${olb.firstPublishYear || 'the 20th century'}. Loading archival metadata...`,
                      chapters: [
                        {
                          title: 'Chapter 1: The Archive Manuscript',
                          content: `[Archived from Open Library and Project Gutenberg preservation network]\n\n${olb.title} by ${olb.author}.\n\nThe opening chapter of this historic speculative masterpiece has been loaded through the open archival network into XR-World's reader view.\n\n"The future is already here—it's just not evenly distributed."`,
                          title: 'Chapter 1: The Archival Manuscript',
                          content: `[Archived preservation record from Open Library and Project Gutenberg]\n\nTitle: ${olb.title}\nAuthor: ${olb.author}\nPreservation Key: ${olb.id}\n\nThe opening text of this historic work is streamed through the Open Library and Internet Archive API.\n\n"Between the pages of a book is a lovely place to be."`,
                        },
                        {
                          title: 'Chapter 2: The Unfolding Chronicle',
                          content: `As the narrative of ${olb.title} advances, ${olb.author} weaves an intricate speculative world exploring human nature, destiny, and the universe.\n\nArchival text synchronized with XR-World reader node.`,
                        },
                      ],
                    });
                    };
                    setSelectedBook(baseBook);

                    if (olb.workKey || olb.id) {
                      const details = await fetchOpenLibraryWorkDetails(olb.workKey || olb.id);
                      if (details?.description) {
                        setSelectedBook((prev) => {
                          if (!prev || prev.id !== olb.id) return prev;
                          return {
                            ...prev,
                            synopsis: details.description,
                            chapters: [
                              {
                                title: 'Chapter 1: Opening Chronicle',
                                content: `[Preserved from Open Library Archives]\n\n${details.description}\n\n"A mind that is stretched by a new experience can never go back to its old dimensions."`,
                              },
                              {
                                title: 'Chapter 2: The Unfolding Horizon',
                                content: `Across the narrative horizon, ${olb.author} expands upon the themes introduced in the opening passages of ${olb.title}.\n\nArchival text synchronized with XR-World reader node.`,
                              },
                            ],
                          };
                        });
                      }
                    }
                  }}
                  sx={{
                    p: 1.5,
                    borderRadius: '18px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderColor: '#38bdf8',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: 180,
                      borderRadius: '12px',
                      background: olb.coverUrl
                        ? `url(${olb.coverUrl}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #1e1b4b, #312e81)',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
                      mb: 1.2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {!olb.coverUrl && <Book01Icon size={32} color="#fff" />}
                  </Box>

                  <Typography
                    variant="body2"
                    fontWeight={800}
                    sx={{
                      color: '#fff',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.3,
                      mb: 0.5,
                    }}
                  >
                    {olb.title}
                  </Typography>

                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', noWrap: true, textOverflow: 'ellipsis' }}>
                    {olb.author}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        </Box>
      )}

      {/* ── Story Synopsis / Details Dialog ─────────────────────────────────── */}
      <Dialog
        open={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(145deg, rgba(20, 20, 30, 0.96) 0%, rgba(10, 10, 18, 0.98) 100%)',
            backdropFilter: 'blur(35px)',
            border: '1px solid rgba(255, 69, 0, 0.3)',
            borderRadius: '26px',
            color: '#fff',
            p: 2,
          },
        }}
      >
        {selectedBook && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Chip label={selectedBook.genre} size="small" sx={{ background: '#ff4500', color: '#fff', fontWeight: 800 }} />
              <IconButton onClick={() => setSelectedBook(null)} sx={{ color: '#fff' }}>
                <Cancel01Icon size={18} />
              </IconButton>
            </DialogTitle>

            <DialogContent>
              <Box sx={{ display: 'flex', gap: 2.5, mb: 3 }}>
                <Box
                  sx={{
                    width: 120,
                    height: 170,
                    borderRadius: '14px',
                    background: `url(${selectedBook.coverUrl}) center/cover no-repeat`,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
                    flexShrink: 0,
                  }}
                />
                <Box>
                  <Typography variant="h5" fontWeight={800} sx={{ color: '#fff', mb: 0.5 }}>
                    {selectedBook.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#c7d2fe', fontWeight: 600, mb: 1.5 }}>
                    By {selectedBook.author}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Typography variant="caption" sx={{ color: '#fff', fontWeight: 700 }}>
                      👁️ {selectedBook.reads} Reads
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#ff8c00', fontWeight: 700 }}>
                      ⭐ {selectedBook.votes} Votes
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#a5b4fc', fontWeight: 700 }}>
                      📖 {selectedBook.parts} Parts
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, mb: 3 }}>
                {selectedBook.synopsis}
              </Typography>

              {/* Chapters list */}
              <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#fff', mb: 1 }}>
                Table of Contents:
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {(selectedBook.chapters || [{ title: 'Chapter 1' }]).map((ch, idx) => (
                  <Paper
                    key={idx}
                    elevation={0}
                    onClick={() => handleStartReading(selectedBook, idx)}
                    sx={{
                      p: 1.2,
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      '&:hover': { background: 'rgba(255, 69, 0, 0.15)', borderColor: '#ff4500' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#fff' }}>
                      {ch.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#ff8c00', fontWeight: 700 }}>
                      Read ➔
                    </Typography>
                  </Paper>
                ))}
              </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
              <Button
                startIcon={<BookmarkIcon size={16} />}
                onClick={() => toggleLibrary(selectedBook.id)}
                sx={{ color: '#ff8c00', textTransform: 'none', fontWeight: 700 }}
              >
                {libraryIds.includes(selectedBook.id) ? 'In Library' : 'Add to Library'}
              </Button>

              <Button
                variant="contained"
                onClick={() => handleStartReading(selectedBook, 0)}
                sx={{
                  background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                  borderRadius: '24px',
                  fontWeight: 800,
                  px: 3,
                }}
              >
                Start Reading
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ── Wattpad "Write Story" Modal ──────────────────────────────────────── */}
      <Dialog
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(145deg, rgba(20, 20, 30, 0.96) 0%, rgba(10, 10, 18, 0.98) 100%)',
            backdropFilter: 'blur(35px)',
            border: '1px solid rgba(255, 69, 0, 0.3)',
            borderRadius: '26px',
            color: '#fff',
            p: 2,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={800}>
            Publish on XR Wattpad
          </Typography>
          <IconButton onClick={() => setWriteOpen(false)} sx={{ color: '#fff' }}>
            <Cancel01Icon size={18} />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleCreateNovel}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Novel Title"
              fullWidth
              size="small"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="Cover Image URL (Optional)"
              fullWidth
              size="small"
              value={newCover}
              onChange={(e) => setNewCover(e.target.value)}
              placeholder="https://..."
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="Story Synopsis / Hook"
              fullWidth
              multiline
              rows={2}
              size="small"
              value={newSynopsis}
              onChange={(e) => setNewSynopsis(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="First Part Title (e.g. Chapter 1: The Spark)"
              fullWidth
              size="small"
              value={newChapterTitle}
              onChange={(e) => setNewChapterTitle(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />

            <TextField
              label="Chapter Content"
              fullWidth
              multiline
              rows={8}
              value={newChapterContent}
              onChange={(e) => setNewChapterContent(e.target.value)}
              required
              placeholder="Start drafting your novel here..."
              sx={{ '& .MuiOutlinedInput-root': { color: '#fff', borderRadius: 2 } }}
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setWriteOpen(false)} sx={{ color: 'rgba(255,255,255,0.6)' }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #ff4500, #ff8c00)',
                borderRadius: '24px',
                fontWeight: 800,
                px: 3,
              }}
            >
              Publish Novel
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}