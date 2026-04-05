import { Room } from '../models/Room.js';
import { User } from '../models/User.js';
import { Message } from '../models/Message.js';
import { Notification } from '../models/Notification.js';
import { Setting } from '../models/Setting.js';

/**
 * Get all rooms visible to the user's rank
 */
export const getRooms = async (req, res) => {
  try {
    const userRank = req.user?.rank ?? 0;
    const rooms = await Room.find({ access: { $lte: userRank } })
      .select('-userActions -passwordHash')
      .populate('creator', 'username avatar rank')
      .sort({ lastActivity: -1 })
      .lean();

    // Add password-protected and online counts (online count via socket store)
    const enriched = rooms.map((r) => ({
      ...r,
      hasPassword: !!r.passwordHash,
    }));

    res.json({ rooms: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get single room info
 */
export const getRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .select('-passwordHash -userActions')
      .populate('creator', 'username avatar rank');
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json({ room });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Create a room
 */
export const createRoom = async (req, res) => {
  try {
    const { name, description, password, access } = req.validated;
    const user = req.user;

    const settings = await Setting.findOne({ key: 'global' });
    const maxPerUser = settings?.maxRoomPerUser ?? 1;

    if (user.rank < 10) {
      const owned = await Room.countDocuments({ creator: user._id });
      if (owned >= maxPerUser) {
        return res.status(400).json({ error: `You can only own ${maxPerUser} room(s)` });
      }
    }

    const exists = await Room.findOne({ name: { $regex: `^${name}$`, $options: 'i' } });
    if (exists) return res.status(400).json({ error: 'Room name already taken' });

    const room = new Room({
      name,
      description,
      access: Math.min(access, user.rank), // can't set access higher than own rank
      creator: user._id,
      isSystem: user.rank >= 11,
      staffRoles: user.rank < 10 ? [{ userId: user._id, rank: 6 }] : [],
    });

    if (password) await room.setPassword(password);
    await room.save();

    res.status(201).json({ room: await Room.findById(room._id).select('-passwordHash -userActions') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update room settings (creator or rank >= 8)
 */
export const updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).select('+passwordHash');
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const user = req.user;
    const isCreator = room.creator.toString() === user._id.toString();
    if (!isCreator && user.rank < 8) {
      return res.status(403).json({ error: 'Not authorized to edit this room' });
    }

    const { name, description, password, access } = req.body;
    if (name) room.name = name;
    if (description !== undefined) room.description = description;
    if (password !== undefined) await room.setPassword(password);
    if (access !== undefined && user.rank >= 10) room.access = access;

    await room.save();
    res.json({ room: await Room.findById(room._id).select('-passwordHash -userActions') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Delete a room (rank >= 11 or creator with rank >= 8)
 */
export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });

    if (room.isSystem && req.user.rank < 11) {
      return res.status(403).json({ error: 'Cannot delete system rooms' });
    }
    const isCreator = room.creator.toString() === req.user._id.toString();
    if (!isCreator && req.user.rank < 10) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Room.deleteOne({ _id: room._id });
    await User.updateMany({ currentRoomId: room._id }, { currentRoomId: null });

    res.json({ message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
