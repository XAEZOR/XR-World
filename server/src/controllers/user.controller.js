import { User } from '../models/User.js';
import { Friend } from '../models/Friend.js';
import { Upload } from '../models/Upload.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';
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
                     'textColor', 'textBold', 'textFont', 'soundPrefs', 'cover',
                     'chatBubble', 'equippedBadge', 'rankEffect'];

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

    let url;
    try {
      url = await uploadToCloudinary(req.file.path, 'image');
    } catch (error) {
      return res.status(500).json({ error: 'Failed to upload avatar to cloud' });
    }

    if (!url) {
      return res.status(500).json({ error: 'Failed to upload avatar to cloud' });
    }

    const user = await User.findById(req.user._id);
    
    // We no longer try to delete old files from local fs since they might be Cloudinary URLs
    // Or if we want to delete from Cloudinary we could extract public_id, but it's optional
    
    user.avatar = url;
    await user.save();

    await Upload.create({
      fileName: req.file.filename, originalName: req.file.originalname, mimeType: req.file.mimetype,
      zone: 'avatar', uploader: user._id, url: url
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
    
    let url;
    try {
      url = await uploadToCloudinary(req.file.path, 'image');
    } catch (error) {
      return res.status(500).json({ error: 'Failed to upload cover to cloud' });
    }

    if (!url) {
      return res.status(500).json({ error: 'Failed to upload cover to cloud' });
    }

    const user = await User.findById(req.user._id);
    
    user.cover = url;
    await user.save();

    await Upload.create({
      fileName: req.file.filename, originalName: req.file.originalname, mimeType: req.file.mimetype,
      zone: 'cover', uploader: user._id, url: url
    });

    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
import bcrypt from 'bcryptjs';

/**
 * Change own password
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ error: 'Both current and new password required' });
    if (newPassword.length < 6)
      return res.status(400).json({ error: 'New password must be at least 6 characters' });

    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Delete own account
 */
export const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Password required to delete account' });

    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Incorrect password' });

    await User.findByIdAndDelete(req.user._id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update Email
 */
export const updateEmail = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    
    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Incorrect password' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing && existing._id.toString() !== user._id.toString()) 
      return res.status(400).json({ error: 'Email already in use' });

    user.email = email.toLowerCase();
    await user.save();
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Ignore System
 */
export const ignoreUser = async (req, res) => {
  try {
    const { targetId } = req.body;
    if (targetId === req.user._id.toString()) return res.status(400).json({ error: 'Cannot ignore yourself' });
    
    const user = await User.findById(req.user._id);
    if (!user.ignoredUsers.includes(targetId)) {
      user.ignoredUsers.push(targetId);
      await user.save();
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const unignoreUser = async (req, res) => {
  try {
    const { targetId } = req.params;
    const user = await User.findById(req.user._id);
    user.ignoredUsers = user.ignoredUsers.filter(id => id.toString() !== targetId);
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getIgnoredUsers = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('ignoredUsers', 'username avatar rank');
    res.json({ ignored: user.ignoredUsers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
