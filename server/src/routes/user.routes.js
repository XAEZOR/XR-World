import { Router } from 'express';
import {
  getUserProfile, updateProfile, updateUsername, getOnlineUsers,
  uploadAvatar, uploadCover, changePassword, deleteAccount,
  updateEmail, ignoreUser, unignoreUser, getIgnoredUsers,
} from '../controllers/user.controller.js';
import {
  sendFriendRequest, respondFriendRequest, removeFriend,
  getFriends, getFriendRequests, getFriendStatus,
} from '../controllers/friend.controller.js';
import { auth, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

// ── Static /me routes FIRST ───────────────────────────────────────────────────
router.get('/me/friends', auth, getFriends);
router.get('/me/friend-requests', auth, getFriendRequests);
router.patch('/me', auth, updateProfile);
router.patch('/me/username', auth, updateUsername);
router.patch('/me/password', auth, changePassword);
router.patch('/me/email', auth, updateEmail);
router.patch('/me/friend-respond', auth, respondFriendRequest);
router.post('/me/avatar', auth, upload.single('image'), uploadAvatar);
router.post('/me/cover', auth, upload.single('image'), uploadCover);
router.delete('/me', auth, deleteAccount);

router.get('/me/ignores', auth, getIgnoredUsers);
router.post('/me/ignores', auth, ignoreUser);
router.delete('/me/ignores/:targetId', auth, unignoreUser);

// ── Online users ──────────────────────────────────────────────────────────────
router.get('/online', auth, getOnlineUsers);

// ── Dynamic /:id routes ───────────────────────────────────────────────────────
router.get('/:id', optionalAuth, getUserProfile);
router.get('/:id/friend-status', auth, getFriendStatus);
router.post('/:id/friend', auth, sendFriendRequest);
router.delete('/:id/friend', auth, removeFriend);

export default router;
