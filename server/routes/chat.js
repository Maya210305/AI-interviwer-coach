// server/routes/chat.js — Chat API routes
import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import {
  handleChat,
  handleListConversations,
  handleGetConversation,
  handleDeleteConversation,
} from '../controllers/chatController.js';

const router = express.Router();

router.post('/', verifyToken, handleChat);
router.get('/conversations', verifyToken, handleListConversations);
router.get('/conversations/:id', verifyToken, handleGetConversation);
router.delete('/conversations/:id', verifyToken, handleDeleteConversation);

export default router;
