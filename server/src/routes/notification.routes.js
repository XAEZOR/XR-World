import { Router } from 'express';
import { getNotifications, markRead, markAllRead } from '../controllers/notification.controller.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, getNotifications);
router.patch('/read-all', auth, markAllRead);
router.patch('/:id/read', auth, markRead);

export default router;
