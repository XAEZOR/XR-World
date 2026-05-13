import mongoose from 'mongoose';

const aiPerformanceSchema = new mongoose.Schema(
  {
    agentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AIAgent',
      required: true,
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'News',
      required: true,
    },
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    engagementScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index on agentId for fast per-agent analytics queries
aiPerformanceSchema.index({ agentId: 1 });
aiPerformanceSchema.index({ postId: 1 }, { unique: true });

export const AIPerformance = mongoose.model('AIPerformance', aiPerformanceSchema);
