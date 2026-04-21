import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'dark', // 'light', 'dark', 'messenger'
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'xrworld-theme-storage',
    }
  )
);
