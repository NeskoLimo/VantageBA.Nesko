import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Attach JWT on every request
apiClient.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 → auto logout
apiClient.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth endpoints ───────────────────────────
export const authApi = {
  login:    (data: { email: string; password: string }) =>
    apiClient.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string }) =>
    apiClient.post('/auth/register', data),
  me:       () => apiClient.get('/auth/me'),
};

// ── Session endpoints ───────────────────────
export const sessionApi = {
  list:   () => apiClient.get('/sessions'),
  get:    (id: string) => apiClient.get(`/sessions/${id}`),
  create: (title?: string) => apiClient.post('/sessions', { title }),
  update: (id: string, data: { title?: string; status?: string }) =>
    apiClient.patch(`/sessions/${id}`, data),
  delete: (id: string) => apiClient.delete(`/sessions/${id}`),
  messages: (id: string) => apiClient.get(`/sessions/${id}/messages`),
};

// ── Chat endpoint ───────────────────────────
export const chatApi = {
  send: (data: { sessionId?: string; content: string }) =>
    apiClient.post('/chat/send', data),
};

// ── Dashboard endpoint ───────────────────────
export const dashboardApi = {
  stats: () => apiClient.get('/dashboard/stats'),
};
