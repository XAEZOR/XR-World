import { Router } from 'express';
import { getChatHistory, deleteMessage, uploadChatAttachment } from '../controllers/chat.controller.js';
import { auth } from '../middleware/auth.js';
import { optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

// GET /api/chat/:roomId/history?limit=30&before=<ISO>
router.get('/:roomId/history', optionalAuth, getChatHistory);
router.delete('/:messageId', auth, deleteMessage);
router.post('/upload', auth, upload.single('image'), uploadChatAttachment);

export default router;
