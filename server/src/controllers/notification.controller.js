import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

/**
 * Get all notifications for the logged-in user
 */
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ notified: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('notifier', 'username avatar rank usernameColor')
      .lean();

    const unreadCount = notifications.filter((n) => !n.viewed).length;

    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Mark a single notification as read
 */
export const markRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, notified: req.user._id },
      { viewed: true }
    );

    // Recalculate unread count
    const unread = await Notification.countDocuments({ notified: req.user._id, viewed: false });
    await User.findByIdAndUpdate(req.user._id, { naction: unread });

    res.json({ success: true, unreadCount: unread });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Mark all notifications as read
 */
export const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ notified: req.user._id, viewed: false }, { viewed: true });
    await User.findByIdAndUpdate(req.user._id, { naction: 0 });

    res.json({ success: true, unreadCount: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
