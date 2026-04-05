import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    refreshTokens: { type: [String], select: false, default: [] },

    // Rank system: 0=Guest, 1-7=User, 8=Mod, 9=SrMod, 10=Admin, 11=SuperAdmin
    rank: { type: Number, default: 1, min: 0, max: 11, index: true },

    // Profile
    avatar: { type: String, default: 'default_male.png' },
    avatarThumb: { type: String, default: 'default_male.png' },
    cover: { type: String, default: '' },
    mood: { type: String, default: '', maxlength: 40 },
    about: { type: String, default: '', maxlength: 900 },
    age: { type: Number, default: 0, min: 0, max: 99 },
    gender: { type: Number, default: 0, enum: [0, 1, 2] }, // 0=N/A, 1=M, 2=F
    country: { type: String, default: 'ZZ', maxlength: 2 },
    timezone: { type: String, default: 'UTC' },

    // Appearance
    theme: { type: String, default: 'system' },
    usernameColor: { type: String, default: '' },
    usernameFont: { type: String, default: '' },
    textColor: { type: String, default: '' },
    textBold: { type: String, default: '' },
    textFont: { type: String, default: '' },

    // Presence
    status: { type: Number, default: 1, enum: [1, 2, 3, 4] }, // 1=online,2=away,3=busy,4=invisible
    lastAction: { type: Date, default: Date.now, index: true },
    currentRoomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
    ip: { type: String, default: '' },

    // DMs & notifications
    pcount: { type: Number, default: 0 }, // unread private messages counter
    naction: { type: Number, default: 0 }, // notification trigger counter

    // Settings
    privateMode: { type: Number, default: 0, enum: [0, 1, 2, 3] },
    soundPrefs: { type: String, default: '' },

    // Moderation
    isBanned: { type: Boolean, default: false },
    banExpiry: { type: Date, default: null },
    isMuted: { type: Boolean, default: false },
    muteExpiry: { type: Date, default: null },
    isKicked: { type: Boolean, default: false },
    kickExpiry: { type: Date, default: null },

    // Flags
    isBot: { type: Boolean, default: false },
    isGuest: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    verifyToken: { type: String, select: false, default: null },

    joinDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

userSchema.methods.isOnline = function () {
  const delay = Date.now() - 30000; // 30 seconds
  return this.lastAction && this.lastAction.getTime() > delay;
};

userSchema.methods.toPublicJSON = function () {
  return {
    _id: this._id,
    username: this.username,
    avatar: this.avatar,
    avatarThumb: this.avatarThumb,
    cover: this.cover,
    rank: this.rank,
    mood: this.mood,
    status: this.status,
    country: this.country,
    usernameColor: this.usernameColor,
    usernameFont: this.usernameFont,
    isBot: this.isBot,
    isOnline: this.isOnline(),
    lastAction: this.lastAction,
  };
};

userSchema.index({ rank: 1, lastAction: -1 });

export const User = mongoose.model('User', userSchema);
