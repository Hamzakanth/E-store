// ═══════════════════════════════════════
// AXIOS CONFIGURATION — HTTP client setup
// ═══════════════════════════════════════
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor — inject auth token
api.interceptors.request.use(
  (config) => {
    const stored = localStorage.getItem('techverse-auth');
    if (stored) {
      try {
        const { state } = JSON.parse(stored);
        if (state?.token) {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      } catch (e) {
        // Invalid stored auth — ignore
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 auto-logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('techverse-auth');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
