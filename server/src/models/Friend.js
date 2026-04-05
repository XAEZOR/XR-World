import mongoose from 'mongoose';

const friendSchema = new mongoose.Schema(
  {
    hunter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    target: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // 1=sent by hunter, 2=received (mirror entry), 3=accepted
    status: { type: Number, enum: [1, 2, 3], default: 1 },
    viewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

friendSchema.index({ hunter: 1, target: 1 }, { unique: true });
friendSchema.index({ target: 1, status: 1 });

export const Friend = mongoose.model('Friend', friendSchema);
