import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/rbac.js';
import {
  getStatus,
  getQueue,
  approveContent,
  rejectContent,
  publishContent,
  regenerateContent,
  getAISettings,
  updateAISettings,
  getAgents,
  getFailedJobs,
  triggerRun,
} from '../controllers/aiAdmin.controller.js';

const router = Router();

// All routes require auth + admin rank (10+)
router.use(auth, requireAdmin);

// System status
router.get('/status', getStatus);

// Content queue (pending + approved)
router.get('/queue', getQueue);

// Content actions
router.post('/approve/:id', approveContent);
router.post('/reject/:id', rejectContent);
router.post('/publish/:id', publishContent);
router.post('/regenerate/:id', regenerateContent);

// Manual pipeline trigger
router.post('/trigger', triggerRun);

// Failed jobs
router.get('/failed', getFailedJobs);

// AI agent personas
router.get('/agents', getAgents);

// Settings
router.get('/settings', getAISettings);
router.patch('/settings', updateAISettings);

export default router;
