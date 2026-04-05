import { Router } from 'express';
import { getRooms, getRoom, createRoom, updateRoom, deleteRoom } from '../controllers/room.controller.js';
import { auth, optionalAuth } from '../middleware/auth.js';
import { requireRank } from '../middleware/rbac.js';
import { validate, createRoomSchema } from '../middleware/validate.js';

const router = Router();

router.get('/', optionalAuth, getRooms);
router.get('/:id', optionalAuth, getRoom);
router.post('/', auth, requireRank(1), validate(createRoomSchema), createRoom);
router.patch('/:id', auth, updateRoom);
router.delete('/:id', auth, requireRank(8), deleteRoom);

export default router;
