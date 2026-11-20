import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// In dev: Vite proxies /api → localhost:5000 (see vite.config.js)
// In prod (Vercel): VITE_API_URL = (render url)
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 30000,
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// Auto-refresh on 401 TOKEN_EXPIRED
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (
      err.response?.status === 401 &&
      err.response?.data?.code === 'TOKEN_EXPIRED' &&
      !original._retry
    ) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(api(original));
            },
            reject,
          });
        });
      }

      isRefreshing = true;
      try {
        const res = await axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const { accessToken } = res.data;
        useAuthStore.getState().setAccessToken(accessToken);
        processQueue(null, accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr);
        useAuthStore.getState().logout();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// ─── Typed API calls ─────────────────────────────────────────────────────────

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: () => axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const publicApi = {
  getSettings: () => api.get('/auth/settings/public'),
};

export const roomApi = {
  list: () => api.get('/rooms'),
  get: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.patch(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

export const chatApi = {
  history: (roomId, params) => api.get(`/chat/${roomId}/history`, { params }),
  delete: (messageId) => api.delete(`/chat/${messageId}`),
  uploadImage: (formData) => api.post('/chat/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const userApi = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.patch('/users/me', data),
  updateUsername: (username) => api.patch('/users/me/username', { username }),
  uploadAvatar: (formData) => api.post('/users/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadCover: (formData) => api.post('/users/me/cover', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (currentPassword, newPassword) => api.patch('/users/me/password', { currentPassword, newPassword }),
  updateEmail: (email, password) => api.patch('/users/me/email', { email, password }),
  deleteAccount: (password) => api.delete('/users/me', { data: { password } }),
  getOnlineUsers: () => api.get('/users/online'),
  getIgnores: () => api.get('/users/me/ignores'),
  addIgnore: (targetId) => api.post('/users/me/ignores', { targetId }),
  removeIgnore: (targetId) => api.delete(`/users/me/ignores/${targetId}`),
};

export const adminApi = {
  getUsers: (params) => api.get('/admin/users', { params }),
  setRank: (id, rank) => api.patch(`/admin/users/${id}/rank`, { rank }),
  ban: (id, data) => api.post(`/admin/users/${id}/ban`, data),
  unban: (id) => api.post(`/admin/users/${id}/unban`),
  kick: (id, data) => api.post(`/admin/users/${id}/kick`, data),
  mute: (id, data) => api.post(`/admin/users/${id}/mute`, data),
  getReports: () => api.get('/admin/reports'),
  updateReport: (id, data) => api.patch(`/admin/reports/${id}`, data),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.patch('/admin/settings', data),
  updateUserProfile: (id, data) => api.patch(`/admin/users/${id}`, data),
  uploadAvatar: (id, formData) => api.post(`/admin/users/${id}/avatar`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadCover: (id, formData) => api.post(`/admin/users/${id}/cover`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const newsApi = {
  getFeed: (page = 1) => api.get('/news', { params: { page } }),
  createPost: (formData) => api.post('/news', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  toggleLike: (id) => api.post(`/news/${id}/like`),
  addReply: (id, content) => api.post(`/news/${id}/reply`, { content }),
  deletePost: (id) => api.delete(`/news/${id}`),
};

export const privateApi = {
  getInbox: () => api.get('/private/inbox'),
  getConversation: (userId, page = 1) => api.get(`/private/${userId}`, { params: { page } }),
  sendMessage: (userId, content) => api.post(`/private/${userId}`, { content }),
  uploadImage: (formData) => api.post('/private/upload/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const friendApi = {
  sendRequest: (userId) => api.post(`/users/${userId}/friend`),
  respond: (targetId, action) => api.patch('/users/me/friend-respond', { targetId, action }),
  removeFriend: (userId) => api.delete(`/users/${userId}/friend`),
  getFriends: () => api.get('/users/me/friends'),
  getRequests: () => api.get('/users/me/friend-requests'),
  getStatus: (userId) => api.get(`/users/${userId}/friend-status`),
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const videoApi = {
  getVideos: (filter = 'latest', page = 1, limit = 10) =>
    api.get('/videos', { params: { filter, page, limit } }),
  list: (params = {}) => {
    if (typeof params === 'string') {
      return api.get('/videos', { params: { filter: params, page: 1, limit: 10 } });
    }
    const { filter = 'latest', page = 1, limit = 10 } = params;
    return api.get('/videos', { params: { filter, page, limit } });
  },
  upload: (formData, onProgress) =>
    api.post('/videos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    }),
  toggleLike: (id) => api.post(`/videos/${id}/like`),
  addComment: (id, content) => api.post(`/videos/${id}/comment`, { content }),
  incrementView: (id) => api.post(`/videos/${id}/view`),
  deleteVideo: (id) => api.delete(`/videos/${id}`),
};

export const aiAdminApi = {
  getStatus: () => api.get('/admin/ai/status'),
  getQueue: () => api.get('/admin/ai/queue'),
  getFailed: () => api.get('/admin/ai/failed'),
  getAgents: () => api.get('/admin/ai/agents'),
  getSettings: () => api.get('/admin/ai/settings'),
  updateSettings: (data) => api.patch('/admin/ai/settings', data),
  approve: (id) => api.post(`/admin/ai/approve/${id}`),
  reject: (id) => api.post(`/admin/ai/reject/${id}`),
  publish: (id) => api.post(`/admin/ai/publish/${id}`),
  regenerate: (id) => api.post(`/admin/ai/regenerate/${id}`),
  trigger: () => api.post('/admin/ai/trigger'),
};

export const xarvisApi = {
  chat: (messages) => api.post('/xarvis/chat', { messages }),
};
