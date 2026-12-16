// server/routes/auth.js — Authentication routes
import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import {
  handleRegister,
  handleLogin,
  handleGoogleLogin,
  handleGoogleRedirect,
  handleGoogleCallback,
  handleGetMe,
  handleForgotPassword,
  handleResetPassword,
} from '../controllers/authController.js';

const router = express.Router();

router.post('/register', handleRegister);
router.post('/login', handleLogin);
router.post('/google', handleGoogleLogin);
router.get('/google/redirect', handleGoogleRedirect);
router.get('/google/callback', handleGoogleCallback);
router.get('/me', verifyToken, handleGetMe);
router.post('/forgot-password', handleForgotPassword);
router.post('/reset-password', handleResetPassword);

export default router;
