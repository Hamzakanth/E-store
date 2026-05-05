// ═══════════════════════════════════════
// SOCKET.IO HANDLER — Real-time chat events
// ═══════════════════════════════════════
import Message from '../models/Message.js';

// Track online users: { socketId: { userId, name, role } }
const onlineUsers = new Map();

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ── user:join — Customer or admin joins ──
    socket.on('user:join', async ({ userId, name, role = 'customer' }) => {
      // Store user info
      onlineUsers.set(socket.id, { userId, name, role });

      if (role === 'admin') {
        // Admin joins ALL active rooms to receive messages
        const rooms = await Message.distinct('roomId');
        rooms.forEach((roomId) => socket.join(roomId));
        socket.join('admin-room');
        console.log(`👑 Admin ${name} joined all rooms`);
      } else {
        // Customer joins their own room (roomId = userId)
        const roomId = userId;
        socket.join(roomId);
        console.log(`👤 ${name} joined room ${roomId}`);
      }

      // Broadcast online status
      io.emit('user:online', {
        userId,
        name,
        online: true,
      });
    });

    // ── message:send — Persist and broadcast ──
    socket.on('message:send', async (data) => {
      try {
        const { text, roomId, sender, senderName } = data;
        const userInfo = onlineUsers.get(socket.id);

        const messageRoomId = roomId || userInfo?.userId;

        // Persist to MongoDB
        const message = await Message.create({
          roomId: messageRoomId,
          sender: sender || (userInfo?.role === 'admin' ? 'agent' : 'customer'),
          senderUser: userInfo?.userId,
          senderName: senderName || userInfo?.name || 'Guest',
          text,
        });

        // Broadcast to the room (so both customer and admin see it)
        io.to(messageRoomId).emit('message:receive', {
          id: message._id,
          roomId: messageRoomId,
          sender: message.sender,
          senderName: message.senderName,
          text: message.text,
          timestamp: message.createdAt,
          read: false,
        });

        // Also notify admin room for any customer messages
        if (message.sender === 'customer') {
          io.to('admin-room').emit('message:receive', {
            id: message._id,
            roomId: messageRoomId,
            sender: message.sender,
            senderName: message.senderName,
            text: message.text,
            timestamp: message.createdAt,
            read: false,
          });
        }
      } catch (error) {
        console.error('❌ Error saving message:', error.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // ── typing:start / typing:stop ──
    socket.on('typing:start', ({ roomId }) => {
      const userInfo = onlineUsers.get(socket.id);
      const targetRoom = roomId || userInfo?.userId;
      socket.to(targetRoom).emit('typing:start', {
        userId: userInfo?.userId,
        name: userInfo?.name,
      });
    });

    socket.on('typing:stop', ({ roomId }) => {
      const userInfo = onlineUsers.get(socket.id);
      const targetRoom = roomId || userInfo?.userId;
      socket.to(targetRoom).emit('typing:stop', {
        userId: userInfo?.userId,
      });
    });

    // ── message:read — Mark messages as read ──
    socket.on('message:read', async ({ roomId }) => {
      try {
        const userInfo = onlineUsers.get(socket.id);
        const senderFilter = userInfo?.role === 'admin' ? 'customer' : 'agent';

        await Message.updateMany(
          { roomId, sender: senderFilter, read: false },
          { read: true }
        );

        socket.to(roomId).emit('message:read', { roomId });
      } catch (error) {
        console.error('❌ Error marking read:', error.message);
      }
    });

    // ── disconnect ──
    socket.on('disconnect', () => {
      const userInfo = onlineUsers.get(socket.id);
      if (userInfo) {
        io.emit('user:online', {
          userId: userInfo.userId,
          name: userInfo.name,
          online: false,
        });
        onlineUsers.delete(socket.id);
        console.log(`🔌 ${userInfo.name} disconnected`);
      }
    });
  });
};

export default socketHandler;
