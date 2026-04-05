import rateLimit from 'express-rate-limit';

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.user?.rank >= 10, // admins bypass rate limits
  });

/** Global API rate limiter */
export const globalLimiter = createLimiter(15 * 60 * 1000, 200, 'Too many requests');

/** Auth endpoints: stricter */
export const authLimiter = createLimiter(15 * 60 * 1000, 15, 'Too many auth attempts, try later');

/** Upload endpoint */
export const uploadLimiter = createLimiter(60 * 1000, 10, 'Upload rate limit exceeded');

/** Message API fallback (Socket.IO is primary) */
export const messageLimiter = createLimiter(60 * 1000, 60, 'Message rate limit exceeded');
