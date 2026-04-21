import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { uploadVideo } from '../middleware/upload.js';
import {
  getVideos,
  uploadVideoFile,
  toggleLike,
  addComment,
  incrementView,
  deleteVideo,
} from '../controllers/video.controller.js';

const router = Router();

router.get('/', auth, getVideos);
router.post('/', auth, uploadVideo.single('video'), uploadVideoFile);
router.post('/:id/like', auth, toggleLike);
router.post('/:id/comment', auth, addComment);
router.post('/:id/view', auth, incrementView);
router.delete('/:id', auth, deleteVideo);

export default router;
