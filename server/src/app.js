import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import { env } from './config/env.js';
import { globalLimiter } from './middleware/rateLimiter.js';

import authRoutes from './routes/auth.routes.js';
import roomRoutes from './routes/room.routes.js';
import chatRoutes from './routes/chat.routes.js';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';
import aiAdminRoutes from './routes/aiAdmin.routes.js';
import newsRoutes from './routes/news.routes.js';
import privateRoutes from './routes/private.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import videoRoutes from './routes/video.routes.js';
import xarvisRoutes from './routes/xarvis.routes.js';

import { corsOptions } from './utils/cors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// ─── Security ────────────────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(cors(corsOptions));

// Preflight for all routes
app.options('*', cors(corsOptions));

// ─── Logging ─────────────────────────────────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ─── Body Parsers ────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── Rate Limiting ───────────────────────────────────────────────────────────
app.use('/api', globalLimiter);

// ─── Static Files (uploads) ──────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '..', env.UPLOAD_DIR)));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/ai', aiAdminRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/private', privateRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/xarvis', xarvisRoutes);

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ─── 404 ─────────────────────────────────────────────────────────────────────
app.use((_, res) => res.status(404).json({ error: 'Not found' }));

// ─── Error Handler ───────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('💥 Error caught in handler:', err);

  const status = err.status || err.statusCode || 500;
  
  if (env.NODE_ENV === 'production') {
    // In production, do not leak 5xx server details or arbitrary database errors
    const message = status < 500 ? err.message : 'Internal server error';
    return res.status(status).json({ error: message });
  }

  // In development, return the detailed error message and stack trace
  res.status(status).json({
    error: err.message || 'Internal server error',
    stack: err.stack,
  });
});

export default app;
