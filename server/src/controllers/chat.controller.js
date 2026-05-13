import { Message } from '../models/Message.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';
import { Room } from '../models/Room.js';
import { Upload } from '../models/Upload.js';
import mongoose from 'mongoose';

/**
 * Get chat history for a room (cursor-based pagination for performance)
 */
export const getChatHistory = async (req, res) => {
  try {
    const { roomId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 30, 100);
    const before = req.query.before; // ISO date cursor

    if (!mongoose.isValidObjectId(roomId)) {
      return res.status(400).json({ error: 'Invalid room ID' });
    }

    const query = {
      roomId,
      isDeleted: false,
    };
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('userId', 'username avatar avatarThumb rank usernameColor usernameFont country gender isBot')
      .populate('fileId', 'url thumbnailUrl mimeType fileName')
      .lean();

    // Reverse so oldest is first (client appends to top for history)
    messages.reverse();

    res.json({
      messages,
      hasMore: messages.length === limit,
      cursor: messages[0]?.createdAt?.toISOString() ?? null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Delete a message (mod action or own message within 2 minutes)
 */
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const user = req.user;

    const msg = await Message.findById(messageId);
    if (!msg || msg.isDeleted) return res.status(404).json({ error: 'Message not found' });

    const isOwn = msg.userId.toString() === user._id.toString();
    const ownWithin2Min = isOwn && Date.now() - msg.createdAt.getTime() < 2 * 60 * 1000;
    const canDelete = user.rank >= 8 || ownWithin2Min;

    if (!canDelete) {
      return res.status(403).json({ error: 'Cannot delete this message' });
    }

    msg.isDeleted = true;
    msg.deletedAt = new Date();
    msg.deletedBy = user._id;
    await msg.save();

    // Notify room via socket (io is attached to app)
    const io = req.app.get('io');
    if (io) {
      io.to(`room:${msg.roomId}`).emit('message_deleted', { messageId });
    }

    // Increment room action counter
    await Room.findByIdAndUpdate(msg.roomId, { $inc: { rcaction: 1 }, lastActivity: new Date() });

    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Handle image upload for chat attachments
 */
export const uploadChatAttachment = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    
    let url;
    try {
      url = await uploadToCloudinary(req.file.path, 'image');
    } catch (error) {
      return res.status(500).json({ error: 'Failed to upload image to cloud' });
    }

    if (!url) {
      return res.status(500).json({ error: 'Failed to upload image to cloud' });
    }

    // Save record to Upload collection
    const uploadDoc = await Upload.create({
      uploader: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      zone: 'chat',
      url: url
    });

    res.json({ uploadId: uploadDoc._id, fileName: uploadDoc.fileName, url: url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
