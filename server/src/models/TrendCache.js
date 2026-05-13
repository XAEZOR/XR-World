import mongoose from 'mongoose';

const trendCacheSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  source: {
    type: String,
    enum: ['reddit', 'google'],
    required: true,
  },
  score: { type: Number, default: 0 },
  category: { type: String, default: 'general' },
  used: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// TTL index — documents auto-expire after 48 hours (172800 seconds)
trendCacheSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 });

// Prevent duplicate topics from same source within the TTL window
trendCacheSchema.index({ topic: 1, source: 1 });

export const TrendCache = mongoose.model('TrendCache', trendCacheSchema);
