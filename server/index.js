// server/index.js — Main Express application entry point
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import interviewRoutes from './routes/interview.js';
import resumeRoutes from './routes/resume.js';
import userRoutes from './routes/user.js';
import chatRoutes from './routes/chat.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ─── Startup Validation ───────────────────────────────────────────────────────
function validateEnv() {
  const errors = [];
  const warnings = [];

  if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('your_supabase')) {
    errors.push('❌  SUPABASE_URL is not set — auth and database will not work');
  }
  if (!process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY.includes('your_supabase')) {
    errors.push('❌  SUPABASE_ANON_KEY is not set — auth and database will not work');
  }
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('your_gemini')) {
    warnings.push('⚠️  GEMINI_API_KEY is not set — all AI features will return a 503 error');
  }

  if (errors.length > 0) {
    console.error('\n' + errors.join('\n'));
    console.error('\nPlease set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env\n');
  }
  if (warnings.length > 0) {
    console.warn('\n' + warnings.join('\n'));
    console.warn('Get a key at https://aistudio.google.com/\n');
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
app.use('/api/interview', interviewRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 AI Interview Coach server running on port ${PORT}`);
  console.log(`   Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});

export default app;
