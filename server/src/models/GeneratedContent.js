import mongoose from 'mongoose';

const generatedContentSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true },
    category: { type: String, required: true },
    prompt: { type: String, default: '' },
    generatedImageUrl: { type: String, default: '' },
    caption: { type: String, default: '' },
    hashtags: [{ type: String }],
    aiAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AIAgent',
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'published'],
      default: 'pending',
    },
    qualityScore: { type: Number, default: 0 },
    retryCount: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    // Reference to the actual News/Post document once published
    publishedPostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'News',
      default: null,
    },
  },
  { timestamps: true }
);

// Index for queue queries
generatedContentSchema.index({ status: 1, createdAt: -1 });

export const GeneratedContent = mongoose.model('GeneratedContent', generatedContentSchema);
