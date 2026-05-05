// ═══════════════════════════════════════
// useSocket HOOK — Socket.io client with auth + room management
// ═══════════════════════════════════════
import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../store/authStore';

const SOCKET_URL = 'http://localhost:5000';

let globalSocket = null;

const useSocket = () => {
  const { user, token, isAuthenticated } = useAuthStore();
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      // Disconnect on logout
      if (globalSocket) {
        globalSocket.disconnect();
        globalSocket = null;
      }
      return;
    }

    // Only create one socket instance
    if (!globalSocket || !globalSocket.connected) {
      globalSocket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        auth: { token },
      });

      globalSocket.on('connect', () => {
        console.log('🔌 Socket connected:', globalSocket.id);
        // Join user's own room
        globalSocket.emit('user:join', {
          userId: user.id || user._id,
          name: user.name,
          role: user.role,
        });
      });

      globalSocket.on('disconnect', () => {
        console.log('🔌 Socket disconnected');
      });
    }

    return () => {
      // Don't disconnect on every re-render — only on auth change
    };
  }, [isAuthenticated, token]);

  // Send message
  const emitMessage = useCallback((text, roomId = null) => {
    if (!globalSocket?.connected || !user) return;
    const payload = {
      text,
      roomId: roomId || user.id || user._id,
      sender: user.role === 'admin' ? 'agent' : 'customer',
      senderName: user.name,
    };
    globalSocket.emit('message:send', payload);
  }, [user]);

  // Typing events with debounce
  const emitTyping = useCallback((isTyping, roomId = null) => {
    if (!globalSocket?.connected) return;
    const targetRoom = roomId || user?.id || user?._id;
    if (isTyping) {
      globalSocket.emit('typing:start', { roomId: targetRoom });
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        globalSocket.emit('typing:stop', { roomId: targetRoom });
      }, 2000);
    } else {
      clearTimeout(typingTimeoutRef.current);
      globalSocket.emit('typing:stop', { roomId: targetRoom });
    }
  }, [user]);

  // Mark as read
  const emitRead = useCallback((roomId) => {
    if (!globalSocket?.connected) return;
    globalSocket.emit('message:read', { roomId });
  }, []);

  // Subscribe to events (used by ChatBox and AdminChat)
  const on = useCallback((event, handler) => {
    globalSocket?.on(event, handler);
    return () => globalSocket?.off(event, handler);
  }, []);

  const off = useCallback((event, handler) => {
    globalSocket?.off(event, handler);
  }, []);

  return {
    socket: globalSocket,
    emitMessage,
    emitTyping,
    emitRead,
    on,
    off,
    connected: globalSocket?.connected || false,
  };
};

export default useSocket;
