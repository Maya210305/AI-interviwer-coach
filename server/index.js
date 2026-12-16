// server/index.js — Main Express application entry point
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import './services/db.js';
import authRoutes from './routes/auth.js';
import interviewRoutes from './routes/interview.js';
import resumeRoutes from './routes/resume.js';
import userRoutes from './routes/user.js';
import chatRoutes from './routes/chat.js';
import { errorHandler } from './middleware/errorHandler.js';
import { isGeminiConfigured } from './services/gemini.js';

function validateEnv() {
  if (!isGeminiConfigured()) {
    console.warn('⚠️  GEMINI_API_KEY is not set — all AI features will return a 503 error');
  }
  const hasGoogle = Boolean(
    (process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID) &&
    process.env.GOOGLE_CLIENT_SECRET
  );
  if (!hasGoogle) {
    console.warn('⚠️  Google OAuth credentials are incomplete in server/.env');
  }
}

validateEnv();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/chat', chatRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'AI Interview Coach API',
    status: 'running',
    database: 'sqlite',
    geminiConfigured: isGeminiConfigured(),
    googleOAuthConfigured: Boolean(process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID),
    frontendUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    endpoints: {
      health: 'GET /api/health',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      googleAuth: 'POST /api/auth/google',
      me: 'GET /api/auth/me',
      generateQuestions: 'POST /api/interview/generate',
      evaluateAnswer: 'POST /api/interview/evaluate',
      finalizeInterview: 'POST /api/interview/finalize',
      parseResume: 'POST /api/resume/parse',
      getResume: 'GET /api/resume',
      history: 'GET /api/user/history',
      stats: 'GET /api/user/stats',
      chat: 'POST /api/chat',
    },
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: 'sqlite',
    geminiConfigured: isGeminiConfigured(),
    googleOAuthConfigured: Boolean(process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID),
  });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 AI Interview Coach server running on port ${PORT}`);
  console.log(`   Database: SQLite (server/data/interview_ai.db)`);
  console.log(`   Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});

export default app;
