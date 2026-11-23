// server/routes/user.js — User data routes
import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import {
  handleGetHistory,
  handleGetStats,
  handleGetInterview,
  handleDeleteInterview,
} from '../controllers/userController.js';

const router = express.Router();

// GET /api/user/history — Fetch user's past interviews (summary view)
router.get('/history', verifyToken, handleGetHistory);

// GET /api/user/stats — Aggregate performance stats
router.get('/stats', verifyToken, handleGetStats);

// GET /api/user/interview/:id — Fetch full detail of a single interview
router.get('/interview/:id', verifyToken, handleGetInterview);

// DELETE /api/user/interview/:id — Delete a specific interview session
router.delete('/interview/:id', verifyToken, handleDeleteInterview);

export default router;
