import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    notifier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    notified: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'friend_request', 'friend_accepted',
        'private_message', 'mention',
        'ban', 'unban', 'kick', 'mute', 'unmute',
        'rank_change', 'room_action',
        'news', 'reply', 'report',
      ],
      required: true,
    },
    source: { type: String, default: 'system' },
    sourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    rank: { type: Number, default: 0 },
    delay: { type: Number, default: 0 },
    reason: { type: String, default: '' },
    custom: { type: String, default: '' },
    custom2: { type: String, default: '' },
    viewed: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index({ notified: 1, viewed: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
