import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  // Singleton document
  key: { type: String, default: 'global', unique: true },

  siteName: { type: String, default: 'AJzworld Chat' },
  domain: { type: String, default: 'http://localhost:5173' },
  logoUrl: { type: String, default: '' },
  defaultTheme: { type: String, default: 'dark' },
  timezone: { type: String, default: 'UTC' },

  // Feature toggles
  allowRegistration: { type: Boolean, default: true },
  allowGuest: { type: Boolean, default: true },
  allowGuestChat: { type: Boolean, default: true },
  guestChatRank: { type: Number, default: 0 },
  maintenanceMode: { type: Boolean, default: false },
  maintenanceRank: { type: Number, default: 8 },
  emailVerification: { type: Boolean, default: false },
  allowFont: { type: Boolean, default: true },
  allowFlag: { type: Boolean, default: true },
  allowCover: { type: Boolean, default: true },

  // Limits
  maxUsername: { type: Number, default: 20 },
  minAge: { type: Number, default: 13 },
  maxRoomPerUser: { type: Number, default: 1 },
  maxGuestPerDay: { type: Number, default: 20 },
  maxRegPerDay: { type: Number, default: 5 },
  floodLimit: { type: Number, default: 6 },
  floodWindow: { type: Number, default: 10 }, // seconds
  floodMuteDuration: { type: Number, default: 15 }, // minutes

  // Player
  defaultPlayerId: { type: mongoose.Schema.Types.ObjectId, default: null },

  // AI Content Pipeline settings
  aiPostingEnabled: { type: Boolean, default: false },
  aiMode: { type: String, enum: ['manual', 'semi', 'auto'], default: 'manual' },
  schedulerInterval: { type: String, default: '0 */3 * * *' },
  aiInterval: { type: Number, default: 180 },

  version: { type: String, default: '1.0.0' },
});

export const Setting = mongoose.model('Setting', settingSchema);
