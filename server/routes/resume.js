// server/routes/resume.js — Resume parsing routes
import express from 'express';
import multer from 'multer';
import { verifyToken } from '../middleware/auth.js';
import { handleResumeUpload } from '../controllers/resumeController.js';

const router = express.Router();

// In-memory storage (no disk writes needed for parsing)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

// POST /api/resume/parse — Upload and parse a PDF resume
router.post('/parse', verifyToken, upload.single('resume'), handleResumeUpload);

export default router;
