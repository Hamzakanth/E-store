// ═══════════════════════════════════════
// ADMIN CHAT — Real-time chat with customer sessions
// ═══════════════════════════════════════
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import useSocket from '../../hooks/useSocket';
import useAuthStore from '../../store/authStore';
import api from '../../api/axiosConfig';

const AdminChat = () => {
  const { user } = useAuthStore();
  const { emitMessage, emitTyping, emitRead, on } = useSocket();

  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Fetch rooms on mount
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await api.get('/chat/rooms');
        setRooms(data.data || []);
      } catch (err) {
        console.error('Failed to fetch rooms:', err);
      }
    };
    fetchRooms();
  }, []);

  // Fetch messages when room is selected
  useEffect(() => {
    if (!selectedRoom) return;
    const fetchHistory = async () => {
      try {
        const { data } = await api.get(`/chat/${selectedRoom}`);
        setMessages((data.data || []).map((m) => ({
          id: m._id,
          text: m.text,
          sender: m.sender,
          senderName: m.senderName,
          timestamp: m.createdAt,
        })));
        // Mark as read
        emitRead(selectedRoom);
        // Update room unread count locally
        setRooms((prev) => prev.map((r) => r._id === selectedRoom ? { ...r, unreadCount: 0 } : r));
      } catch { }
    };
    fetchHistory();
  }, [selectedRoom]);

  // Listen for new messages from all rooms
  useEffect(() => {
    const handleMessage = (msg) => {
      // Add to current messages if it's the selected room
      if (msg.roomId === selectedRoom) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, {
            id: msg.id,
            text: msg.text,
            sender: msg.sender,
            senderName: msg.senderName,
            timestamp: msg.timestamp,
          }];
        });
        emitRead(selectedRoom);
      }

      // Update room list
      setRooms((prev) => {
        const existing = prev.find((r) => r._id === msg.roomId);
        if (existing) {
          return prev.map((r) => r._id === msg.roomId ? {
            ...r,
            lastMessage: msg.text,
            lastSender: msg.sender,
            lastMessageAt: msg.timestamp,
            senderName: msg.sender === 'customer' ? msg.senderName : r.senderName,
            unreadCount: msg.roomId === selectedRoom ? 0 : (r.unreadCount || 0) + 1,
          } : r).sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
        } else {
          // New room
          return [{
            _id: msg.roomId,
            lastMessage: msg.text,
            lastSender: msg.sender,
            lastMessageAt: msg.timestamp,
            senderName: msg.senderName,
            unreadCount: msg.roomId === selectedRoom ? 0 : 1,
          }, ...prev];
        }
      });
    };

    const handleTypingStart = ({ userId }) => {
      if (userId === selectedRoom) setTyping(true);
    };
    const handleTypingStop = ({ userId }) => {
      if (userId === selectedRoom) setTyping(false);
    };

    const unsubs = [
      on('message:receive', handleMessage),
      on('typing:start', handleTypingStart),
      on('typing:stop', handleTypingStop),
    ];

    return () => unsubs.forEach((fn) => fn?.());
  }, [selectedRoom, on]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSend = useCallback((e) => {
    e.preventDefault();
    if (!input.trim() || !selectedRoom) return;
    emitMessage(input.trim(), selectedRoom);
    setInput('');
  }, [input, selectedRoom, emitMessage]);

  const handleInput = (e) => {
    setInput(e.target.value);
    emitTyping(e.target.value.length > 0, selectedRoom);
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Customer Chat</h1>

      <div className="flex gap-0 bg-white rounded-2xl border border-gray-100 overflow-hidden" style={{ height: 'calc(100vh - 140px)' }}>
        {/* Left panel — Room list */}
        <div className="w-80 border-r border-gray-100 flex flex-col shrink-0">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-text-primary">Conversations</h3>
            <p className="text-xs text-text-secondary">{rooms.length} sessions</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 && (
              <div className="p-6 text-center text-text-secondary text-sm">
                No conversations yet
              </div>
            )}
            {rooms.map((room) => (
              <button
                key={room._id}
                onClick={() => setSelectedRoom(room._id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer
                  ${selectedRoom === room._id ? 'bg-blue-50 border-r-2 border-accent-blue' : 'hover:bg-gray-50'}`}
              >
                <div className="w-9 h-9 rounded-full bg-accent-blue/10 text-accent-blue flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold">{(room.senderName || 'U')[0].toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-text-primary truncate">{room.senderName || 'Customer'}</p>
                    <span className="text-[10px] text-text-secondary whitespace-nowrap">{formatTime(room.lastMessageAt)}</span>
                  </div>
                  <p className="text-xs text-text-secondary truncate">{room.lastMessage}</p>
                </div>
                {room.unreadCount > 0 && (
                  <span className="w-5 h-5 bg-accent-blue text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                    {room.unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right panel — Message thread */}
        <div className="flex-1 flex flex-col">
          {!selectedRoom ? (
            <div className="flex-1 flex items-center justify-center text-text-secondary text-sm">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
                <p>Select a conversation to start chatting</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-blue text-white flex items-center justify-center text-sm font-bold">
                  {(rooms.find((r) => r._id === selectedRoom)?.senderName || 'U')[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {rooms.find((r) => r._id === selectedRoom)?.senderName || 'Customer'}
                  </p>
                  <p className="text-[10px] text-text-secondary">Room: {selectedRoom.slice(-8)}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                      msg.sender === 'agent'
                        ? 'bg-accent-blue text-white rounded-br-md'
                        : 'bg-gray-100 text-text-primary rounded-bl-md'
                    }`}>
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-[10px] mt-1 ${msg.sender === 'agent' ? 'text-white/60' : 'text-text-secondary'}`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
                      <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-gray-100">
                <input
                  type="text"
                  value={input}
                  onChange={handleInput}
                  placeholder="Type a message..."
                  className="flex-1 text-sm text-text-primary placeholder-text-secondary outline-none bg-gray-50 rounded-full px-4 py-2.5"
                />
                <button type="submit" disabled={!input.trim()}
                  className="p-2.5 rounded-full bg-accent-blue text-white disabled:opacity-40 hover:bg-blue-700 transition-colors cursor-pointer">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AdminChat;
