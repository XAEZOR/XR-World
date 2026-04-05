import { createServer } from 'http';
import { Server } from 'socket.io';
import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { initSocket } from './src/config/socket.js';
import { Setting } from './src/models/Setting.js';
import { Room } from './src/models/Room.js';
import { User } from './src/models/User.js';
import './src/models/Upload.js'; // Ensure Upload model is registered
import app from './src/app.js';

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: env.CLIENT_URL,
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
    let systemUser = await User.findOne({ rank: 11 });
    if (!systemUser) {
      // Create a system user as placeholder creator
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

  // Initialize Socket.IO
  initSocket(io);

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
