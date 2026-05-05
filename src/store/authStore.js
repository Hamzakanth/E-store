// ═══════════════════════════════════════
// AUTH STORE — Zustand with API integration
// ═══════════════════════════════════════
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axiosConfig';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      // Login via API
      login: async (email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({
            user: data.data.user,
            token: data.data.token,
            isAuthenticated: true,
            loading: false,
          });
          return data.data;
        } catch (err) {
          set({ loading: false });
          throw err.response?.data || err;
        }
      },

      // Register via API
      register: async (formData) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/register', formData);
          set({
            user: data.data.user,
            token: data.data.token,
            isAuthenticated: true,
            loading: false,
          });
          return data.data;
        } catch (err) {
          set({ loading: false });
          throw err.response?.data || err;
        }
      },

      // Restore session on app load
      restoreSession: async () => {
        const token = get().token;
        if (!token) return;
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.data.user, isAuthenticated: true });
        } catch {
          // Token expired or invalid
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      // Update profile via API
      updateProfile: async (updates) => {
        try {
          const { data } = await api.put('/auth/profile', updates);
          set({ user: data.data.user });
          return data;
        } catch (err) {
          throw err.response?.data || err;
        }
      },

      // Change password via API
      changePassword: async (currentPassword, newPassword) => {
        try {
          const { data } = await api.put('/auth/password', { currentPassword, newPassword });
          if (data.data?.token) set({ token: data.data.token });
          return data;
        } catch (err) {
          throw err.response?.data || err;
        }
      },

      // Logout
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('techverse-cart');
        localStorage.removeItem('techverse-chat');
      },
    }),
    {
      name: 'techverse-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
