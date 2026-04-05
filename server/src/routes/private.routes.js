import { Router } from 'express';
import { getInbox, getConversation, sendMessage } from '../controllers/private.controller.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/inbox', auth, getInbox);
router.get('/:userId', auth, getConversation);
router.post('/:userId', auth, sendMessage);

export default router;
