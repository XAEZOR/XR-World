import { Friend } from '../models/Friend.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { getUserSocketIds } from '../config/socket.js';

/**
 * Helper: push a real-time notification to a user via socket
 */
async function pushNotification(io, notified, notifier, type, sourceId = null, extra = {}) {
  const notif = await Notification.create({
    notifier: notifier._id,
    notified,
    type,
    sourceId,
    ...extra,
  });

  const populated = await Notification.findById(notif._id)
    .populate('notifier', 'username avatar rank usernameColor');

  if (io) {
    const sids = getUserSocketIds(notified.toString());
    for (const sid of sids) {
      io.to(sid).emit('new_notification', populated);
    }
  }

  // Increment naction counter
  await User.findByIdAndUpdate(notified, { $inc: { naction: 1 } });

  return populated;
}

/**
 * Send a friend request
 */
export const sendFriendRequest = async (req, res) => {
  try {
    const targetId = req.params.id;
    const me = req.user;

    if (targetId === me._id.toString()) {
      return res.status(400).json({ error: 'Cannot add yourself' });
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ error: 'User not found' });

    // Check existing
    const existing = await Friend.findOne({
      $or: [
        { hunter: me._id, target: targetId },
        { hunter: targetId, target: me._id },
      ],
    });

    if (existing) {
      if (existing.status === 3) return res.status(400).json({ error: 'Already friends' });
      return res.status(400).json({ error: 'Friend request already exists' });
    }

    // Create two-way entries: hunter→target (status:1 = sent), target→hunter (status:2 = received)
    await Friend.create([
      { hunter: me._id, target: targetId, status: 1 },
      { hunter: targetId, target: me._id, status: 2 },
    ]);

    // Push notification to target
    const io = req.app.get('io');
    await pushNotification(io, targetId, me, 'friend_request');

    res.status(201).json({ success: true, status: 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Respond to a friend request (accept or reject)
 * Body: { action: 'accept' | 'reject', targetId }
 */
export const respondFriendRequest = async (req, res) => {
  try {
    const { action, targetId } = req.body;
    const me = req.user;

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    // Find the request where target sent us a request (our entry is status:2)
    const myEntry = await Friend.findOne({ hunter: me._id, target: targetId, status: 2 });
    const theirEntry = await Friend.findOne({ hunter: targetId, target: me._id, status: 1 });

    if (!myEntry || !theirEntry) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    if (action === 'accept') {
      myEntry.status = 3;
      theirEntry.status = 3;
      await myEntry.save();
      await theirEntry.save();

      // Push notification to requester
      const io = req.app.get('io');
      await pushNotification(io, targetId, me, 'friend_accepted');

      res.json({ success: true, status: 3 });
    } else {
      // Reject - delete both entries
      await Friend.deleteMany({
        $or: [
          { hunter: me._id, target: targetId },
          { hunter: targetId, target: me._id },
        ],
      });
      res.json({ success: true, status: 0 });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Remove a friend
 */
export const removeFriend = async (req, res) => {
  try {
    const targetId = req.params.id;
    const me = req.user;

    await Friend.deleteMany({
      $or: [
        { hunter: me._id, target: targetId },
        { hunter: targetId, target: me._id },
      ],
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get list of accepted friends
 */
export const getFriends = async (req, res) => {
  try {
    const friends = await Friend.find({ hunter: req.user._id, status: 3 })
      .populate('target', 'username avatar rank status usernameColor lastAction')
      .lean();

    res.json({ friends: friends.map((f) => f.target) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get incoming friend requests (status:2 = received by me)
 */
export const getFriendRequests = async (req, res) => {
  try {
    const requests = await Friend.find({ hunter: req.user._id, status: 2 })
      .populate('target', 'username avatar rank usernameColor')
      .lean();

    res.json({ requests: requests.map((r) => ({ ...r.target, requestId: r._id })) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get friend status between current user and another user
 * Returns: 0=none, 1=request sent, 2=request received, 3=friends
 */
export const getFriendStatus = async (req, res) => {
  try {
    const targetId = req.params.id;
    const me = req.user;

    const entry = await Friend.findOne({ hunter: me._id, target: targetId });
    res.json({ status: entry ? entry.status : 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
