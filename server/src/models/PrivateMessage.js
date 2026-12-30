import mongoose from 'mongoose';

const privateMessageSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, maxlength: 5000 },
    content: {
      type: String,
      default: '',
      maxlength: 5000,
      validate: {
        validator: function (v) {
          return (typeof v === 'string' && v.trim().length > 0) || this.hasFile || !!this.fileId;
        },
        message: 'Message must contain either text content or an attachment.',
      },
    },
    hasFile: { type: Boolean, default: false },
    fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
    status: { type: Number, default: 0, enum: [0, 1] }, // 0=unread, 1=read
    isDeletedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// Fast conversation history: get all messages between two users
privateMessageSchema.index({ from: 1, to: 1, createdAt: -1 });
privateMessageSchema.index({ to: 1, status: 1 }); // for unread count

export const PrivateMessage = mongoose.model('PrivateMessage', privateMessageSchema);
