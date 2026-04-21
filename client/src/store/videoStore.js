import { create } from 'zustand';

export const useVideoStore = create((set, get) => ({
  // State
  videos: [],
  activeIndex: 0,
  isMuted: true,
  autoplay: true,
  filter: 'latest',
  loading: false,
  hasMore: true,
  page: 1,

  // Actions
  setVideos: (videos) => set({ videos }),
  appendVideos: (more) => set((s) => ({ videos: [...s.videos, ...more] })),
  setActiveIndex: (i) => set({ activeIndex: i }),
  setLoading: (loading) => set({ loading }),
  setHasMore: (hasMore) => set({ hasMore }),
  setPage: (page) => set({ page }),

  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
  toggleAutoplay: () => set((s) => ({ autoplay: !s.autoplay })),

  setFilter: (filter) => set({ filter, videos: [], page: 1, hasMore: true, activeIndex: 0 }),

  // Update a single video's like data after toggling
  updateVideoLikes: (id, likes, likesCount) =>
    set((s) => ({
      videos: s.videos.map((v) => (v._id === id ? { ...v, likes, likesCount } : v)),
    })),

  // Update a single video's comments
  updateVideoComments: (id, comments, commentsCount) =>
    set((s) => ({
      videos: s.videos.map((v) => (v._id === id ? { ...v, comments, commentsCount } : v)),
    })),

  // Remove a video (after delete)
  removeVideo: (id) =>
    set((s) => ({
      videos: s.videos.filter((v) => v._id !== id),
      activeIndex: Math.max(0, s.activeIndex - 1),
    })),
}));
