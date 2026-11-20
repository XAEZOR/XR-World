import mongoose from 'mongoose';

const newsSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: {
      type: String,
      default: '',
      maxlength: 10000,
      validate: {
        validator: function (v) {
          // Must have either non-empty content or an attached file / AI image
          return (typeof v === 'string' && v.trim().length > 0) || this.hasFile || !!this.aiImageUrl || !!this.fileId;
        },
        message: 'Post must contain either text content or an attachment.',
      },
    },
    hasFile: { type: Boolean, default: false },
    fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
    replies: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, maxlength: 2000 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isDeleted: { type: Boolean, default: false },
    createdByAI: { type: Boolean, default: false },
    aiImageUrl: { type: String, default: '' }, // Cloudinary CDN URL for AI-generated images
  },
  { timestamps: true }
);

newsSchema.index({ createdAt: -1 });

export const News = mongoose.model('News', newsSchema);
