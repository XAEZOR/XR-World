import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, publicApi } from '../api/client';

const extractError = (err, fallback) => {
  const data = err.response?.data;
  if (!data) return err.message || fallback;
  if (data.details && typeof data.details === 'object') {
    const firstKey = Object.keys(data.details)[0];
    const firstMsg = data.details[firstKey]?.[0];
    if (firstMsg) return firstMsg;
  }
  return data.error || fallback;
};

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

      clearError: () => set({ error: null }),

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.login(credentials);
          set({ user: res.data.user, accessToken: res.data.accessToken, isLoading: false, error: null });
          return res.data;
        } catch (err) {
          const msg = extractError(err, 'Login failed');
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.register(data);
          set({ user: res.data.user, accessToken: res.data.accessToken, isLoading: false, error: null });
          return res.data;
        } catch (err) {
          const msg = extractError(err, 'Registration failed');
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      logout: async () => {
        try { await authApi.logout(); } catch (_) {}
        set({ user: null, accessToken: null, error: null });
      },

      resetPassword: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.resetPassword(data);
          set({ isLoading: false, error: null });
          return res.data;
        } catch (err) {
          const msg = extractError(err, 'Password reset failed');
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

        let { accessToken } = get();

        // Silent token refresh if no token in memory but valid cookie exists
        if (!accessToken) {
          try {
            const refreshRes = await authApi.refresh();
            if (refreshRes.data?.accessToken) {
              accessToken = refreshRes.data.accessToken;
              set({ accessToken });
            }
          } catch (_) {
            return;
          }
        }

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
