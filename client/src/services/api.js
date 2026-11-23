// client/src/services/api.js — Axios API client for backend communication
import axios from 'axios';
import { supabase } from './supabase';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s timeout for AI calls
});

// Request interceptor — attach Supabase JWT to every request
api.interceptors.request.use(async (config) => {
  if (supabase) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
  }
  return config;
}, (error) => Promise.reject(error));


// Response interceptor — normalize errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ─── Interview API ───────────────────────────────────────────────────────────

/** Generate interview questions */
export const generateQuestions = (data) =>
  api.post('/api/interview/generate', data);

/** Evaluate a single answer */
export const evaluateAnswer = (data) =>
  api.post('/api/interview/evaluate', data);

/** Finalize and save an interview session */
export const finalizeInterview = (data) =>
  api.post('/api/interview/finalize', data);

// ─── Resume API ──────────────────────────────────────────────────────────────

/** Upload and parse a resume PDF */
export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return api.post('/api/resume/parse', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ─── User API ────────────────────────────────────────────────────────────────

/** Get interview history (summary) */
export const getHistory = () => api.get('/api/user/history');

/** Get performance stats */
export const getStats = () => api.get('/api/user/stats');

/** Get full details of a single interview by ID */
export const getInterview = (id) => api.get(`/api/user/interview/${id}`);

/** Delete a specific interview session */
export const deleteInterview = (id) => api.delete(`/api/user/interview/${id}`);

// ─── Chat API ────────────────────────────────────────────────────────────────

/** Send a chat message to the AI coach */
export const sendChatMessage = (data) => api.post('/api/chat', data);

export default api;
