// server/routes/interview.js — Interview API routes
import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import {
  handleGenerateQuestions,
  handleEvaluateAnswer,
  handleFinalizeInterview,
} from '../controllers/interviewController.js';

const router = express.Router();

// POST /api/interview/generate — Generate interview questions
router.post('/generate', verifyToken, handleGenerateQuestions);

// POST /api/interview/evaluate — Evaluate a single answer
router.post('/evaluate', verifyToken, handleEvaluateAnswer);

// POST /api/interview/finalize — Save completed interview to Firestore
router.post('/finalize', verifyToken, handleFinalizeInterview);

export default router;
