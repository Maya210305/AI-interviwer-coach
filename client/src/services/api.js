// client/src/services/api.js — Axios API client for backend communication
import axios from 'axios';

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const TOKEN_KEY = 'interviewai_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
});

// Attach JWT to every request
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ─── Auth API ────────────────────────────────────────────────────────────────
export const registerUser = (data) => api.post('/api/auth/register', data);
export const loginUser = (data) => api.post('/api/auth/login', data);
export const loginWithGooglePayload = (data) => api.post('/api/auth/google', data);
export const getMe = () => api.get('/api/auth/me');
export const forgotPassword = (email) => api.post('/api/auth/forgot-password', { email });
export const resetPassword = (data) => api.post('/api/auth/reset-password', data);

// ─── Interview API ───────────────────────────────────────────────────────────
export const generateQuestions = (data) => api.post('/api/interview/generate', data);
export const evaluateAnswer = (data) => api.post('/api/interview/evaluate', data);
export const finalizeInterview = (data) => api.post('/api/interview/finalize', data);

// ─── Resume API ──────────────────────────────────────────────────────────────
export const getResume = () => api.get('/api/resume');
export const deleteResume = () => api.delete('/api/resume');
export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return api.post('/api/resume/parse', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ─── User API ────────────────────────────────────────────────────────────────
export const getHistory = () => api.get('/api/user/history');
export const getStats = () => api.get('/api/user/stats');
export const getInterview = (id) => api.get(`/api/user/interview/${id}`);
export const deleteInterview = (id) => api.delete(`/api/user/interview/${id}`);

// ─── Chat API ────────────────────────────────────────────────────────────────
export const sendChatMessage = (data) => api.post('/api/chat', data);
export const listConversations = () => api.get('/api/chat/conversations');
export const getConversation = (id) => api.get(`/api/chat/conversations/${id}`);
export const deleteConversation = (id) => api.delete(`/api/chat/conversations/${id}`);

export default api;
