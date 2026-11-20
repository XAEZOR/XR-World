import { useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useChatStore, usePrivateChatStore } from '../store/chatStore';
import { useNotificationStore } from '../store/notificationStore';
import toast from 'react-hot-toast';

// ── Module-level singleton ────────────────────────────────────────────────────
let socket = null;
let privateTypingTimers = {}; // fromUserId → timer
let mountCount = 0; // Prevent multiple listener attachments

export const getSocket = () => socket;

// ── Sound helper ─────────────────────────────────────────────────────────────
let notifAudio = null;
function playNotifSound() {
  try {
    if (!notifAudio) notifAudio = new Audio('/sounds/notif.mp3');
    notifAudio.currentTime = 0;
    notifAudio.volume = 0.5;
    notifAudio.play().catch(() => {});
  } catch (_) {}
}

// ── Create socket singleton ───────────────────────────────────────────────────
function getOrCreateSocket(token) {
  if (!socket) {
    socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  } else if (token !== undefined && socket.auth?.token !== token) {
    socket.auth = { token };
  }
  return socket;
}

// ── Keep socket auth in sync with authStore token changes ──────────────────────
useAuthStore.subscribe((state, prevState) => {
  if (state.accessToken !== prevState?.accessToken) {
    const sock = getOrCreateSocket(state.accessToken);
    sock.auth = { token: state.accessToken };
    if (sock.connected) {
      sock.emit('authenticate', { token: state.accessToken });
      sock.disconnect().connect();
    } else if (state.accessToken) {
      sock.connect();
    }
  }
});

export const useSocket = () => {
  const { accessToken, user } = useAuthStore();
  const {
    setRoom, setInitialMessages, appendMessage, deleteMessage, updateMessage,
    setUserList, updateUserStatus, setTyping,
  } = useChatStore();
  const { appendPrivate, setPrivateTyping, clearPrivateTyping } = usePrivateChatStore();
  const { addNotification, setNotifications } = useNotificationStore();

  // ── Connect & keep auth in sync ───────────────────────────────────────────
  useEffect(() => {
    const sock = getOrCreateSocket(accessToken);
    if (sock.auth?.token !== accessToken) {
      sock.auth = { token: accessToken };
      if (sock.connected) {
        sock.emit('authenticate', { token: accessToken });
        sock.disconnect().connect();
      } else {
        sock.connect();
      }
    } else if (!sock.connected) {
      sock.connect();
    }
    return () => {};
  }, [accessToken]);

  // ── Attach / re-attach event listeners ───────────────────────────────────
  // KEY FIX: Using named functions so cleanup removes exactly these handlers,
  // preventing the StrictMode ghost-listener bug.
  useEffect(() => {
    mountCount++;
    const sock = getOrCreateSocket(accessToken);

    // ── Connection ────────────────────────────────────────────────────────
    const onConnect = () => {
      console.log('✅ Socket connected:', sock.id);
      // AUTO-REJOIN: If user was in a room before disconnect, re-join it
      const { currentRoom } = useChatStore.getState();
      if (currentRoom) {
        sock.emit('join_room', { roomId: currentRoom._id, password: '' }, (resp) => {
          if (!resp?.error) {
            useChatStore.getState().setInitialMessages(
              resp.history,
              resp.history.length === 30,
              resp.history[0]?.createdAt ?? null
            );
            useChatStore.getState().setUserList(resp.userList);
          }
        });
      }
    };

    const onDisconnect = (reason) => {
      console.warn('⚡ Socket disconnected:', reason);
    };

    const onConnectError = (err) => {
      console.error('Socket connect error:', err.message);
    };

    // ── Room / Chat events ────────────────────────────────────────────────
    const onNewMessage = ({ message }) => {
      appendMessage(message);
    };

    const onMessageDeleted = ({ messageId }) => {
      deleteMessage(messageId);
    };

    const onMessageUpdated = ({ messageId, likes, replies }) => {
      const updates = {};
      if (likes !== undefined) updates.likes = likes;
      if (replies !== undefined) updates.replies = replies;
      updateMessage(messageId, updates);
    };

    // ── Presence events ───────────────────────────────────────────────────
    const onUserJoined = ({ userList }) => setUserList(userList);
    const onUserLeft   = ({ userList }) => setUserList(userList);
    const onUserStatusChange = ({ userId, status }) => updateUserStatus(userId, status);

    // ── Private messages ──────────────────────────────────────────────────
    const onNewPrivate = ({ message }) => {
      // Pass myId so the store can correctly key by partner
      appendPrivate(message, user?._id?.toString());
      const fromId = (message.from?._id || message.from)?.toString();
      if (fromId !== user?._id?.toString()) {
        playNotifSound();
        toast(`💬 ${message.from?.username || 'Someone'}: ${message.content?.slice(0, 50) || '📷 Image'}`, {
          duration: 4000,
          style: { background: '#27272a', color: '#fafafa', borderLeft: '3px solid #6366f1' },
        });
      }
    };

    // ── Private typing ────────────────────────────────────────────────────
    const onPrivateTyping = ({ fromUserId, username, isTyping }) => {
      if (fromUserId === user?._id) return;
      clearTimeout(privateTypingTimers[fromUserId]);
      if (isTyping) {
        setPrivateTyping(fromUserId, username);
        privateTypingTimers[fromUserId] = setTimeout(() => {
          clearPrivateTyping(fromUserId);
        }, 3500);
      } else {
        clearPrivateTyping(fromUserId);
      }
    };

    // ── Notifications ─────────────────────────────────────────────────────
    const onNewNotification = (notification) => {
      addNotification(notification);
      playNotifSound();
      const labels = {
        friend_request: '👤 Friend request received',
        friend_accepted: '✅ Friend request accepted',
        private_message: '💬 New private message',
        mention: '🔔 You were mentioned',
        rank_change: '⭐ Your rank changed',
        ban: '🚫 You have been banned',
        mute: '🔇 You have been muted',
      };
      toast(labels[notification.type] || '🔔 New notification', {
        duration: 4000,
        style: { background: '#27272a', color: '#fafafa', border: '1px solid #3f3f46' },
      });
    };

    // ── Moderation ────────────────────────────────────────────────────────
    const onRoomAction = ({ action, reason, duration, rank }) => {
      if (action === 'ban') {
        toast.error(`You have been banned. Reason: ${reason || 'No reason given'}`);
        useAuthStore.getState().logout();
      } else if (action === 'kick') {
        toast.error(`You have been kicked. Reason: ${reason || 'No reason given'}`);
        useChatStore.getState().clearRoom();
      } else if (action === 'mute') {
        toast(`🔇 Muted for ${duration} minutes.`, {
          style: { background: '#27272a', color: '#fbbf24' },
        });
      } else if (action === 'rank_change') {
        toast(`⭐ Rank updated to ${rank}`, {
          style: { background: '#27272a', color: '#60a5fa' },
        });
      }
    };

    const onUserTyping = ({ userId, username, isTyping }) => {
      if (userId !== user?._id?.toString()) {
        setTyping(userId, username, isTyping);
      }
    };

    const onMaintenanceToggle = ({ maintenanceMode }) => {
      useAuthStore.getState().setMaintenanceMode(maintenanceMode);
    };

    // ── Register all ──────────────────────────────────────────────────────
    if (mountCount === 1) {
      sock.on('connect',              onConnect);
      sock.on('disconnect',           onDisconnect);
      sock.on('connect_error',        onConnectError);
      sock.on('new_message',          onNewMessage);
      sock.on('message_deleted',      onMessageDeleted);
      sock.on('message_updated',      onMessageUpdated);
      sock.on('user_joined',          onUserJoined);
      sock.on('user_left',            onUserLeft);
      sock.on('user_status_change',   onUserStatusChange);
      sock.on('new_private',          onNewPrivate);
      sock.on('private_typing',       onPrivateTyping);
      sock.on('new_notification',     onNewNotification);
      sock.on('room_action',          onRoomAction);
      sock.on('user_typing',          onUserTyping);
      sock.on('maintenance_toggle',   onMaintenanceToggle);
    }

    // ── Cleanup: remove exactly these handlers ────────────────────────────
    return () => {
      mountCount--;
      if (mountCount === 0) {
        sock.off('connect',              onConnect);
        sock.off('disconnect',           onDisconnect);
        sock.off('connect_error',        onConnectError);
        sock.off('new_message',          onNewMessage);
        sock.off('message_deleted',      onMessageDeleted);
        sock.off('message_updated',      onMessageUpdated);
        sock.off('user_joined',          onUserJoined);
        sock.off('user_left',            onUserLeft);
        sock.off('user_status_change',   onUserStatusChange);
        sock.off('new_private',          onNewPrivate);
        sock.off('private_typing',       onPrivateTyping);
        sock.off('new_notification',     onNewNotification);
        sock.off('room_action',          onRoomAction);
        sock.off('user_typing',          onUserTyping);
        sock.off('maintenance_toggle',   onMaintenanceToggle);
      }
    };
  }, [user?._id, accessToken]);

  // ── Action callbacks ──────────────────────────────────────────────────────
  const joinRoom = useCallback(async (roomId, password = '') => {
    return new Promise((resolve, reject) => {
      if (!socket || !socket.connected) {
        return reject(new Error('Connecting to server... Please try again.'));
      }
      socket.emit('join_room', { roomId, password }, (response) => {
        if (response?.error) return reject(new Error(response.error));
        useChatStore.getState().setRoom(response.room);
        useChatStore.getState().setInitialMessages(
          response.history,
          response.history.length === 30,
          response.history[0]?.createdAt ?? null
        );
        useChatStore.getState().setUserList(response.userList);
        useChatStore.getState().setOfflineUserList(response.recentOffline || []);
        resolve(response);
      });
    });
  }, []);

  const sendMessage = useCallback((roomId, content, type = 'public__message', fileId = null, hasFile = false) => {
    if (!socket || !socket.connected) {
      toast.error('Connecting to chat server... Please wait a moment.');
      return;
    }
    socket.emit('send_message', { roomId, content, type, fileId, hasFile }, (response) => {
      if (response?.error) toast.error(response.error);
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

  const sendPrivate = useCallback((toUserId, content, fileId = null, hasFile = false) => {
    socket?.emit('send_private', { toUserId, content, fileId, hasFile }, (response) => {
      if (response?.error) {
        toast.error(response.error);
      } else if (response?.message) {
        // Immediately add OUR sent message to the store (keyed by partner = toUserId)
        usePrivateChatStore.getState().appendPrivate(response.message, user?._id?.toString());
      }
    });
  }, [user?._id]);

  const sendPrivateTyping = useCallback((toUserId, isTyping) => {
    socket?.emit('private_typing', { toUserId, isTyping });
  }, []);

  const sendTyping = useCallback((roomId, isTyping) => {
    socket?.emit('typing', { roomId, isTyping });
  }, []);

  const leaveRoom = useCallback(() => {
    useChatStore.getState().clearRoom();
  }, []);

  const disconnect = useCallback(() => {
    socket?.disconnect();
    socket = null;
  }, []);

  return {
    socket, joinRoom, sendMessage, sendLike, sendReply,
    sendPrivate, sendPrivateTyping, sendTyping, leaveRoom, disconnect,
  };
};
