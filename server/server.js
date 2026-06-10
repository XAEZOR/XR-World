import { createServer } from 'http';
import { Server } from 'socket.io';
import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { initSocket } from './src/config/socket.js';
import { Setting } from './src/models/Setting.js';
import { Room } from './src/models/Room.js';
import { User } from './src/models/User.js';
import './src/models/Upload.js'; // Ensure Upload model is registered
import { AIAgent, seedAIAgents } from './src/models/AIAgent.js';
import './src/models/TrendCache.js';
import './src/models/GeneratedContent.js';
import './src/models/AIPerformance.js';
import { startScheduler } from './src/ai-system/scheduler/cronScheduler.js';
import app from './src/app.js';

const httpServer = createServer(app);

const allowedOrigins = env.CLIENT_URL.split(',').map((o) => o.trim().replace(/\/$/, ''));
if (!allowedOrigins.includes('https://xr-world.vercel.app')) {
  allowedOrigins.push('https://xr-world.vercel.app');
}
if (!allowedOrigins.includes('https://xr-world.xaezor.xyz')) {
  allowedOrigins.push('https://xr-world.xaezor.xyz');
}

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Attach io instance to app for use in controllers
app.set('io', io);

const bootstrap = async () => {
  await connectDB();

  // Seed global settings if not exist
  const existingSettings = await Setting.findOne({ key: 'global' });
  if (!existingSettings) {
    await Setting.create({ key: 'global' });
    console.log('✅ Default settings created');
  }

  // Seed main room if not exist
  let mainRoom = await Room.findOne({ name: 'Main' });
  if (!mainRoom) {
    // Use System user (seeded below) or a fallback for room creator
    let systemUser = await User.findOne({ email: 'system@ajzworld.local' });
    if (!systemUser) {
      systemUser = await User.create({
        username: 'System',
        email: 'system@ajzworld.local',
        passwordHash: 'system_placeholder_never_login',
        rank: 11,
        isBot: true,
      });
    }
    mainRoom = await Room.create({
      name: 'Main',
      description: 'Welcome to AJzworld!',
      access: 0,
      isSystem: true,
      creator: systemUser._id,
    });
    console.log('✅ Main room created');
  }

  // ── Seed one demo user per rank (0–11) ─────────────────────────────────
  const seedUsers = [
    // ── Owner Account (YOUR account) ──────────────────────────────────────
    { rank: 11, username: 'AJzOwner',       email: 'owner@ajzworld.com',        pwd: 'Owner@XR2024!',    about: 'Platform owner and creator of AJzWorld.' },
    { rank: 11, username: 'XR',             email: 'xr@xrworld.local',          pwd: 'pass1234',         about: 'Platform Owner' },
    // ── Staff ─────────────────────────────────────────────────────────────
    { rank: 10, username: 'SuperAdminDemo', email: 'superadmin@ajzworld.local',  pwd: 'Demo@102024!',    about: 'SuperAdmin demo account.' },
    { rank: 9,  username: 'AdminDemo',      email: 'admin@ajzworld.local',       pwd: 'Demo@92024!',     about: 'Admin demo account.' },
    { rank: 8,  username: 'ModeratorDemo',  email: 'moderator@ajzworld.local',   pwd: 'Demo@82024!',     about: 'Moderator demo account.' },
    // ── Interesting dummy users ────────────────────────────────────────────
    { rank: 7,  username: 'XRVeteran',      email: 'xrveteran@ajzworld.local',   pwd: 'Demo@72024!',     mood: 'Old soul, new world 🏆', about: 'Been here since the beginning.' },
    { rank: 6,  username: 'ElitePlayer',    email: 'elite@ajzworld.local',       pwd: 'Demo@62024!',     mood: 'Elite level unlocked 💎', about: 'Top tier member.' },
    { rank: 6,  username: 'CrystalX',       email: 'crystalx@ajzworld.local',    pwd: 'Demo@6b2024!',    mood: 'In my crystal era ✨', about: 'VR enthusiast and streamer.' },
    { rank: 5,  username: 'TrustedSoul',    email: 'trusted@ajzworld.local',     pwd: 'Demo@52024!',     mood: 'Trust the process 🧠', about: 'Community pillar.' },
    { rank: 5,  username: 'NightOwl',       email: 'nightowl@ajzworld.local',    pwd: 'Demo@5b2024!',    mood: 'Always online at 3am 🦉', about: 'Nocturnal chatter.' },
    { rank: 4,  username: 'PixelKnight',    email: 'pixel@ajzworld.local',       pwd: 'Demo@42024!',     mood: 'Building pixel by pixel 🌟', about: 'Creative contributor.' },
    { rank: 3,  username: 'ActiveGamer',    email: 'active@ajzworld.local',      pwd: 'Demo@32024!',     mood: 'GG always 🔥', about: 'Hardcore gamer.' },
    { rank: 3,  username: 'CodeBreaker',    email: 'codebreaker@ajzworld.local', pwd: 'Demo@3b2024!',    mood: 'Break things, fix things 🔧', about: 'Dev at heart.' },
    { rank: 2,  username: 'MemberZero',     email: 'member@ajzworld.local',      pwd: 'Demo@22024!',     mood: 'Just vibing 💬', about: 'Regular member.' },
    { rank: 2,  username: 'CasualCat',      email: 'casual@ajzworld.local',      pwd: 'Demo@2b2024!',    mood: '😸 meow', about: 'Just here for the memes.' },
    { rank: 1,  username: 'NewbieDemo',     email: 'newbie@ajzworld.local',      pwd: 'Demo@12024!',     mood: 'Still learning... 🌱', about: 'New to the platform.' },
    { rank: 0,  username: 'GuestDemo',      email: 'guest@ajzworld.local',       pwd: 'Demo@02024!',     mood: '👻 ghost mode', about: '' },
    // ── Bot ───────────────────────────────────────────────────────────────
    { rank: 11, username: 'System',         email: 'system@ajzworld.local',      pwd: 'system_bot_never_login', isBot: true },
  ];
  for (const seed of seedUsers) {
    const exists = await User.findOne({ email: seed.email });
    if (!exists) {
      await User.create({
        username:     seed.username,
        email:        seed.email,
        passwordHash: seed.pwd,
        rank:         seed.rank,
        isBot:        seed.isBot || false,
        about:        seed.about || '',
        mood:         seed.mood  || '',
        joinDate:     new Date(),
      });
      if (!seed.isBot) console.log(`✅ Seeded: ${seed.username} (rank ${seed.rank})`);
    }
  }

  // Seed AI agent personas
  await seedAIAgents();

  // Initialize Socket.IO
  initSocket(io);

  // Start AI content pipeline scheduler
  startScheduler();

  httpServer.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT} [${env.NODE_ENV}]`);
    console.log(`   Socket.IO ready`);
    console.log(`   API: http://localhost:${env.PORT}/api/health`);
  });
};

bootstrap().catch((err) => {
  console.error('❌ Bootstrap failed:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');
  httpServer.close(() => process.exit(0));
});
