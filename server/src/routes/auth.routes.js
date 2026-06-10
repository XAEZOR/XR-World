import { Router } from 'express';
import { register, login, refresh, logout, getMe, getPublicSettings, resetPassword } from '../controllers/auth.controller.js';
import { auth } from '../middleware/auth.js';
import { validate, registerSchema, loginSchema, resetPasswordSchema } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);
router.post('/refresh', refresh);
router.post('/logout', auth, logout);
router.get('/me', auth, getMe);
router.get('/settings/public', getPublicSettings);

export default router;
