import { User } from '../models/User.js';
import { Friend } from '../models/Friend.js';
import { Upload } from '../models/Upload.js';
import fs from 'fs';
import path from 'path';

/**
 * Get public profile of a user
 */
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const profile = {
      ...user.toPublicJSON(),
      about: user.about,
      age: user.age,
      gender: user.gender,
      country: user.country,
      timezone: user.timezone,
      joinDate: user.joinDate,
    };

    if (req.user && req.user.rank === 11) {
      profile.email = user.email;
      profile.ip = user.ip; // Warning: we must ensure User schema stores IP if it's there
    }

    // Check friendship status if viewer is logged in
    if (req.user && req.user._id.toString() !== user._id.toString()) {
      const friendship = await Friend.findOne({
        $or: [
          { hunter: req.user._id, target: user._id },
          { hunter: user._id, target: req.user._id },
        ],
      });
      profile.friendStatus = friendship ? friendship.status : 0;
    }

    res.json({ user: profile });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update own profile
 */
export const updateProfile = async (req, res) => {
  try {
    const allowed = ['mood', 'about', 'age', 'gender', 'country', 'timezone',
                     'privateMode', 'status', 'theme', 'usernameColor', 'usernameFont',
                     'textColor', 'textBold', 'textFont', 'soundPrefs'];

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update username (requires rank >= 1, validated)
 */
export const updateUsername = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || username.length < 2 || username.length > 30) {
      return res.status(400).json({ error: 'Invalid username' });
    }

    const exists = await User.findOne({ username, _id: { $ne: req.user._id } });
    if (exists) return res.status(400).json({ error: 'Username already taken' });

    const user = await User.findByIdAndUpdate(req.user._id, { username }, { new: true });
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get online users (active in last 30 seconds)
 */
export const getOnlineUsers = async (req, res) => {
  try {
    const since = new Date(Date.now() - 30000);
    const users = await User.find({ lastAction: { $gte: since } })
      .select('username avatar rank status usernameColor country')
      .lean();
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Upload Avatar
 */
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const fileName = req.file.filename;

    const user = await User.findById(req.user._id);
    if (user.avatar) {
      // Remove old avatar if exists
      const oldPath = path.join(process.cwd(), 'uploads', user.avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    
    user.avatar = fileName;
    await user.save();

    await Upload.create({
      fileName, originalName: req.file.originalname, mimeType: req.file.mimetype,
      zone: 'avatar', uploader: user._id
    });

    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Upload Cover
 */
export const uploadCover = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const fileName = req.file.filename;

    const user = await User.findById(req.user._id);
    if (user.cover) {
      // Remove old cover
      const oldPath = path.join(process.cwd(), 'uploads', user.cover);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    
    user.cover = fileName;
    await user.save();

    await Upload.create({
      fileName, originalName: req.file.originalname, mimeType: req.file.mimetype,
      zone: 'cover', uploader: user._id
    });

    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
