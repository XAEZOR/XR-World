import { Router } from 'express';
import { getFeed, createPost, toggleLike, addReply, deletePost } from '../controllers/news.controller.js';
import { auth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/', auth, getFeed);
router.post('/', auth, upload.single('image'), createPost);
router.post('/:id/like', auth, toggleLike);
router.post('/:id/reply', auth, addReply);
router.delete('/:id', auth, deletePost);

export default router;
