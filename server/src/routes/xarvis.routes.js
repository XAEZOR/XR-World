import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { xarvisChat } from '../controllers/xarvis.controller.js';

const router = Router();

// POST /api/xarvis/chat — send messages to XARVIS AI
router.post('/chat', auth, xarvisChat);

export default router;
