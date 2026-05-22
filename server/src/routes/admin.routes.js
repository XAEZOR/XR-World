import { Router } from 'express';
import { User } from '../models/User.js';
import { Room } from '../models/Room.js';
import { Report } from '../models/Report.js';
import { Notification } from '../models/Notification.js';
import { Setting } from '../models/Setting.js';
import { auth } from '../middleware/auth.js';
import { requireMod, requireAdmin } from '../middleware/rbac.js';
import { getUserSocketIds } from '../config/socket.js';
import { upload } from '../middleware/upload.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';
import { Upload } from '../models/Upload.js';

const router = Router();

// Get all users (mod+)
router.get('/users', auth, requireMod, async (req, res) => {
  const { page = 1, limit = 50, search = '' } = req.query;
  const query = search ? { username: { $regex: search, $options: 'i' } } : {};
  const users = await User.find(query)
    .select('username email rank avatar isBanned isMuted lastAction joinDate')
    .sort({ joinDate: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await User.countDocuments(query);
  res.json({ users, total, page: Number(page), limit: Number(limit) });
});

// Change rank
router.patch('/users/:id/rank', auth, requireAdmin, async (req, res) => {
  const { rank } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (req.user.rank < 11) {
    if (rank >= 11) return res.status(403).json({ error: 'Only owners can assign Owner rank' });
    if (target.rank >= 11) return res.status(403).json({ error: 'Cannot modify an Owner' });
    if (rank > req.user.rank) return res.status(403).json({ error: 'Cannot assign a rank higher than yours' });
    if (target.rank >= req.user.rank && req.user.rank < 10) return res.status(403).json({ error: 'Cannot modify a user of equal or higher rank' });
  }
  target.rank = rank;
  await target.save();
  // Notify target via socket
  const io = req.app.get('io');
  if (io) {
    for (const sid of getUserSocketIds(target._id)) {
      io.to(sid).emit('room_action', { action: 'rank_change', rank });
    }
  }
  res.json({ user: target.toPublicJSON() });
});

// Ban user
router.post('/users/:id/ban', auth, requireMod, async (req, res) => {
  const { duration = 0, reason = '' } = req.body; // duration in hours, 0=permanent
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (req.user.rank < 11) {
    if (target.rank >= 11) return res.status(403).json({ error: 'Cannot perform actions on an Owner' });
    if (target.rank >= req.user.rank && req.user.rank < 10) return res.status(403).json({ error: 'Cannot ban a user of equal or higher rank' });
  }

  target.isBanned = true;
  target.banExpiry = duration > 0 ? new Date(Date.now() + duration * 3600000) : null;
  await target.save();

  const io = req.app.get('io');
  if (io) {
    for (const sid of getUserSocketIds(target._id)) {
      io.to(sid).emit('room_action', { action: 'ban', reason, duration });
    }
  }

  await Notification.create({
    notifier: req.user._id, notified: target._id, type: 'ban',
    reason, delay: duration,
  });

  res.json({ message: 'User banned' });
});

// Unban user
router.post('/users/:id/unban', auth, requireMod, async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isBanned: false, banExpiry: null });
  res.json({ message: 'User unbanned' });
});

// Kick user from room (socket action)
router.post('/users/:id/kick', auth, requireMod, async (req, res) => {
  const { roomId, duration = 5, reason = '' } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const io = req.app.get('io');
  if (io) {
    for (const sid of getUserSocketIds(target._id)) {
      io.to(sid).emit('room_action', { action: 'kick', roomId, duration, reason });
    }
  }
  res.json({ message: 'Kicked' });
});

// Mute user
router.post('/users/:id/mute', auth, requireMod, async (req, res) => {
  const { duration = 15, reason = '' } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (req.user.rank < 11) {
    if (target.rank >= 11) return res.status(403).json({ error: 'Cannot perform actions on an Owner' });
    if (target.rank >= req.user.rank && req.user.rank < 10) return res.status(403).json({ error: 'Cannot mute a user of equal or higher rank' });
  }

  target.isMuted = true;
  target.muteExpiry = new Date(Date.now() + duration * 60 * 1000);
  await target.save();

  const io = req.app.get('io');
  if (io) {
    for (const sid of getUserSocketIds(target._id)) {
      io.to(sid).emit('room_action', { action: 'mute', duration, reason });
    }
  }
  res.json({ message: 'Muted' });
});

// Get open reports
router.get('/reports', auth, requireMod, async (req, res) => {
  const reports = await Report.find({ status: 'open' })
    .populate('reporter', 'username avatar rank')
    .populate('reported', 'username avatar rank')
    .sort({ createdAt: -1 });
  res.json({ reports });
});

// Resolve report
router.patch('/reports/:id', auth, requireMod, async (req, res) => {
  const { status } = req.body;
  await Report.findByIdAndUpdate(req.params.id, { status, resolvedBy: req.user._id });
  res.json({ message: 'Report updated' });
});

// Get/update settings
router.get('/settings', auth, requireAdmin, async (req, res) => {
  const settings = await Setting.findOne({ key: 'global' });
  res.json({ settings });
});

router.patch('/settings', auth, requireAdmin, async (req, res) => {
  const oldSettings = await Setting.findOne({ key: 'global' });
  const settings = await Setting.findOneAndUpdate(
    { key: 'global' },
    req.body,
    { new: true, upsert: true }
  );
  
  if (oldSettings && oldSettings.maintenanceMode !== settings.maintenanceMode) {
    const io = req.app.get('io');
    if (io) {
      io.emit('maintenance_toggle', { maintenanceMode: settings.maintenanceMode });
    }
  }

  res.json({ settings });
});

// Admin update user profile
router.patch('/users/:id', auth, requireAdmin, async (req, res) => {
  try {
    const allowed = ['mood', 'about', 'age', 'gender', 'country', 'timezone',
                     'privateMode', 'status', 'theme', 'usernameColor', 'usernameFont',
                     'textColor', 'textBold', 'textFont', 'soundPrefs'];

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found' });
    
    // Check rank hierarchy constraints if not owner
    if (req.user.rank < 11) {
      if (target.rank >= 11) return res.status(403).json({ error: 'Cannot perform actions on an Owner' });
      if (target.rank >= req.user.rank && req.user.rank < 10) return res.status(403).json({ error: 'Cannot modify a user of equal or higher rank' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin upload avatar for user
router.post('/users/:id/avatar', auth, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found' });
    
    if (req.user.rank < 11) {
      if (target.rank >= 11) return res.status(403).json({ error: 'Cannot perform actions on an Owner' });
      if (target.rank >= req.user.rank && req.user.rank < 10) return res.status(403).json({ error: 'Cannot modify a user of equal or higher rank' });
    }

    const url = await uploadToCloudinary(req.file.path, 'image');
    if (!url) return res.status(500).json({ error: 'Failed to upload avatar to cloud' });

    target.avatar = url;
    await target.save();

    await Upload.create({
      fileName: req.file.filename, originalName: req.file.originalname, mimeType: req.file.mimetype,
      zone: 'avatar', uploader: target._id, url: url
    });

    res.json({ user: target.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin upload cover for user
router.post('/users/:id/cover', auth, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found' });
    
    if (req.user.rank < 11) {
      if (target.rank >= 11) return res.status(403).json({ error: 'Cannot perform actions on an Owner' });
      if (target.rank >= req.user.rank && req.user.rank < 10) return res.status(403).json({ error: 'Cannot modify a user of equal or higher rank' });
    }

    const url = await uploadToCloudinary(req.file.path, 'image');
    if (!url) return res.status(500).json({ error: 'Failed to upload cover to cloud' });

    target.cover = url;
    await target.save();

    await Upload.create({
      fileName: req.file.filename, originalName: req.file.originalname, mimeType: req.file.mimetype,
      zone: 'cover', uploader: target._id, url: url
    });

    res.json({ user: target.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
