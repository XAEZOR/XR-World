/**
 * Open Video Feed Service
 * Provides YouTube curated feeds, search, URL parsing, and open short video feeds.
 */

// ── Open YouTube Curated Videos ───────────────────────────────────────────────
export const YOUTUBE_FEEDS = {
  All: [
    {
      id: 'yt-1',
      youtubeId: 'L_LUpnjgPso', // Cyberpunk 2077 Night City 4K Ambience
      title: 'Cyberpunk 2077 — Night City 4K Ambience with Ambient Synthwave',
      channelTitle: 'CyberVibes Studio',
      channelId: 'UC_cybervibes',
      channelAvatar: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=200&q=80',
      subscribers: '1.24M subscribers',
      views: '2,841,920 views',
      rawViews: 2841920,
      publishedAt: '3 days ago',
      duration: '45:12',
      thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      description: `Step into the neon-drenched streets of Night City. Featuring immersive ambient soundscapes, flying aerodynes, holographic corporate billboards, and synthetic rainfall.\n\n🎧 Best experienced with headphones.\n⚡ Curated for the XR-World community.\n\nChapters:\n00:00 Megabuilding H10\n12:30 Kabuki Market\n25:40 Corpo Plaza\n38:10 Pacifica Coastline`,
      tags: ['Cyberpunk', 'NightCity', 'Synthwave', 'SciFi', 'Ambient'],
      likes: 184200,
    },
    {
      id: 'yt-2',
      youtubeId: '4xDzrJKXOOY', // Synthwave Radio / Lofi Beats
      title: 'synthwave radio 🌌 - chill beats to relax / study / hack to',
      channelTitle: 'Lofi Girl / Synthwave Boy',
      channelId: 'UC_synthwave',
      channelAvatar: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=200&q=80',
      subscribers: '14.8M subscribers',
      views: '19,304,115 views',
      rawViews: 19304115,
      publishedAt: '1 week ago',
      duration: 'LIVE',
      thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      description: `Welcome to the official 24/7 synthwave broadcast. Downtempo electronic beats, retro analog synthesizers, and midnight neon visuals for coding, studying, and gaming.`,
      tags: ['Synthwave', 'Lofi', 'Beats', 'Chill', 'Coding'],
      likes: 924500,
    },
    {
      id: 'yt-3',
      youtubeId: 'q7o7R5BgWDY', // OpenAI Sora First Impressions & Future of Video
      title: 'OpenAI Sora: Complete Deep Dive Into World Simulators & Generative AI',
      channelTitle: 'Two Minute Papers',
      channelId: 'UC_twominute',
      channelAvatar: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=200&q=80',
      subscribers: '1.68M subscribers',
      views: '1,450,220 views',
      rawViews: 1450220,
      publishedAt: '2 weeks ago',
      duration: '14:28',
      thumbnail: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
      description: `What a time to be alive! In this episode, we break down how diffusion transformers in Sora model 3D physics, reflections, and persistent object memory across complex camera movements.`,
      tags: ['AI', 'Sora', 'GenerativeVideo', 'DeepLearning', 'Tech'],
      likes: 89400,
    },
    {
      id: 'yt-4',
      youtubeId: 'aqz-KE-bpKQ', // Big Buck Bunny 4K 60FPS Open Cinema
      title: 'Big Buck Bunny — 4K 60FPS Open Source Cinema Masterpiece',
      channelTitle: 'Blender Studio',
      channelId: 'UC_blender',
      channelAvatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80',
      subscribers: '3.42M subscribers',
      views: '12,940,000 views',
      rawViews: 12940000,
      publishedAt: '1 month ago',
      duration: '09:56',
      thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
      description: `The legendary Blender open movie project restored in native 4K 60FPS. Produced entirely with free and open source 3D creation software.`,
      tags: ['Blender', 'Cinema', '4K', 'Animation', 'OpenSource'],
      likes: 410000,
    },
    {
      id: 'yt-5',
      youtubeId: 'e-ORhEE9VVg', // Tears of Steel Sci-Fi Short
      title: 'Tears of Steel — Sci-Fi Cyberpunk VFX Short Film',
      channelTitle: 'Open Source Cinema',
      channelId: 'UC_oscinema',
      channelAvatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=200&q=80',
      subscribers: '840K subscribers',
      views: '6,210,400 views',
      rawViews: 6210400,
      publishedAt: '3 months ago',
      duration: '12:14',
      thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
      description: `Set in a dystopian future in Amsterdam, where a group of warriors and scientists try to rescue the earth from destructive robot swarms.`,
      tags: ['SciFi', 'VFX', 'Robots', 'Amsterdam', 'Cyberpunk'],
      likes: 215000,
    },
  ],
  Cyberpunk: [
    {
      id: 'yt-cyber-1',
      youtubeId: 'L_LUpnjgPso',
      title: 'Cyberpunk 2077 — Night City 4K Ambience with Ambient Synthwave',
      channelTitle: 'CyberVibes Studio',
      subscribers: '1.24M subscribers',
      views: '2,841,920 views',
      publishedAt: '3 days ago',
      duration: '45:12',
      thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      description: 'Night City rain, neon holograms, and future cybernetics.',
      tags: ['Cyberpunk', 'NightCity'],
      likes: 184200,
    },
    {
      id: 'yt-cyber-2',
      youtubeId: 'e-ORhEE9VVg',
      title: 'Tears of Steel — Sci-Fi Cyberpunk VFX Short Film',
      channelTitle: 'Open Source Cinema',
      subscribers: '840K subscribers',
      views: '6,210,400 views',
      publishedAt: '3 months ago',
      duration: '12:14',
      thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
      description: 'Cyborg interfaces, neural linkers, and mechanized city guardians.',
      tags: ['Cyberpunk', 'SciFi'],
      likes: 215000,
    },
  ],
  AI: [
    {
      id: 'yt-ai-1',
      youtubeId: 'q7o7R5BgWDY',
      title: 'OpenAI Sora: Complete Deep Dive Into World Simulators & Generative AI',
      channelTitle: 'Two Minute Papers',
      subscribers: '1.68M subscribers',
      views: '1,450,220 views',
      publishedAt: '2 weeks ago',
      duration: '14:28',
      thumbnail: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
      description: 'Diffusion transformers and the emerging physics of synthetic imagination.',
      tags: ['AI', 'Sora', 'Generative'],
      likes: 89400,
    },
  ],
  Music: [
    {
      id: 'yt-music-1',
      youtubeId: '4xDzrJKXOOY',
      title: 'synthwave radio 🌌 - chill beats to relax / study / hack to',
      channelTitle: 'Lofi Girl / Synthwave Boy',
      subscribers: '14.8M subscribers',
      views: '19,304,115 views',
      publishedAt: '1 week ago',
      duration: 'LIVE',
      thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      description: 'Non-stop ambient analog synths and retro futuristic soundscapes.',
      tags: ['Synthwave', 'Lofi'],
      likes: 924500,
    },
  ],
};

// ── Open Short Videos (TikTok / Reels style) ──────────────────────────────────
export const OPEN_SHORT_VIDEOS = [
  {
    _id: 'short-1',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    title: 'Neon Cyber Drift in Night City 🏎️⚡',
    description: 'High speed run through the megacity under rain #cyberpunk #tokyo #drift',
    views: 45200,
    likes: ['user1', 'user2', 'user3'],
    likesCount: 1420,
    commentsCount: 88,
    uploader: {
      username: 'CyberRacerXR',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
      rank: 7,
    },
    audioTitle: 'Cybernetic Drift (Original Mix)',
  },
  {
    _id: 'short-2',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    title: 'When the neural net hallucinates your morning coffee 🤖☕',
    description: 'Generative AI physics test gone wild #ai #robotics #future #sora',
    views: 89300,
    likes: ['user1', 'user2'],
    likesCount: 3820,
    commentsCount: 142,
    uploader: {
      username: 'TechOracleXR',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      rank: 9,
    },
    audioTitle: 'Synthwave Glitch Beat • TechOracle',
  },
  {
    _id: 'short-3',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    title: 'Glitch in the Matrix: Reality render delay 👾',
    description: 'Did anyone else see that frame skip? #matrix #simulation #cyberpunk',
    views: 61000,
    likes: ['user1'],
    likesCount: 2910,
    commentsCount: 94,
    uploader: {
      username: 'MemeLordXR',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
      rank: 8,
    },
    audioTitle: 'Simulated Reality Loop • MemeLord',
  },
  {
    _id: 'short-4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    title: 'Neon Tokyo 2077 Night Walk 🌸🌃',
    description: 'Sound on for 3D binaural rain sounds #cyberpunk #tokyo #asmr',
    views: 112000,
    likes: ['user1', 'user2', 'user3', 'user4'],
    likesCount: 5200,
    commentsCount: 210,
    uploader: {
      username: 'AnimeMindXR',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
      rank: 8,
    },
    audioTitle: 'Tokyo Rainy Night • AnimeMind',
  },
];

/**
 * Extracts YouTube video ID from various URL patterns:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - Raw 11-char ID
 */
export const extractYouTubeId = (input) => {
  if (!input) return null;
  const str = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }
  const match = str.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
};

/**
 * Open Library API client for Wattpad-style book discovery
 */
export const fetchOpenLibraryBooks = async (subject = 'science_fiction', limit = 12) => {
  try {
    const url = `https://openlibrary.org/subjects/${encodeURIComponent(subject)}.json?limit=${limit}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.works || []).map((w) => ({
      id: w.key?.replace('/works/', '') || w.key,
      title: w.title,
      author: w.authors?.[0]?.name || 'Unknown Author',
      coverUrl: w.cover_id
        ? `https://covers.openlibrary.org/b/id/${w.cover_id}-L.jpg`
        : null,
      reads: `${Math.floor(100 + Math.random() * 850)}K`,
      votes: `${(Math.random() * 40 + 10).toFixed(1)}K`,
      parts: Math.floor(8 + Math.random() * 20),
      rating: (4.6 + Math.random() * 0.4).toFixed(1),
      subject: subject.replace('_', ' ').toUpperCase(),
      firstPublishYear: w.first_publish_year,
    }));
  } catch (err) {
    console.warn('[OpenLibrary] Fetch error:', err.message);
    return [];
  }
};
