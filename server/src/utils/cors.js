import { env } from '../config/env.js';

const allowedOrigins = env.CLIENT_URL.split(',').map((o) => o.trim().replace(/\/$/, ''));

// Hardcoded production fallbacks
const productionOrigins = [
  'https://xr-world.vercel.app',
  'https://xr-world.xaezor.xyz',
];

productionOrigins.forEach((origin) => {
  if (!allowedOrigins.includes(origin)) {
    allowedOrigins.push(origin);
  }
});

/**
 * Check if the incoming request origin is allowed.
 * Supports exact matches, localhost matches, and Vercel preview branch domains.
 *
 * @param {string} origin
 * @returns {boolean}
 */
export const isOriginAllowed = (origin) => {
  if (!origin) return true; // Allow non-browser requests (mobile, curl, health checks)
  
  // 1. Exact matches from CLIENT_URL and production fallbacks
  if (allowedOrigins.includes(origin)) return true;

  // 2. Allow any localhost / 127.0.0.1 origins in development
  if (env.NODE_ENV === 'development') {
    if (/^https?:\/\/localhost(:\d+)?$/.test(origin) || /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) {
      return true;
    }
  }

  // 3. Allow Vercel preview branch deployments dynamically (e.g. https://xr-world-git-main-ayush.vercel.app)
  if (/^https:\/\/xr-world-[a-zA-Z0-9_-]+\.vercel\.app$/.test(origin)) {
    return true;
  }

  return false;
};

export const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked request from origin: "${origin}".`);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
