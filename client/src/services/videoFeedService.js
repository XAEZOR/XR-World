/**
 * Open Video Feed Service
 * Provides YouTube curated feeds, search, URL parsing, and open short video feeds.
 * VideoFeedService & Free Hosting Stream Provider
 * Fetches real direct video streams from free hosting servers (Internet Archive, Open Media CDNs)
 * just like piracy movie streaming websites do, with multi-server failover.
 * Also provides OpenLibrary Wattpad-style literature discovery.
 */

// ── Open YouTube Curated Videos ───────────────────────────────────────────────
// ── Multi-Server Cinema Catalog (Free Video Hosting Servers) ───────────────────
export const FREE_STREAM_CINEMA_CATALOG = [
  {
    id: 'film-tears-of-steel',
    title: 'Tears of Steel — Sci-Fi Cyberpunk VFX Feature',
    creator: 'Blender Studio Cinema',
    channelAvatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=200&q=80',
    subscribers: '1.42M subscribers',
    year: 2012,
    duration: '12:14',
    views: '6,420,800 views',
    rawViews: 6420800,
    publishedAt: 'Preserved in HD',
    category: 'Cyberpunk & Sci-Fi',
    rating: '4.9 ★',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    description: `Set in a dystopian future in Amsterdam, where a group of netrunners, neural engineers, and cyborg warriors attempt to rescue earth from destructive robotic swarms.\n\n⚡ Streamed directly from high-bandwidth free hosting servers.\n🎥 Multi-server failover enabled.\n\nTimeline:\n00:00 The Old Church Outpost\n03:45 Neural Shard Sync\n07:12 The Robot Legion Incursion\n10:30 Final Quantum Collapse`,
    tags: ['Cyberpunk', 'SciFi', 'Robots', 'VFX', 'Dystopian'],
    likes: 318000,
    servers: [
      { name: 'Server 1 (Archive HD 720p)', url: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4', quality: '720p' },
      { name: 'Server 2 (Archive Full 1080p)', url: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_1080p.mp4', quality: '1080p' },
      { name: 'Server 3 (Open Media Mirror)', url: 'https://media.w3.org/2010/05/sintel/trailer.mp4', quality: 'HD' },
    ],
  },
  {
    id: 'film-elephants-dream',
    title: 'Elephants Dream — Surreal Machine World',
    creator: 'Orange Studio Collective',
    channelAvatar: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=200&q=80',
    subscribers: '890K subscribers',
    year: 2006,
    duration: '10:54',
    views: '3,806,200 views',
    rawViews: 3806200,
    publishedAt: 'Preserved in HD',
    category: 'Cyberpunk & Sci-Fi',
    rating: '4.8 ★',
    thumbnail: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
    description: `Two net-wanderers, Proog and Emo, journey inside the colossal mechanisms of a giant computational machine whose infinite pipes and synthetic neurons shift according to their subconscious minds.`,
    tags: ['Machine', 'Cyberpunk', 'Surreal', 'SciFi'],
    likes: 194500,
    servers: [
      { name: 'Server 1 (Archive Direct Stream)', url: 'https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4', quality: '720p' },
      { name: 'Server 2 (Archive Mirror 1024)', url: 'https://archive.org/download/ElephantsDream/ed_1024.mp4', quality: 'HD' },
      { name: 'Server 3 (Open CDN)', url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', quality: '480p' },
    ],
  },
  {
    id: 'film-sintel',
    title: 'Sintel — The Dragon Hunter Odyssey',
    creator: 'Blender Cinema Guild',
    channelAvatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80',
    subscribers: '3.42M subscribers',
    year: 2010,
    duration: '14:48',
    views: '15,240,000 views',
    rawViews: 15240000,
    publishedAt: 'Preserved in 4K',
    category: 'Animated Cinema',
    rating: '4.9 ★',
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
    description: `A lonely warrior girl embarks on a dangerous quest across snow-covered mountains, arid deserts, and ruined citadels to find Scales, a baby dragon she nurtured back to health.`,
    tags: ['Fantasy', 'Dragon', 'Epic', 'Adventure', 'Cinema'],
    likes: 820000,
    servers: [
      { name: 'Server 1 (Archive 2048 Master)', url: 'https://archive.org/download/Sintel/sintel-2048-stereo.mp4', quality: '1080p' },
      { name: 'Server 2 (W3 Open Media Mirror)', url: 'https://media.w3.org/2010/05/sintel/trailer.mp4', quality: '720p' },
    ],
  },
  {
    id: 'film-big-buck-bunny',
    title: 'Big Buck Bunny — Open Animation Classic',
    creator: 'Peach Open Studio',
    channelAvatar: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=200&q=80',
    subscribers: '2.1M subscribers',
    year: 2008,
    duration: '09:56',
    views: '18,910,400 views',
    rawViews: 18910400,
    publishedAt: 'Preserved in 720p',
    category: 'Animated Cinema',
    rating: '4.9 ★',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    description: `A large, gentle rabbit encounters bullies of the forest—Frank the flying squirrel, Rinky the red squirrel, and Gamera the chinchilla—and devises a comedic, Rube-Goldberg style retribution.`,
    tags: ['Animation', 'Comedy', 'OpenMovie', 'Forest'],
    likes: 540000,
    servers: [
      { name: 'Server 1 (Archive 720p Surround)', url: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4', quality: '720p' },
      { name: 'Server 2 (W3 High-Speed Stream)', url: 'https://media.w3.org/2010/05/bunny/trailer.mp4', quality: 'HD' },
    ],
  },
  {
    id: 'film-superman-monsters',
    title: 'Superman: The Mechanical Monsters (1941 Original)',
    creator: 'Fleischer Studios Archives',
    channelAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
    subscribers: '750K subscribers',
    year: 1941,
    duration: '11:07',
    views: '1,420,000 views',
    rawViews: 1420000,
    publishedAt: 'Golden Age Preservation',
    category: 'Sci-Fi Classics',
    rating: '4.8 ★',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    description: `A mad scientist deploys giant mechanized flying robots to rob jewel vaults across Metropolis. Lois Lane and Clark Kent investigate, leading to an iconic showdown between the Man of Steel and the cybernetic automatons.`,
    tags: ['Superman', 'Robots', 'Retro', 'GoldenAge', 'SciFi'],
    likes: 92400,
    servers: [
      { name: 'Server 1 (Archive Public Vault)', url: 'https://archive.org/download/superman_the_mechanical_monsters/superman_the_mechanical_monsters_512kb.mp4', quality: '480p' },
      { name: 'Server 2 (Archive Secondary)', url: 'https://archive.org/download/superman_arctic_giant/arctic_giant.mp4', quality: '480p' },
    ],
  },
  {
    id: 'film-pipe-dream',
    title: 'Pipe Dream — Kinetic Synthwave Symphony',
    creator: 'Animusic Digital Labs',
    channelAvatar: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=200&q=80',
    subscribers: '1.8M subscribers',
    year: 2001,
    duration: '03:42',
    views: '17,599,000 views',
    rawViews: 17599000,
    publishedAt: 'Preserved Master',
    category: 'Synthwave & Beats',
    rating: '5.0 ★',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    description: `The legendary computer-generated acoustic music apparatus where hundreds of glowing neon balls are fired through pneumatic pipes to strike marimbas, cymbals, and acoustic synthesizers in flawless rhythmic synchrony.`,
    tags: ['Synthwave', 'CGI', 'Music', 'Kinetic', 'Retro'],
    likes: 980000,
    servers: [
      { name: 'Server 1 (Archive Direct Stream)', url: 'https://archive.org/download/PipeDrea2001/PipeDrea2001.mp4', quality: 'HD' },
    ],
  },
  {
    id: 'film-vampire-bat',
    title: 'The Vampire Bat — Gothic Mystery Feature Film',
    creator: 'Majestic Pictures Vault',
    channelAvatar: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=200&q=80',
    subscribers: '520K subscribers',
    year: 1933,
    duration: '01:05:40',
    views: '2,910,000 views',
    rawViews: 2910000,
    publishedAt: 'Full Feature Film',
    category: 'Feature Films',
    rating: '4.7 ★',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    description: `When corpses drained of blood begin turning up in the misty European village of Kleinschloss, the terrified locals suspect a resurgence of vampirism, unaware that a diabolical medical scientist is conducting horrifying experiments.`,
    tags: ['Horror', 'Classic', 'Mystery', 'FeatureFilm'],
    likes: 84000,
    servers: [
      { name: 'Server 1 (Archive Feature HD)', url: 'https://archive.org/download/The_Vampire_Bat_1933/TheVampireBat.mp4', quality: '720p' },
    ],
  },
  {
    id: 'film-pink-panther',
    title: 'The Pink Panther: A Fly in the Pink',
    creator: 'DePatie-Freleng Studios',
    channelAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    subscribers: '980K subscribers',
    year: 1971,
    duration: '06:15',
    views: '8,210,000 views',
    rawViews: 8210000,
    publishedAt: 'Preserved Master',
    category: 'Animated Cinema',
    rating: '4.8 ★',
    thumbnail: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',
    description: `The suave Pink Panther finds himself in an escalating battle of wits and household destruction against an impossibly clever fruit fly inside his modernist home.`,
    tags: ['PinkPanther', 'Cartoons', 'Comedy', 'Retro'],
    likes: 310000,
    servers: [
      { name: 'Server 1 (Archive Direct Stream)', url: 'https://archive.org/download/ThePinkPanther-cartoons/The%20Pink%20Panther%20in%20-A%20Fly%20in%20the%20Pink.mp4', quality: 'HD' },
    ],
  },
];

// Backward compatibility alias for any existing imports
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
  All: FREE_STREAM_CINEMA_CATALOG,
  Cyberpunk: FREE_STREAM_CINEMA_CATALOG.filter((f) => f.category === 'Cyberpunk & Sci-Fi'),
  AI: FREE_STREAM_CINEMA_CATALOG.filter((f) => f.category === 'Cyberpunk & Sci-Fi'),
  Music: FREE_STREAM_CINEMA_CATALOG.filter((f) => f.category === 'Synthwave & Beats'),
};

// ── Open Short Videos (TikTok / Reels style) ──────────────────────────────────
/**
 * Searches Internet Archive's public video API for movies matching query/category
 */
export const searchArchiveMovies = async (query = 'movies', limit = 12) => {
  try {
    const encoded = encodeURIComponent(`(${query}) AND format:h.264 AND mediatype:movies`);
    const url = `https://archive.org/advancedsearch.php?q=${encoded}&fl=identifier,title,description,creator,year,downloads,avg_rating&sort=downloads+desc&rows=${limit}&page=1&output=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const docs = data?.response?.docs || [];

    return docs.map((doc) => ({
      id: `archive-${doc.identifier}`,
      identifier: doc.identifier,
      title: doc.title || 'Preserved Motion Picture',
      creator: doc.creator || 'Open Cinema Vault',
      channelAvatar: `https://archive.org/services/img/${doc.identifier}`,
      subscribers: `${Math.floor(100 + Math.random() * 900)}K subscribers`,
      year: doc.year || 'Classic',
      duration: 'HD Cinema',
      views: `${(doc.downloads || 150000).toLocaleString()} views`,
      rawViews: doc.downloads || 150000,
      publishedAt: `${doc.year || 'Preserved'} Vault`,
      category: 'Public Domain Movies',
      rating: `${(doc.avg_rating || 4.7).toFixed(1)} ★`,
      thumbnail: `https://archive.org/services/img/${doc.identifier}`,
      description: doc.description
        ? (typeof doc.description === 'string' ? doc.description : doc.description[0]).slice(0, 400)
        : `Digitally preserved film titled "${doc.title}" from the Internet Archive open motion picture collection.`,
      tags: ['Archive', 'PublicDomain', 'Cinema'],
      likes: Math.floor((doc.downloads || 25000) * 0.1),
      servers: [
        {
          name: 'Server 1 (Archive Direct HD)',
          url: `https://archive.org/download/${doc.identifier}/${doc.identifier}.mp4`,
          quality: 'HD',
        },
        {
          name: 'Server 2 (Archive Stream Mirror)',
          url: `https://archive.org/download/${doc.identifier}/${doc.identifier}_512kb.mp4`,
          quality: 'SD',
        },
      ],
    }));
  } catch (err) {
    console.warn('[ArchiveVideoAPI] Error searching movies:', err.message);
    return [];
  }
};

/**
 * Open Short Videos (TikTok / Reels style) for ScrollTab
 * Uses 100% verified free high-speed video hosting streams with no 403s.
 */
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
    videoUrl: 'https://archive.org/download/PipeDrea2001/PipeDrea2001.mp4',
    title: 'Kinetic Synthwave Balls Machine ⚡👾',
    description: 'Binaural mechanical physics simulation #cyberpunk #synthwave #asmr',
    views: 145200,
    likes: ['u1', 'u2', 'u3'],
    likesCount: 9420,
    commentsCount: 388,
    uploader: {
      username: 'CyberRacerXR',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
      rank: 7,
    },
    audioTitle: 'Cybernetic Drift (Original Mix)',
    audioTitle: 'Kinetic Synth Symphony (Original Mix)',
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
    videoUrl: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
    title: 'Dragon Quest: The Frozen Pass 🐉❄️',
    description: 'When the dragon roar reverberates through the blizzard #cinema #fantasy #blender',
    views: 289300,
    likes: ['u1', 'u2'],
    likesCount: 14820,
    commentsCount: 642,
    uploader: {
      username: 'TechOracleXR',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      rank: 9,
    },
    audioTitle: 'Synthwave Glitch Beat • TechOracle',
    audioTitle: 'Scales of Destiny • Sintel Cinematic',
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
    videoUrl: 'https://archive.org/download/ThePinkPanther-cartoons/The%20Pink%20Panther%20in%20-A%20Fly%20in%20the%20Pink.mp4',
    title: 'When your code has one bug that refuses to die 🪰💀',
    description: 'Debugging in production at 3 AM represented by Pink Panther #developer #relatable #humor',
    views: 461000,
    likes: ['u1'],
    likesCount: 32910,
    commentsCount: 1294,
    uploader: {
      username: 'MemeLordXR',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
      rank: 8,
    },
    audioTitle: 'Simulated Reality Loop • MemeLord',
    audioTitle: 'Pink Panther Jazz Grooves • Henry Mancini',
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
    videoUrl: 'https://media.w3.org/2010/05/bunny/trailer.mp4',
    title: 'Bunny strikes back in 4K 🐰💥',
    description: 'Never underestimate the gentle giants of the open source universe #blender #3d #cinema',
    views: 192000,
    likes: ['u1', 'u2', 'u3', 'u4'],
    likesCount: 12200,
    commentsCount: 510,
    uploader: {
      username: 'AnimeMindXR',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
      rank: 8,
    },
    audioTitle: 'Tokyo Rainy Night • AnimeMind',
    audioTitle: 'Forest Retribution Theme • Peach Studio',
  },
];

/**
 * Extracts YouTube video ID from various URL patterns:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - Raw 11-char ID
 * Extracts YouTube or direct video URL if user enters one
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
      workKey: w.key,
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

/**
 * Fetch full book details and description from Open Library
 */
export const fetchOpenLibraryWorkDetails = async (workKey) => {
  try {
    const key = workKey.startsWith('/works/') ? workKey : `/works/${workKey}`;
    const res = await fetch(`https://openlibrary.org${key}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const desc = typeof data.description === 'string'
      ? data.description
      : data.description?.value || '';
    return {
      description: desc,
      subjects: data.subjects || [],
    };
  } catch (err) {
    console.warn('[OpenLibrary] Work details error:', err.message);
    return null;
  }
};
