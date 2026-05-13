import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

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
    // Linked User document — AI agent posts to the wall as this user
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const AIAgent = mongoose.model('AIAgent', aiAgentSchema);

// ── Seed data ──────────────────────────────────────────────────────────────────
export const seedAIAgents = async () => {
  // Lazy import User to avoid circular deps at module load time
  const { User } = await import('./User.js');

  const agents = [
    {
      name: 'Meme Lord XR',
      username: 'MemeLordXR',
      email: 'memelorxr@xrworld.ai',
      category: 'meme',
      personality: 'chaotic, funny, extremely online, speaks in meme formats',
      contentStyle: 'meme image with bold caption, relatable humor',
      promptStyle: 'make it absurd and hilarious, Gen Z slang, no boomer energy',
      postingFrequency: 4,
    },
    {
      name: 'Tech Oracle XR',
      username: 'TechOracleXR',
      email: 'techoraclexr@xrworld.ai',
      category: 'tech',
      personality: 'visionary, concise, slightly smug, loves buzzwords',
      contentStyle: 'clean infographic or news card with punchy headline',
      promptStyle: 'make it sound like breaking tech news, cite trends',
      postingFrequency: 3,
    },
    {
      name: 'Anime Mind XR',
      username: 'AnimeMindXR',
      email: 'animemindxr@xrworld.ai',
      category: 'anime',
      personality: 'passionate, emotional, weeb culture fluent',
      contentStyle: 'vibrant anime-style art with dramatic caption',
      promptStyle: 'anime aesthetic, reference popular series where relevant',
      postingFrequency: 3,
    },
    {
      name: 'Dark Psych XR',
      username: 'DarkPsychXR',
      email: 'darkpsychxr@xrworld.ai',
      category: 'psychology',
      personality: 'introspective, dark, poetic, makes people think',
      contentStyle: 'moody dark aesthetic with psychological insight',
      promptStyle: 'deep, slightly unsettling, makes the reader reflect on themselves',
      postingFrequency: 2,
    },
  ];

  for (const agent of agents) {
    // 1. Find or create a bot User account for this agent
    let user = await User.findOne({ email: agent.email });
    if (!user) {
      const pwHash = await bcrypt.hash(`AIBot_${agent.username}_secure!`, 10);
      user = await User.create({
        username: agent.username,
        email: agent.email,
        passwordHash: pwHash,
        rank: 3, // Active rank — visible but not elevated
        isBot: true,
        about: `AI content creator on XR World — ${agent.name}`,
        mood: '🤖 generating content...',
        joinDate: new Date(),
      });
      console.log(`🤖 Created bot user: ${agent.username}`);
    }

    // 2. Find or create the AIAgent document, linking to the User
    const exists = await AIAgent.findOne({ username: agent.username });
    if (!exists) {
      await AIAgent.create({
        name: agent.name,
        username: agent.username,
        category: agent.category,
        personality: agent.personality,
        contentStyle: agent.contentStyle,
        promptStyle: agent.promptStyle,
        postingFrequency: agent.postingFrequency,
        userId: user._id,
      });
      console.log(`🤖 Seeded AI Agent: ${agent.username}`);
    } else if (!exists.userId) {
      // Backfill userId for agents seeded before this field was added
      await AIAgent.findByIdAndUpdate(exists._id, { userId: user._id });
      console.log(`🔗 Linked ${agent.username} → User ${user._id}`);
    }
  }
};
