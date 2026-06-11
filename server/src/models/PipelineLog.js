import mongoose from 'mongoose';

const pipelineLogSchema = new mongoose.Schema(
  {
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    endTime: {
      type: Date,
    },
    durationMs: {
      type: Number,
    },
    status: {
      type: String,
      enum: ['running', 'success', 'failed'],
      default: 'running',
      index: true,
    },
    stepsCompleted: {
      type: [String],
      default: [],
    },
    error: {
      type: String,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

// Auto-expire logs older than 30 days to save DB space
pipelineLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export const PipelineLog = mongoose.model('PipelineLog', pipelineLogSchema);
