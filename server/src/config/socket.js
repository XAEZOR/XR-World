import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Room } from '../models/Room.js';
import { Message } from '../models/Message.js';
import { Setting } from '../models/Setting.js';

// ─── In-memory presence store ────────────────────────────────────────────────
// roomId (string) → Map<socketId, {userId, username, rank, avatar, ...}>
const roomPresence = new Map();
// userId (string) → Set<socketId>
const userSockets = new Map();

export const getRoomPresence = (roomId) =>
  [...(roomPresence.get(roomId)?.values() || [])];

export const getUserSocketIds = (userId) =>
  [...(userSockets.get(userId.toString()) || [])];

// ─── Flood protection ─────────────────────────────────────────────────────────
// userId → timestamp[]
const floodMap = new Map();
const FLOOD_LIMIT = 6;
const FLOOD_WINDOW_MS = 10_000;

function isFlooding(userId) {
  const now = Date.now();
  const timestamps = (floodMap.get(userId) || []).filter((t) => now - t < FLOOD_WINDOW_MS);
  timestamps.push(now);
  floodMap.set(userId, timestamps);
  return timestamps.length > FLOOD_LIMIT;
}

// ─── Sanitize message content ─────────────────────────────────────────────────
import xss from 'xss';
function sanitize(text) {
  return xss(text, { whiteList: {}, stripIgnoreTag: true }).slice(0, 5000);
}

// ─── Socket.IO Initializer ────────────────────────────────────────────────────
export const initSocket = (io) => {
  // JWT authentication handshake
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        // Allow guest connections with limited capability
        socket.user = null;
        return next();
      }
      const decoded = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(decoded.id).select(
        'username avatar avatarThumb rank status usernameColor usernameFont country gender isBot isBanned rank'
      );
      if (!user || user.isBanned) return next(new Error('Unauthorized'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    let user = socket.user;

    const getUser = () => socket.user || user;

    // Track user → socket mapping
    if (user) {
      if (!userSockets.has(user._id.toString())) {
        userSockets.set(user._id.toString(), new Set());
      }
      userSockets.get(user._id.toString()).add(socket.id);

      // Update last action
      await User.findByIdAndUpdate(user._id, { lastAction: new Date() });
    }

    // ── HOT RE-AUTHENTICATION ─────────────────────────────────────────────
    socket.on('authenticate', async ({ token } = {}, callback = () => {}) => {
      try {
        if (!token) {
          const current = getUser();
          if (current && userSockets.has(current._id.toString())) {
            userSockets.get(current._id.toString()).delete(socket.id);
          }
          user = null;
          socket.user = null;
          return callback({ success: true, guest: true });
        }
        const decoded = jwt.verify(token, env.JWT_SECRET);
        const authedUser = await User.findById(decoded.id).select(
          'username avatar avatarThumb rank status usernameColor usernameFont country gender isBot isBanned rank'
        );
        if (!authedUser || authedUser.isBanned) {
          return callback({ error: 'Unauthorized' });
        }
        user = authedUser;
        socket.user = authedUser;
        if (!userSockets.has(authedUser._id.toString())) {
          userSockets.set(authedUser._id.toString(), new Set());
        }
        userSockets.get(authedUser._id.toString()).add(socket.id);
        await User.findByIdAndUpdate(authedUser._id, { lastAction: new Date() });
        callback({ success: true, userId: authedUser._id.toString() });
      } catch (err) {
        callback({ error: 'Invalid token' });
      }
    });

    // ── JOIN ROOM ──────────────────────────────────────────────────────────
    socket.on('join_room', async ({ roomId, password } = {}, callback = () => {}) => {
      try {
        const room = await Room.findById(roomId).select('+passwordHash +userActions +staffRoles');
        if (!room) return callback({ error: 'Room not found' });

        const userRank = user?.rank ?? 0;

        // Rank access check
        if (room.access > userRank) {
          return callback({ error: 'Insufficient rank to enter this room' });
        }

        // Block check
        if (user) {
          const action = room.getUserAction(user._id);
          if (action?.isBlocked) return callback({ error: 'You are blocked from this room' });
        }

        // Password check
        if (room.passwordHash && !(await room.checkPassword(password))) {
          return callback({ error: 'Wrong password', code: 'WRONG_PASSWORD' });
        }

        // Leave previous socket rooms
        const prevRooms = [...socket.rooms].filter((r) => r.startsWith('room:'));
        for (const prev of prevRooms) {
          await _leaveRoom(io, socket, prev.replace('room:', ''));
        }

        // Join new socket room
        const roomKey = `room:${roomId}`;
        socket.join(roomKey);

        // Update presence
        if (!roomPresence.has(roomId)) roomPresence.set(roomId, new Map());
        if (user) {
          const roomRole = room.getStaffRole(user._id);
          const presence = {
            socketId: socket.id,
            userId: user._id.toString(),
            username: user.username,
            avatar: user.avatarThumb || user.avatar,
            rank: user.rank,
            roomRole,
            status: user.status,
            usernameColor: user.usernameColor,
            country: user.country,
            gender: user.gender,
            isBot: user.isBot,
          };
          roomPresence.get(roomId).set(socket.id, presence);

          // Update user's current room in DB
          await User.findByIdAndUpdate(user._id, { currentRoomId: roomId, lastAction: new Date() });

          // Broadcast user list update
          io.to(roomKey).emit('user_joined', {
            user: presence,
            userList: getRoomPresence(roomId),
          });
        }

        // Fetch last 30 messages (most recent, then reversed for display)
        const history = await Message.find({ roomId, isDeleted: false })
          .sort({ createdAt: -1 })
          .limit(30)
          .populate('userId', 'username avatar avatarThumb rank usernameColor usernameFont country gender isBot')
          .populate('fileId', 'url thumbnailUrl mimeType fileName')
          .lean();
        history.reverse();

        // Fetch recently active users not currently in this socket room (for offline display)
        const onlineUserIds = new Set(
          [...(io.sockets.adapter.rooms.get(roomKey) || [])].map((sid) => {
            const s = io.sockets.sockets.get(sid);
            return s?.user?._id?.toString();
          }).filter(Boolean)
        );
        const recentOffline = await User.find({
          lastAction: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          _id: { $nin: [...onlineUserIds] },
          rank: { $gte: 1 },
          isBot: false,
        })
          .select('username avatar rank status usernameColor lastAction')
          .sort({ lastAction: -1 })
          .limit(50)
          .lean();

        callback({
          room: { _id: room._id, name: room.name, topic: room.topic, description: room.description },
          history,
          userList: getRoomPresence(roomId),
          roomRole: user ? room.getStaffRole(user._id) : 0,
          recentOffline: recentOffline.map((u) => ({
            userId: u._id.toString(),
            username: u.username,
            avatar: u.avatar,
            rank: u.rank,
            status: 4,
            usernameColor: u.usernameColor,
            lastAction: u.lastAction,
          })),
        });
      } catch (err) {
        callback({ error: err.message });
      }
    });

    // ── SEND MESSAGE ──────────────────────────────────────────────────────
    socket.on('send_message', async ({ roomId, content, type = 'public__message', fileId = null, hasFile = false } = {}, callback = () => {}) => {
      try {
        const currentUser = getUser();
        if (!currentUser) return callback({ error: 'Must be logged in to chat' });
        if (!roomId) return callback({ error: 'No room' });

        const roomKey = `room:${roomId}`;
        const pr = roomPresence.get(roomId);
        
        // Auto heal presence if it disconnected but user attempts to chat
        if (!pr || !pr.has(socket.id)) {
           socket.join(roomKey);
           if (!pr) roomPresence.set(roomId, new Map());
           roomPresence.get(roomId).set(socket.id, { 
              userId: currentUser._id.toString(), username: currentUser.username, 
              avatar: currentUser.avatarThumb || currentUser.avatar, rank: currentUser.rank,
              roomRole: 0, status: currentUser.status, country: currentUser.country, gender: currentUser.gender, isBot: currentUser.isBot
           });
           
           // sync with socket rooms safely
           if (!socket.rooms.has(roomKey)) {
             try { socket.join(roomKey); } catch(e){}
           }
        }

        // Flood protection
        if (currentUser.rank < 8 && isFlooding(currentUser._id.toString())) {
          const settings = await Setting.findOne({ key: 'global' });
          const minsStr = settings?.floodMuteDuration ?? 15;
          // Apply mute
          const muteExpiry = new Date(Date.now() + minsStr * 60 * 1000);
          await User.findByIdAndUpdate(currentUser._id, { isMuted: true, muteExpiry });
          socket.emit('room_action', { action: 'mute', duration: minsStr, reason: 'Flood protection' });
          return callback({ error: 'You are sending messages too fast' });
        }

        // Check mute status
        if (currentUser.isMuted) {
          if (currentUser.muteExpiry && currentUser.muteExpiry > new Date()) {
            return callback({ error: 'You are muted', muteExpiry: currentUser.muteExpiry });
          } else {
            // Auto-unmute
            await User.findByIdAndUpdate(currentUser._id, { isMuted: false, muteExpiry: null });
            currentUser.isMuted = false;
          }
        }

        const clean = sanitize(content || '');
        if (!clean.trim() && !hasFile && !fileId) return callback({ error: 'Empty message' });

        const msg = await Message.create({
          roomId,
          userId: currentUser._id,
          content: clean,
          type,
          hasFile: !!(hasFile || fileId),
          fileId
        });

        // Populate for broadcast
        let populated = await Message.findById(msg._id)
          .populate('userId', 'username avatar avatarThumb rank usernameColor usernameFont country gender isBot')
          .populate('replies.author', 'username avatar usernameColor')
          .populate('fileId', 'url fileName mimeType')
          .lean();

        // Broadcast to room
        io.to(roomKey).emit('new_message', { message: populated });

        // Update room activity
        await Room.findByIdAndUpdate(roomId, { $inc: { rcaction: 1 }, lastActivity: new Date() });

        // Update user last action
        await User.findByIdAndUpdate(currentUser._id, { lastAction: new Date() });

        callback({ message: populated });
      } catch (err) {
        callback({ error: err.message });
      }
    });

    // ── LIKE MESSAGE ──────────────────────────────────────────────────────
    socket.on('like_message', async ({ messageId, roomId } = {}) => {
      const currentUser = getUser();
      if (!currentUser) return;
      const msg = await Message.findById(messageId);
      if (!msg || msg.isDeleted) return;

      const liked = msg.likes.includes(currentUser._id);
      if (liked) msg.likes.pull(currentUser._id);
      else msg.likes.push(currentUser._id);
      await msg.save();

      io.to(`room:${roomId}`).emit('message_updated', { messageId, likes: msg.likes });
    });

    // ── REPLY MESSAGE ─────────────────────────────────────────────────────
    socket.on('reply_message', async ({ messageId, roomId, content } = {}, callback = () => {}) => {
      try {
        const currentUser = getUser();
        if (!currentUser) return callback({ error: 'Log in to reply' });
        const clean = sanitize(content);
        if (!clean.trim()) return callback({ error: 'Empty reply' });

        const msg = await Message.findById(messageId);
        if (!msg || msg.isDeleted) return callback({ error: 'Message not found' });

        msg.replies.push({ author: currentUser._id, content: clean });
        await msg.save();

        const populated = await Message.findById(messageId).populate('replies.author', 'username avatar rank usernameColor');
        io.to(`room:${roomId}`).emit('message_updated', { messageId, replies: populated.replies });
        callback({ success: true });
      } catch (err) {
        callback({ error: err.message });
      }
    });

    // ── SEND PRIVATE MESSAGE ──────────────────────────────────────────────
    socket.on('send_private', async ({ toUserId, content, fileId = null, hasFile = false } = {}, callback = () => {}) => {
      try {
        if (!user) return callback({ error: 'Must be logged in' });
        const currentUser = getUser();
        if (!currentUser) return callback({ error: 'Must be logged in' });

        const { PrivateMessage } = await import('../models/PrivateMessage.js');
        const clean = sanitize(content || '');
        if (!clean.trim() && !hasFile) return callback({ error: 'Empty message' });
        const hasAttachment = Boolean(hasFile || fileId);
        if (!clean.trim() && !hasAttachment) return callback({ error: 'Empty message' });

        const pm = await PrivateMessage.create({
          from: user._id,
          from: currentUser._id,
          to: toUserId,
          content: clean,
          hasFile,
          hasFile: hasAttachment,
          fileId: fileId || null,
        });
        const populated = await PrivateMessage.findById(pm._id)
          .populate('from', 'username avatar rank usernameColor rankLabel rankEmoji')
          .populate('to', 'username avatar rank')
          .populate('fileId', 'url fileName mimeType');

        // Deliver to recipient's sockets
        const recipientSockets = getUserSocketIds(toUserId);
        for (const sid of recipientSockets) {
          io.to(sid).emit('new_private', { message: populated });
        }
        // Also emit back to sender's other sockets
        const senderSockets = getUserSocketIds(user._id.toString()).filter(s => s !== socket.id);
        const senderSockets = getUserSocketIds(currentUser._id.toString()).filter(s => s !== socket.id);
        for (const sid of senderSockets) {
          io.to(sid).emit('new_private', { message: populated });
        }

        // Update unread counter on recipient
        await User.findByIdAndUpdate(toUserId, { $inc: { pcount: 1 } });

        callback({ message: populated });
      } catch (err) {
        callback({ error: err.message });
      }
    });

    // ── PRIVATE TYPING ────────────────────────────────────────────────────
    socket.on('private_typing', ({ toUserId, isTyping }) => {
      if (!user || !toUserId) return;
      const recipientSockets = getUserSocketIds(toUserId);
      for (const sid of recipientSockets) {
        io.to(sid).emit('private_typing', {
          fromUserId: user._id.toString(),
          username: user.username,
          isTyping,
        });
      }
    });

    // ── TYPING INDICATOR ──────────────────────────────────────────────────
    socket.on('typing', ({ roomId, isTyping }) => {
      if (!user || !roomId) return;
      socket.to(`room:${roomId}`).emit('user_typing', {
        userId: user._id.toString(),
        username: user.username,
        isTyping,
      });
    });

    // ── STATUS UPDATE ─────────────────────────────────────────────────────
    socket.on('update_status', async ({ status } = {}) => {
      if (!user || ![1, 2, 3, 4].includes(status)) return;
      await User.findByIdAndUpdate(user._id, { status });
      user.status = status;

      // Broadcast to all rooms user is in
      for (const r of socket.rooms) {
        if (r.startsWith('room:')) {
          const roomId = r.replace('room:', '');
          const pr = roomPresence.get(roomId);
          if (pr?.has(socket.id)) {
            pr.get(socket.id).status = status;
            io.to(r).emit('user_status_change', { userId: user._id.toString(), status });
          }
        }
      }
    });

    // ── DISCONNECT ────────────────────────────────────────────────────────
    socket.on('disconnect', async () => {
      if (user) {
        const sockets = userSockets.get(user._id.toString());
        if (sockets) {
          sockets.delete(socket.id);
          if (sockets.size === 0) userSockets.delete(user._id.toString());
        }
        await User.findByIdAndUpdate(user._id, { lastAction: new Date(), currentRoomId: null });
      }

      // Leave all rooms
      for (const r of socket.rooms) {
        if (r.startsWith('room:')) {
          await _leaveRoom(io, socket, r.replace('room:', ''));
        }
      }
    });
  });
};

// ─── Helper: leave a room ────────────────────────────────────────────────────
async function _leaveRoom(io, socket, roomId) {
  const roomKey = `room:${roomId}`;
  const pr = roomPresence.get(roomId);
  if (!pr) return;

  const presence = pr.get(socket.id);
  pr.delete(socket.id);
  socket.leave(roomKey);

  if (presence) {
    const user = socket.user;
    if (user) {
      // Intentionally left blank: user left the room messages removed
    }

    io.to(roomKey).emit('user_left', {
      userId: presence.userId,
      userList: getRoomPresence(roomId),
    });
  }
}
