import { Router } from 'express';
import { getUserProfile, updateProfile, updateUsername, getOnlineUsers, uploadAvatar, uploadCover } from '../controllers/user.controller.js';
import { auth, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/online', auth, getOnlineUsers);
router.get('/:id', optionalAuth, getUserProfile);
router.patch('/me', auth, updateProfile);
router.patch('/me/username', auth, updateUsername);
router.post('/me/avatar', auth, upload.single('image'), uploadAvatar);
router.post('/me/cover', auth, upload.single('image'), uploadCover);

export default router;
