// ═══════════════════════════════════════
// CHATBOX — Floating chat panel wired to Socket.io
// ═══════════════════════════════════════
import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import useSocket from '../../hooks/useSocket';
import useAuthStore from '../../store/authStore';
import api from '../../api/axiosConfig';

const ChatBox = () => {
  const { user } = useAuthStore();
  const { emitMessage, emitTyping, emitRead, on, off } = useSocket();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const roomId = user?.id || user?._id;

  // Fetch chat history when panel opens
  useEffect(() => {
    if (isOpen && roomId) {
      const fetchHistory = async () => {
        try {
          const { data } = await api.get(`/chat/${roomId}`);
          setMessages((data.data || []).map((m) => ({
            id: m._id,
            text: m.text,
            sender: m.sender,
            senderName: m.senderName,
            timestamp: m.createdAt,
          })));
          setUnreadCount(0);
          emitRead(roomId);
        } catch {
          // keep existing
        }
      };
      fetchHistory();
    }
  }, [isOpen, roomId]);

  // Socket event listeners
  useEffect(() => {
    if (!roomId) return;

    const handleMessage = (msg) => {
      // Only handle messages for this room
      if (msg.roomId !== roomId) return;
      setMessages((prev) => {
        // Deduplicate
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, {
          id: msg.id,
          text: msg.text,
          sender: msg.sender,
          senderName: msg.senderName,
          timestamp: msg.timestamp,
        }];
      });
      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      } else {
        emitRead(roomId);
      }
    };

    const handleTypingStart = () => setIsTyping(true);
    const handleTypingStop = () => setIsTyping(false);

    const unsubs = [
      on('message:receive', handleMessage),
      on('typing:start', handleTypingStart),
      on('typing:stop', handleTypingStop),
    ];

    return () => unsubs.forEach((fn) => fn?.());
  }, [roomId, isOpen, on]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = useCallback((text) => {
    emitMessage(text, roomId);
  }, [emitMessage, roomId]);

  const handleTyping = useCallback(() => {
    emitTyping(true, roomId);
  }, [emitTyping, roomId]);

  const toggleChat = () => {
    setIsOpen((prev) => {
      if (!prev) setUnreadCount(0);
      return !prev;
    });
  };

  return (
    <>
      {/* Floating bubble */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleChat}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-accent-blue text-white
                   shadow-lg shadow-accent-blue/30 flex items-center justify-center cursor-pointer
                   hover:shadow-xl hover:shadow-accent-blue/40 transition-shadow"
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </>
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] h-[520px] bg-white rounded-2xl shadow-2xl
                       border border-gray-100 flex flex-col overflow-hidden max-sm:w-[calc(100vw-48px)] max-sm:right-6"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-accent-blue text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-sm font-bold">TV</span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold">TechVerse Support</h4>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <span className="text-[10px] text-white/70">Online</span>
                  </div>
                </div>
              </div>
              <button onClick={toggleChat} className="p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 5.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-text-secondary">👋 Hi {user?.name}! How can we help you today?</p>
                </div>
              )}
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} isOwn={msg.sender === 'customer'} />
              ))}
              {isTyping && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center shrink-0 text-xs font-bold text-gray-600">S</div>
                  <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
                    <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <ChatInput onSend={handleSend} onTyping={handleTyping} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBox;
