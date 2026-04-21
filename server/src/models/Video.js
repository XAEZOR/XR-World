import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, maxlength: 500 },
}, { timestamps: true });

const videoSchema = new mongoose.Schema(
  {
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: '', maxlength: 150 },
    description: { type: String, default: '', maxlength: 500 },

    // File info
    fileName: { type: String, required: true },
    url: { type: String, required: true },           // /uploads/<filename>
    thumbnail: { type: String, default: '' },         // /uploads/<thumb>

    // Engagement
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [commentSchema],
    commentsCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },

    // Metadata
    duration: { type: Number, default: 0 },          // seconds
    size: { type: Number, default: 0 },              // bytes
    mimeType: { type: String, default: 'video/mp4' },

    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Virtual for likes count
videoSchema.virtual('likesCount').get(function () {
  return this.likes.length;
});

videoSchema.set('toJSON', { virtuals: true });

export const Video = mongoose.model('Video', videoSchema);
