import { PrivateMessage } from '../models/PrivateMessage.js';
import { Friend } from '../models/Friend.js';
import { User } from '../models/User.js';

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
    const targetUserId = req.params.userId;

    // Check if friends
    const isFriend = await Friend.findOne({
      $or: [
        { hunter: req.user._id, target: targetUserId },
        { hunter: targetUserId, target: req.user._id }
      ],
      status: 3
    });

    if (!isFriend && req.user.rank < 8) { // Mods/Admins can bypass friend restriction
       return res.status(403).json({ error: 'You can only message friends' });
    }

    const pm = await PrivateMessage.create({
      from: req.user._id,
      to: targetUserId,
      content,
    });

    const populated = await PrivateMessage.findById(pm._id).populate('from to', 'username avatar');

    // Socket publish if target is online
    const io = req.app.get('io');
    if (io) {
      // Find target's sockets
      import('../config/socket.js').then(({ getUserSocketIds }) => {
         const sids = getUserSocketIds(targetUserId);
         for (const sid of sids) {
            io.to(sid).emit('new_private', populated);
         }
      });
    }

    res.status(201).json({ message: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
