import { PrivateMessage } from '../models/PrivateMessage.js';
import { Friend } from '../models/Friend.js';
import { User } from '../models/User.js';
import { Upload } from '../models/Upload.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

export const getInbox = async (req, res) => {
  try {
    // Get distinct users we've messaged with
    const pms = await PrivateMessage.find({
      $or: [{ from: req.user._id }, { to: req.user._id }],
      isDeletedBy: { $ne: req.user._id }
    }).sort({ createdAt: -1 });

    const conversationsMap = {};
    
    for (const pm of pms) {
      const partnerId = pm.from.toString() === req.user._id.toString() ? pm.to : pm.from;
      if (!conversationsMap[partnerId]) {
         conversationsMap[partnerId] = {
           partnerId,
           lastMessage: pm,
           unreadCount: pm.to.toString() === req.user._id.toString() && pm.status === 0 ? 1 : 0
         };
      } else if (pm.to.toString() === req.user._id.toString() && pm.status === 0) {
         conversationsMap[partnerId].unreadCount++;
      }
    }

    const conversations = Object.values(conversationsMap);
    
    // Populate partner details
    for (const cov of conversations) {
       cov.partner = await User.findById(cov.partnerId).select('username avatar rank status');
    }

    res.json({ conversations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getConversation = async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const { page = 1, limit = 50 } = req.query;

    const messages = await PrivateMessage.find({
      $or: [
        { from: req.user._id, to: targetUserId },
        { from: targetUserId, to: req.user._id }
      ],
      isDeletedBy: { $ne: req.user._id }
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate('from to', 'username avatar');
    .populate('from to', 'username avatar rank')
    .populate('fileId', 'url fileName mimeType');

    // Mark as read
    await PrivateMessage.updateMany(
      { from: targetUserId, to: req.user._id, status: 0 },
      { $set: { status: 1 } }
    );

    res.json({ messages: messages.reverse() }); // Return chronological
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const { content, fileId, hasFile } = req.body;
    const targetUserId = req.params.userId;

    // Allow all authenticated users to DM (friendship is social, not a gate)
    // Admins/Mods can always message anyone

    const pm = await PrivateMessage.create({
      from: req.user._id,
      to: targetUserId,
      content,
      content: content || '',
      hasFile: Boolean(hasFile || fileId),
      fileId: fileId || null,
    });

    const populated = await PrivateMessage.findById(pm._id).populate('from to', 'username avatar');
    const populated = await PrivateMessage.findById(pm._id)
      .populate('from to', 'username avatar rank')
      .populate('fileId', 'url fileName mimeType');

    // Socket publish if target is online
    const io = req.app.get('io');
    if (io) {
      // Find target's sockets
      import('../config/socket.js').then(({ getUserSocketIds }) => {
         const sids = getUserSocketIds(targetUserId);
         for (const sid of sids) {
            io.to(sid).emit('new_private', populated);
            io.to(sid).emit('new_private', { message: populated });
         }
      });
    }

    res.status(201).json({ message: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const uploadPrivateImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    
    let url;
    try {
      url = await uploadToCloudinary(req.file.path, 'image');
    } catch {
      url = `/uploads/${req.file.filename}`;
    }
    if (!url) url = `/uploads/${req.file.filename}`;

    const uploadDoc = await Upload.create({
      uploader: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      zone: 'private',
      url: `/uploads/${req.file.filename}`
      url: url,
    });
    res.json({ uploadId: uploadDoc._id, fileName: uploadDoc.fileName });
    res.json({ uploadId: uploadDoc._id, fileName: uploadDoc.fileName, url: url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

