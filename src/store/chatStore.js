// ═══════════════════════════════════════
// CHAT STORE — Zustand with localStorage persistence
// ═══════════════════════════════════════
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useChatStore = create(
  persist(
    (set, get) => ({
      messages: [],
      activeRoom: null,
      isOpen: false,
      unreadCount: 0,
      isTyping: false,
      onlineUsers: [],

      // Toggle chat panel
      toggleChat: () => {
        const isOpen = !get().isOpen;
        set({ isOpen, unreadCount: isOpen ? 0 : get().unreadCount });
      },

      // Open chat panel
      openChat: () => set({ isOpen: true, unreadCount: 0 }),

      // Close chat panel
      closeChat: () => set({ isOpen: false }),

      // Set active room
      setActiveRoom: (roomId) => set({ activeRoom: roomId }),

      // Send message
      sendMessage: (message) => {
        set({ messages: [...get().messages, message] });
      },

      // Receive message
      receiveMessage: (message) => {
        const isOpen = get().isOpen;
        set({
          messages: [...get().messages, message],
          unreadCount: isOpen ? 0 : get().unreadCount + 1,
        });
      },

      // Set typing indicator
      setTyping: (isTyping) => set({ isTyping }),

      // Set online users
      setOnlineUsers: (users) => set({ onlineUsers: users }),

      // Clear messages (for logout)
      clearMessages: () => set({ messages: [], unreadCount: 0 }),
    }),
    {
      name: 'techverse-chat',
      partialize: (state) => ({
        messages: state.messages.slice(-50), // Only persist last 50 messages
      }),
    }
  )
);

export default useChatStore;
