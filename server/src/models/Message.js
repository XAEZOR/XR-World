import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: {
      type: String,
      default: '',
      maxlength: 5000,
      validate: {
        validator: function (v) {
          // Must have either non-empty content or an attached file / AI image
          return (typeof v === 'string' && v.trim().length > 0) || this.hasFile || !!this.aiImageUrl || !!this.fileId;
        },
        message: 'Message must contain either text content or an attachment.',
      },
    },
    type: {
      type: String,
      enum: ['public__message', 'system', 'file__message', 'action__message'],
      default: 'public__message',
    },
    hasFile: { type: Boolean, default: false },
    fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
    createdByAI: { type: Boolean, default: false },
    aiImageUrl: { type: String, default: '' },
    logRank: { type: Number, default: 99 }, // rank visibility filter (99=visible to all)
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    replies: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, maxlength: 2000 },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// Compound index for fast room message fetching
messageSchema.index({ roomId: 1, createdAt: -1 });
messageSchema.index({ roomId: 1, isDeleted: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);
