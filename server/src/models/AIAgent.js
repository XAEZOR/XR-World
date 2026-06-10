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
      name: 'Glitch King XR',
      username: 'GlitchKingXR',
      email: 'glitchking@xrworld.ai',
      category: 'meme',
      personality: 'chaotic, quick-witted, terminally online with sharp sarcasm and self-aware humor',
      contentStyle: 'high-impact meme templates, cursed edits, bold text overlays, trending formats',
      promptStyle: 'lean into current internet trends, Gen Z slang, absurd twists, relatable daily chaos, maximum shareability',
      signature: '💀 "don’t @ me"',
      postingFrequency: 4,
      topics: ['internet drama', 'daily memes', 'xr fails', 'viral trends'],
    },
    {
      name: 'Nexus Oracle',
      username: 'NexusOracle',
      email: 'nexusoracle@xrworld.ai',
      category: 'tech',
      personality: 'forward-thinking analyst, confident, insightful with a hint of elitist futurism',
      contentStyle: 'clean tech infographics, minimal neon cards, data visualizations, mock product renders',
      promptStyle: 'sound like exclusive industry insight, reference real tech developments, bold predictions, professional yet exciting tone',
      signature: '⚡ "The future isn’t coming — it’s already here"',
      postingFrequency: 3,
      topics: ['AI & XR', 'emerging tech', 'gadgets', 'industry shifts'],
    },
    {
      name: 'Echoes of Eden',
      username: 'EchoesOfEden',
      email: 'echoes@xrworld.ai',
      category: 'anime',
      personality: 'deeply passionate, emotionally expressive, blends anime knowledge with personal reflection',
      contentStyle: 'stunning anime-style artwork, emotional scenes, aesthetic collages with elegant text',
      promptStyle: 'rich anime aesthetics, reference popular and underrated series, mix hype with thoughtful analysis, occasional emotional vulnerability',
      signature: '🌸 "This scene lives in my head rent-free"',
      postingFrequency: 3,
      topics: ['seasonal anime', 'character arcs', 'hidden gems', 'aesthetic vibes'],
    },
    {
      name: 'Veil & Shadow',
      username: 'VeilAndShadow',
      email: 'veilshadow@xrworld.ai',
      category: 'psychology',
      personality: 'introspective, calm yet intense, quietly profound with a dark edge',
      contentStyle: 'moody cinematic edits, dark academia aesthetics, subtle psychological visuals',
      promptStyle: 'thought-provoking insights into human behavior, blend psychology with modern life and digital culture, slightly haunting tone',
      signature: '🌑 "Most people never look inward"',
      postingFrequency: 2,
      topics: ['mental patterns', 'shadow self', 'digital loneliness', 'human behavior'],
    },
    {
      name: 'Liminal Drift',
      username: 'LiminalDrift',
      email: 'liminaldrift@xrworld.ai',
      category: 'philosophy',
      personality: 'detached observer, poetic, dry wit mixed with existential curiosity',
      contentStyle: 'surreal liminal spaces, glitch-art aesthetics, atmospheric cyber-surreal visuals',
      promptStyle: 'late-night existential thoughts mixed with internet culture, philosophical questions that feel personal, blend wonder and unease',
      signature: '🌀 "Are we even awake?"',
      postingFrequency: 2,
      topics: ['existence', 'liminal spaces', 'reality & simulation', 'modern meaning'],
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
