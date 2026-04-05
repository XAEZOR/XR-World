import mongoose from 'mongoose';

const uploadSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    originalName: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    size: { type: Number, default: 0 },
    zone: {
      type: String,
      enum: ['chat', 'private', 'wall', 'news', 'avatar', 'cover'],
      required: true,
    },
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    relativePost: { type: mongoose.Schema.Types.ObjectId, default: null },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    cloudinaryId: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Upload = mongoose.model('Upload', uploadSchema);
