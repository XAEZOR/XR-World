import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 30 },
    description: { type: String, default: '', maxlength: 150 },
    passwordHash: { type: String, default: '', select: false },
    access: { type: Number, default: 0, min: 0, max: 11 }, // min rank to enter
    isSystem: { type: Boolean, default: false }, // created by superadmin, can't be deleted
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, default: '', maxlength: 200 },
    radioStreamId: { type: mongoose.Schema.Types.ObjectId, ref: 'RadioStream', default: null },
    rcaction: { type: Number, default: 0 }, // action counter for real-time detection
    lastActivity: { type: Date, default: Date.now, index: true },

    // Embedded per-room staff roles
    staffRoles: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rank: { type: Number, min: 1, max: 6 },
      },
    ],

    // Per-room user actions (muted/blocked)
    userActions: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        isMuted: { type: Boolean, default: false },
        isBlocked: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

roomSchema.methods.hasPassword = function () {
  return !!this.passwordHash;
};

roomSchema.methods.checkPassword = async function (candidate) {
  if (!this.passwordHash) return true;
  return bcrypt.compare(candidate, this.passwordHash);
};

roomSchema.methods.setPassword = async function (plain) {
  this.passwordHash = plain ? await bcrypt.hash(plain, 10) : '';
};

roomSchema.methods.getUserAction = function (userId) {
  return this.userActions.find((a) => a.userId.toString() === userId.toString());
};

roomSchema.methods.getStaffRole = function (userId) {
  const s = this.staffRoles.find((s) => s.userId.toString() === userId.toString());
  return s ? s.rank : 0;
};

roomSchema.index({ name: 1 });
roomSchema.index({ access: 1, lastActivity: -1 });

export const Room = mongoose.model('Room', roomSchema);
