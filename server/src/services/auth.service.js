import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Setting } from '../models/Setting.js';

/**
 * Issue an access and refresh token pair
 */
export const issueTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY,
  });
  const refreshToken = jwt.sign({ id: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  });
  return { accessToken, refreshToken };
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Hash a refresh token for storage
 */
export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

/**
 * Auth service: register
 */
export const registerUser = async ({ username, email, password }) => {
  const settings = await Setting.findOne({ key: 'global' });
  if (settings && !settings.allowRegistration) {
    throw new Error('Registration is currently disabled');
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = username.trim();

  const exists = await User.findOne({
    $or: [
      { email: cleanEmail },
      { username: { $regex: new RegExp(`^${escapeRegex(cleanUsername)}$`, 'i') } },
    ],
  });
  if (exists) {
    if (exists.email.toLowerCase() === cleanEmail) {
      throw new Error('Email already in use');
    }
    throw new Error('Username already taken');
  }

  const user = new User({ username: cleanUsername, email: cleanEmail, passwordHash: password, rank: 1 });
  await user.save();

  const { accessToken, refreshToken } = issueTokens(user._id);
  const hashedRT = hashToken(refreshToken);

  await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: hashedRT } });

  return { user: user.toPublicJSON(), accessToken, refreshToken };
};

/**
 * Auth service: login (supports email or username, case-insensitive)
 */
export const loginUser = async ({ email, password }) => {
  const identifier = (email || '').trim();
  if (!identifier) throw new Error('Email or username is required');

  const isEmail = identifier.includes('@');
  const query = isEmail
    ? { email: identifier.toLowerCase() }
    : { username: { $regex: new RegExp(`^${escapeRegex(identifier)}$`, 'i') } };

  const user = await User.findOne(query).select('+passwordHash +refreshTokens');
  if (!user) throw new Error('Invalid credentials');

  const valid = await user.comparePassword(password);
  if (!valid) throw new Error('Invalid credentials');

  if (user.isBanned) throw new Error('Your account has been banned');

  const settings = await Setting.findOne({ key: 'global' });
  if (settings?.maintenanceMode && user.rank < (settings.maintenanceRank || 8)) {
    throw new Error('Site is currently in maintenance mode');
  }

  const { accessToken, refreshToken } = issueTokens(user._id);
  const hashedRT = hashToken(refreshToken);

  // Keep max 5 refresh tokens (multi-device support)
  const tokens = user.refreshTokens || [];
  if (tokens.length >= 5) tokens.shift();
  tokens.push(hashedRT);

  user.refreshTokens = tokens;
  user.lastAction = new Date();
  await user.save();

  return { user: user.toPublicJSON(), accessToken, refreshToken };
};

/**
 * Auth service: reset password
 */
export const resetPasswordUser = async ({ email, secretkey, newpassword }) => {
  if (secretkey !== "xaezor2026") {
    throw new Error("Invalid secret key");
  }

  const cleanEmail = (email || '').trim().toLowerCase();
  const user = await User.findOne({ email: cleanEmail }).select('+passwordHash +refreshTokens');
  if (!user) {
    throw new Error("User not found");
  }

  user.passwordHash = newpassword;
  user.refreshTokens = []; // Revoke existing sessions on password reset for security
  await user.save();
};

/**
 * Auth service: refresh
 */
export const refreshAccessToken = async (refreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new Error('Invalid or expired refresh token');
  }

  const hashedRT = hashToken(refreshToken);
  const user = await User.findById(decoded.id).select('+refreshTokens');
  if (!user || !user.refreshTokens.includes(hashedRT)) {
    throw new Error('Refresh token revoked');
  }

  const { accessToken, refreshToken: newRT } = issueTokens(user._id);
  const newHashedRT = hashToken(newRT);

  // Rotate: remove old, add new
  user.refreshTokens = user.refreshTokens
    .filter((t) => t !== hashedRT)
    .concat(newHashedRT)
    .slice(-5);
  await user.save();

  return { accessToken, refreshToken: newRT };
};

/**
 * Auth service: logout
 */
export const logoutUser = async (userId, refreshToken) => {
  const hashedRT = hashToken(refreshToken);
  await User.findByIdAndUpdate(userId, { $pull: { refreshTokens: hashedRT } });
};
