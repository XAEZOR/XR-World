import { Router } from 'express';
import { getInbox, getConversation, sendMessage, uploadPrivateImage } from '../controllers/private.controller.js';
import { auth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/inbox', auth, getInbox);
router.get('/:userId', auth, getConversation);
router.post('/:userId', auth, sendMessage);
router.post('/upload/image', auth, upload.single('image'), uploadPrivateImage);

export default router;
