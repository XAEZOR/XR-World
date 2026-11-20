import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { RANK_INFO, getRankInfo } from '../config/ranks.js';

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

    // ── Rank System ──────────────────────────────────────────────────────────
    // 0=Guest, 1=Newbie, 2=Member, 3=Active, 4=Contributor,
    // 5=Trusted, 6=Elite, 7=Veteran, 8=Moderator, 9=Admin, 10=SuperAdmin, 11=Owner
    rank: { type: Number, default: 1, min: 0, max: 11, index: true },

    // XP for progression within user tiers (1–7)
    xp: { type: Number, default: 0 },

    // ── Profile ───────────────────────────────────────────────────────────────
    avatar:      { type: String, default: '' },
    avatarThumb: { type: String, default: '' },
    cover:       { type: String, default: '' },
    mood:        { type: String, default: '', maxlength: 40 },
    about:       { type: String, default: '', maxlength: 900 },
    age:         { type: Number, default: 0, min: 0, max: 99 },
    gender:      { type: Number, default: 0, enum: [0, 1, 2] }, // 0=N/A,1=M,2=F
    country:     { type: String, default: 'ZZ', maxlength: 2 },
    timezone:    { type: String, default: 'UTC' },

    // ── Appearance ────────────────────────────────────────────────────────────
    theme:         { type: String, default: 'system' },
    usernameColor: { type: String, default: '' },
    usernameFont:  { type: String, default: '' },
    textColor:     { type: String, default: '' },
    textBold:      { type: String, default: '' },
    textFont:      { type: String, default: '' },
    chatBubble:    { type: String, default: 'default' },
    equippedBadge: { type: String, default: '' },
    rankEffect:    { type: String, default: '' },

    // ── Presence ──────────────────────────────────────────────────────────────
    status:       { type: Number, default: 1, enum: [1, 2, 3, 4] }, // 1=online,2=away,3=busy,4=invisible
    lastAction:   { type: Date, default: Date.now, index: true },
    currentRoomId:{ type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
    ip:           { type: String, default: '' },

    // ── DMs & notifications ───────────────────────────────────────────────────
    pcount:  { type: Number, default: 0 }, // unread private messages
    naction: { type: Number, default: 0 }, // unread notification counter

    ignoredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // ── Settings ──────────────────────────────────────────────────────────────
    privateMode: { type: Number, default: 0, enum: [0, 1, 2, 3] },
    soundPrefs:  { type: String, default: '' },

    // ── Moderation ────────────────────────────────────────────────────────────
    isBanned:   { type: Boolean, default: false },
    banExpiry:  { type: Date, default: null },
    isMuted:    { type: Boolean, default: false },
    muteExpiry: { type: Date, default: null },
    isKicked:   { type: Boolean, default: false },
    kickExpiry: { type: Date, default: null },

    // ── Flags ─────────────────────────────────────────────────────────────────
    isBot:      { type: Boolean, default: false },
    isGuest:    { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    verifyToken:{ type: String, select: false, default: null },

    joinDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// ── Hash password before save ─────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

userSchema.methods.isOnline = function () {
  const delay = Date.now() - 45000; // 45 seconds
  return this.lastAction && this.lastAction.getTime() > delay;
};

userSchema.methods.getRankInfo = function () {
  return getRankInfo(this.rank);
};

// ── toPublicJSON — safe fields for client ─────────────────────────────────────
userSchema.methods.toPublicJSON = function () {
  const info = getRankInfo(this.rank);
  return {
    _id:           this._id,
    username:      this.username,
    avatar:        this.avatar,
    avatarThumb:   this.avatarThumb,
    cover:         this.cover,
    rank:          this.rank,
    rankLabel:     info.label,
    rankEmoji:     info.emoji,
    rankColor:     info.color,
    xp:            this.xp,
    mood:          this.mood,
    about:         this.about,
    age:           this.age,
    gender:        this.gender,
    country:       this.country,
    timezone:      this.timezone,
    status:        this.status,
    usernameColor: this.usernameColor || info.color,
    usernameFont:  this.usernameFont,
    chatBubble:    this.chatBubble || 'default',
    equippedBadge: this.equippedBadge || '',
    rankEffect:    this.rankEffect || '',
    isBot:         this.isBot,
    isVerified:    this.isVerified,
    isOnline:      this.isOnline(),
    lastAction:    this.lastAction,
    joinDate:      this.joinDate,
    pcount:        this.pcount,
    naction:       this.naction,
  };
};

userSchema.index({ rank: 1, lastAction: -1 });
userSchema.index({ xp: -1 });

export const User = mongoose.model('User', userSchema);
