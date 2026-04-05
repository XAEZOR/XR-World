import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useChatStore, usePrivateChatStore } from '../store/chatStore';
import toast from 'react-hot-toast';

let socket = null;

export const getSocket = () => socket;

export const useSocket = () => {
  const { accessToken, user } = useAuthStore();
  const {
    setRoom, setInitialMessages, appendMessage, deleteMessage, updateMessage,
    setUserList, addUser, removeUser, updateUserStatus, setTyping,
  } = useChatStore();
  const { appendPrivate } = usePrivateChatStore();
  const listenersAttached = useRef(false);

  // ── Connect / Reconnect ───────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) {
      socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
        auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });
    } else if (accessToken) {
      // If we got a new token, reconnect to authenticate
      socket.disconnect();
      socket.connect();
    }

    return () => {
      // Don't kill socket on unmount, only on explicit logout
    };
  }, [accessToken]);

  // ── Attach Listeners ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket || listenersAttached.current) return;
    listenersAttached.current = true;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.warn('⚡ Socket disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket error:', err.message);
    });

    // ── Chat events ──────────────────────────────────────────────────────
    socket.on('new_message', ({ message }) => {
      appendMessage(message);
      // Auto-scroll handled in MessageList component
    });

    socket.on('message_deleted', ({ messageId }) => {
      deleteMessage(messageId);
    });

    socket.on('message_updated', ({ messageId, likes, replies }) => {
      const updates = {};
      if (likes !== undefined) updates.likes = likes;
      if (replies !== undefined) updates.replies = replies;
      updateMessage(messageId, updates);
    });

    // ── Presence events ──────────────────────────────────────────────────
    socket.on('user_joined', ({ user: joinedUser, userList }) => {
      setUserList(userList);
    });

    socket.on('user_left', ({ userId, userList }) => {
      setUserList(userList);
    });

    socket.on('user_status_change', ({ userId, status }) => {
      updateUserStatus(userId, status);
    });

    // ── Private messages ─────────────────────────────────────────────────
    socket.on('new_private', ({ message }) => {
      appendPrivate(message);
      if (message.from._id !== user?._id) {
        toast(`💬 ${message.from.username}: ${message.content.slice(0, 50)}`, {
          duration: 4000,
          style: { background: '#27272a', color: '#fafafa' },
        });
      }
    });

    // ── Moderation events ─────────────────────────────────────────────────
    socket.on('room_action', ({ action, reason, duration, rank }) => {
      if (action === 'ban') {
        toast.error(`You have been banned. Reason: ${reason || 'No reason given'}`);
        useAuthStore.getState().logout();
      } else if (action === 'kick') {
        toast.error(`You have been kicked. Reason: ${reason || 'No reason given'}`);
        useChatStore.getState().clearRoom();
      } else if (action === 'mute') {
        toast(`🔇 You have been muted for ${duration} minutes.`, {
          style: { background: '#27272a', color: '#fbbf24' },
        });
      } else if (action === 'rank_change') {
        toast(`⭐ Your rank has been updated to ${rank}`, {
          style: { background: '#27272a', color: '#60a5fa' },
        });
      }
    });

    // ── Typing ───────────────────────────────────────────────────────────
    socket.on('user_typing', ({ userId, username, isTyping }) => {
      if (userId !== user?._id) {
        setTyping(userId, username, isTyping);
      }
    });

    return () => {
      listenersAttached.current = false;
      socket?.removeAllListeners();
    };
  }, [user]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const joinRoom = useCallback(async (roomId, password = '') => {
    return new Promise((resolve, reject) => {
      socket?.emit('join_room', { roomId, password }, (response) => {
        if (response?.error) return reject(new Error(response.error));
        setRoom(response.room);
        setInitialMessages(
          response.history,
          response.history.length === 30,
          response.history[0]?.createdAt ?? null
        );
        setUserList(response.userList);
        resolve(response);
      });
    });
  }, []);

  const sendMessage = useCallback((roomId, content, type = 'public__message', fileId = null, hasFile = false) => {
    socket?.emit('send_message', { roomId, content, type, fileId, hasFile }, (response) => {
      if (response?.error) {
        toast.error(response.error);
      }
    });
  }, []);

  const sendLike = useCallback((roomId, messageId) => {
    socket?.emit('like_message', { roomId, messageId });
  }, []);

  const sendReply = useCallback((roomId, messageId, content) => {
    socket?.emit('reply_message', { roomId, messageId, content }, (res) => {
      if (res?.error) toast.error(res.error);
    });
  }, []);

  const sendPrivate = useCallback((toUserId, content) => {
    socket?.emit('send_private', { toUserId, content }, (response) => {
      if (response?.error) toast.error(response.error);
    });
  }, []);

  const sendTyping = useCallback((roomId, isTyping) => {
    socket?.emit('typing', { roomId, isTyping });
  }, []);

  const leaveRoom = useCallback(() => {
    // Socket auto-leaves on room change
    useChatStore.getState().clearRoom();
  }, []);

  const disconnect = useCallback(() => {
    socket?.disconnect();
    socket = null;
    listenersAttached.current = false;
  }, []);

  return { socket, joinRoom, sendMessage, sendLike, sendReply, sendPrivate, sendTyping, leaveRoom, disconnect };
};
