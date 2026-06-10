import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, publicApi } from '../api/client';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: false,
      error: null,
      maintenanceMode: false,

      setMaintenanceMode: (status) => set({ maintenanceMode: status }),

      setAccessToken: (accessToken) => set({ accessToken }),

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.login(credentials);
          set({ user: res.data.user, accessToken: res.data.accessToken, isLoading: false });
          return res.data;
        } catch (err) {
          const msg = err.response?.data?.error || 'Login failed';
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.register(data);
          set({ user: res.data.user, accessToken: res.data.accessToken, isLoading: false });
          return res.data;
        } catch (err) {
          const msg = err.response?.data?.error || 'Registration failed';
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      logout: async () => {
        try { await authApi.logout(); } catch (_) {}
        set({ user: null, accessToken: null });
      },

      resetPassword: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.resetPassword(data);
          set({ isLoading: false });
          return res.data;
        } catch (err) {
          const msg = err.response?.data?.error || 'Password reset failed';
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      updateUser: (updates) =>
        set((s) => ({ user: s.user ? { ...s.user, ...updates } : s.user })),

      hydrate: async () => {
        try {
          const pubRes = await publicApi.getSettings();
          set({ maintenanceMode: pubRes.data.maintenanceMode });
        } catch (err) {}

        const { accessToken } = get();
        if (!accessToken) return;
        try {
          const res = await authApi.getMe();
          set({ user: res.data.user });
        } catch {
          set({ user: null, accessToken: null });
        }
      },
    }),
    {
      name: 'ajzworld-auth',
      partialize: (s) => ({ accessToken: s.accessToken, user: s.user }),
    }
  )
);
