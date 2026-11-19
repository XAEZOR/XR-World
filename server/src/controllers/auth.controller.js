import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  resetPasswordUser,
} from '../services/auth.service.js';
import { env } from '../config/env.js';
import { Setting } from '../models/Setting.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
};

export const register = async (req, res) => {
  try {
    const { user, accessToken, refreshToken } = await registerUser(req.validated);
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.status(201).json({ user, accessToken });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.validated);
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.json({ user, accessToken });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    await resetPasswordUser(req.validated);
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: 'No refresh token' });

  try {
    const { accessToken, refreshToken } = await refreshAccessToken(token);
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.json({ accessToken });
  } catch (err) {
    res.clearCookie('refreshToken', { ...COOKIE_OPTIONS, maxAge: 0 });
    res.status(401).json({ error: err.message });
  }
};

export const logout = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token && req.user) {
    await logoutUser(req.user._id, token);
  }
  res.clearCookie('refreshToken', { ...COOKIE_OPTIONS, maxAge: 0 });
  res.json({ message: 'Logged out' });
};

export const getMe = async (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
};

export const getPublicSettings = async (req, res) => {
  const settings = await Setting.findOne({ key: 'global' });
  res.json({ maintenanceMode: settings?.maintenanceMode || false });
};
