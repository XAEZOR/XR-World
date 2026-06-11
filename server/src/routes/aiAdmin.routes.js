import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireMod } from '../middleware/rbac.js';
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
  getPipelineLogs,
} from '../controllers/aiAdmin.controller.js';

const router = Router();

// All routes require auth + mod rank (8+)
router.use(auth, requireMod);

// System status
router.get('/status', getStatus);

// Pipeline run execution logs
router.get('/logs', getPipelineLogs);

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
