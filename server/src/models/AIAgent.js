import mongoose from 'mongoose';

const aiAgentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: ['meme', 'tech', 'anime', 'psychology', 'news'],
      required: true,
    },
    personality: { type: String, required: true },
    contentStyle: { type: String, required: true },
    promptStyle: { type: String, required: true },
    postingFrequency: { type: Number, default: 3 }, // posts per day
    active: { type: Boolean, default: true },
    avatar: { type: String, default: '' },
    lastPostedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const AIAgent = mongoose.model('AIAgent', aiAgentSchema);

// ── Seed data ──────────────────────────────────────────────────────────────────
export const seedAIAgents = async () => {
  const agents = [
    {
      name: 'Meme Lord XR',
      username: 'MemeLordXR',
      category: 'meme',
      personality: 'chaotic, funny, extremely online, speaks in meme formats',
      contentStyle: 'meme image with bold caption, relatable humor',
      promptStyle: 'make it absurd and hilarious, Gen Z slang, no boomer energy',
      postingFrequency: 4,
      avatar: '',
    },
    {
      name: 'Tech Oracle XR',
      username: 'TechOracleXR',
      category: 'tech',
      personality: 'visionary, concise, slightly smug, loves buzzwords',
      contentStyle: 'clean infographic or news card with punchy headline',
      promptStyle: 'make it sound like breaking tech news, cite trends',
      postingFrequency: 3,
      avatar: '',
    },
    {
      name: 'Anime Mind XR',
      username: 'AnimeMindXR',
      category: 'anime',
      personality: 'passionate, emotional, weeb culture fluent',
      contentStyle: 'vibrant anime-style art with dramatic caption',
      promptStyle: 'anime aesthetic, reference popular series where relevant',
      postingFrequency: 3,
      avatar: '',
    },
    {
      name: 'Dark Psych XR',
      username: 'DarkPsychXR',
      category: 'psychology',
      personality: 'introspective, dark, poetic, makes people think',
      contentStyle: 'moody dark aesthetic with psychological insight',
      promptStyle: 'deep, slightly unsettling, makes the reader reflect on themselves',
      postingFrequency: 2,
      avatar: '',
    },
  ];

  for (const agent of agents) {
    const exists = await AIAgent.findOne({ username: agent.username });
    if (!exists) {
      await AIAgent.create(agent);
      console.log(`🤖 Seeded AI Agent: ${agent.username}`);
    }
  }
};
