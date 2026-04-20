import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useChatStore = create(
  persist(
    (set, get) => ({
      currentRoom: null,
      messages: [],
      userList: [],
      offlineUserList: [], // recently active users not currently in socket room
      isLoadingHistory: false,
      hasMoreHistory: true,
      historyOldestCursor: null,
      typingUsers: {},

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
          if (s.messages.some((m) => m._id === msg._id)) return {};
          return { messages: [...s.messages, msg] };
        }),

      deleteMessage: (messageId) =>
        set((s) => ({ messages: s.messages.filter((m) => m._id !== messageId) })),

      updateMessage: (messageId, updates) =>
        set((s) => ({
          messages: s.messages.map((m) => (m._id === messageId ? { ...m, ...updates } : m)),
        })),

      setUserList: (userList) => set({ userList }),
      setOfflineUserList: (list) => set({ offlineUserList: list || [] }),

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

      setTyping: (userId, username, isTyping) =>
        set((s) => {
          const typing = { ...s.typingUsers };
          if (isTyping) {
            if (typing[userId]?.timeout) clearTimeout(typing[userId].timeout);
            const timeout = setTimeout(() => useChatStore.getState().clearTyping(userId), 3000);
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
        set({ currentRoom: null, messages: [], userList: [], offlineUserList: [], typingUsers: {} }),
    }),
    {
      name: 'chat-store-persist',
      partialize: (state) => ({ currentRoom: state.currentRoom }),
    }
  )
);

// ─── Private Messages Store ───────────────────────────────────────────────────
export const usePrivateChatStore = create((set) => ({
  conversations: {}, // partnerId → { messages: [], unread: 0 }
  activeConvId: null,
  privateTyping: {},
  totalUnread: 0,

  setActiveConv: (userId) => set({ activeConvId: userId }),

  // FIXED: requires myUserId so we can correctly identify the partner
  appendPrivate: (msg, myUserId) => {
    const fromId = (msg.from?._id || msg.from)?.toString();
    const toId   = (msg.to?._id   || msg.to  )?.toString();
    // Partner is whoever is NOT me
    const partnerId = fromId === myUserId ? toId : fromId;
    if (!partnerId) return;

    set((s) => {
      const conv = s.conversations[partnerId] || { messages: [], unread: 0 };
      // Deduplicate by _id
      if (conv.messages.some((m) => m._id?.toString() === msg._id?.toString())) return {};
      const isActive = s.activeConvId === partnerId;
      const newConv = {
        messages: [...conv.messages, msg],
        unread: isActive ? 0 : conv.unread + 1,
      };
      const conversations = { ...s.conversations, [partnerId]: newConv };
      const totalUnread = Object.values(conversations).reduce((n, c) => n + c.unread, 0);
      return { conversations, totalUnread };
    });
  },

  setConversationMessages: (partnerId, messages) =>
    set((s) => {
      const conversations = {
        ...s.conversations,
        [partnerId]: { messages, unread: 0 },
      };
      const totalUnread = Object.values(conversations).reduce((n, c) => n + c.unread, 0);
      return { conversations, totalUnread };
    }),

  markConvRead: (partnerId) =>
    set((s) => {
      const conv = s.conversations[partnerId];
      if (!conv || conv.unread === 0) return {};
      const conversations = { ...s.conversations, [partnerId]: { ...conv, unread: 0 } };
      const totalUnread = Object.values(conversations).reduce((n, c) => n + c.unread, 0);
      return { conversations, totalUnread };
    }),

  setPrivateTyping: (fromUserId, username) =>
    set((s) => ({ privateTyping: { ...s.privateTyping, [fromUserId]: username } })),

  clearPrivateTyping: (fromUserId) =>
    set((s) => {
      const t = { ...s.privateTyping };
      delete t[fromUserId];
      return { privateTyping: t };
    }),
}));
