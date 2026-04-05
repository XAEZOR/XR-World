import { create } from 'zustand';

export const useChatStore = create((set, get) => ({
  // Current room
  currentRoom: null,
  messages: [],
  userList: [],
  isLoadingHistory: false,
  hasMoreHistory: true,
  historyOldestCursor: null, // ISO date of oldest loaded message

  // Typing indicators
  typingUsers: {}, // userId → { username, timeout }

  setRoom: (room) =>
    set({ currentRoom: room, messages: [], userList: [], hasMoreHistory: true, historyOldestCursor: null }),

  setInitialMessages: (messages, hasMore, cursor) =>
    set({ messages, hasMoreHistory: hasMore, historyOldestCursor: cursor, isLoadingHistory: false }),

  prependHistory: (older, hasMore, cursor) =>
    set((s) => ({
      messages: [...older, ...s.messages],
      hasMoreHistory: hasMore,
      historyOldestCursor: cursor,
      isLoadingHistory: false,
    })),

  appendMessage: (msg) =>
    set((s) => {
      // Dedup by _id
      if (s.messages.some((m) => m._id === msg._id)) return {};
      return { messages: [...s.messages, msg] };
    }),

  deleteMessage: (messageId) =>
    set((s) => ({
      messages: s.messages.filter((m) => m._id !== messageId),
    })),

  updateMessage: (messageId, updates) =>
    set((s) => ({
      messages: s.messages.map((m) => (m._id === messageId ? { ...m, ...updates } : m)),
    })),

  setUserList: (userList) => set({ userList }),

  addUser: (user) =>
    set((s) => ({
      userList: s.userList.some((u) => u.userId === user.userId)
        ? s.userList
        : [...s.userList, user],
    })),

  removeUser: (userId) =>
    set((s) => ({ userList: s.userList.filter((u) => u.userId !== userId) })),

  updateUserStatus: (userId, status) =>
    set((s) => ({
      userList: s.userList.map((u) => (u.userId === userId ? { ...u, status } : u)),
    })),

  // Typing
  setTyping: (userId, username, isTyping) =>
    set((s) => {
      const typing = { ...s.typingUsers };
      if (isTyping) {
        if (typing[userId]?.timeout) clearTimeout(typing[userId].timeout);
        const timeout = setTimeout(() => {
          useChatStore.getState().clearTyping(userId);
        }, 3000);
        typing[userId] = { username, timeout };
      } else {
        if (typing[userId]?.timeout) clearTimeout(typing[userId].timeout);
        delete typing[userId];
      }
      return { typingUsers: typing };
    }),

  clearTyping: (userId) =>
    set((s) => {
      const typing = { ...s.typingUsers };
      delete typing[userId];
      return { typingUsers: typing };
    }),

  clearRoom: () =>
    set({ currentRoom: null, messages: [], userList: [], typingUsers: {} }),
}));

// ─── Private Messages Store ───────────────────────────────────────────────────
export const usePrivateChatStore = create((set) => ({
  conversations: {}, // userId → { messages: [], unread: 0 }
  activeConvId: null,

  setActiveConv: (userId) => set({ activeConvId: userId }),

  appendPrivate: (msg) => {
    const otherId = msg.from._id === msg.to ? msg.from._id : msg.to;
    set((s) => {
      const conv = s.conversations[otherId] || { messages: [], unread: 0 };
      return {
        conversations: {
          ...s.conversations,
          [otherId]: {
            messages: [...conv.messages, msg],
            unread: s.activeConvId === otherId ? 0 : conv.unread + 1,
          },
        },
      };
    });
  },
}));
