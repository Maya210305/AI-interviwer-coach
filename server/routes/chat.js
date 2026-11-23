// server/routes/chat.js — Chat API route
import express from 'express';
import { verifySupabaseToken } from '../middleware/auth.js';
import { handleChat } from '../controllers/chatController.js';

const router = express.Router();

/**
 * POST /api/chat
 *
 * Requires: Authorization: Bearer <supabase-jwt>
 * Body: { message: string, conversation_id?: string }
 */
router.post('/', verifySupabaseToken, handleChat);

export default router;
