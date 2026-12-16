// server/controllers/resumeController.js — Resume PDF parsing & persistence (SQLite)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import db from '../services/db.js';

/**
 * POST /api/resume/parse
 */
export async function handleResumeUpload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const data = await pdfParse(req.file.buffer);
    const resumeText = data.text;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(422).json({ error: 'Could not extract meaningful text from the PDF' });
    }

    const parsed = extractSections(resumeText);
    const uploadedAt = new Date().toISOString();
    const trimmedRaw = resumeText.slice(0, 6000);

    db.prepare(`
      INSERT INTO resumes (user_id, file_name, raw_text, parsed, uploaded_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        file_name = excluded.file_name,
        raw_text = excluded.raw_text,
        parsed = excluded.parsed,
        uploaded_at = excluded.uploaded_at
    `).run(req.user.id, req.file.originalname, trimmedRaw, JSON.stringify(parsed), uploadedAt);

    res.json({
      success: true,
      fileName: req.file.originalname,
      charCount: resumeText.length,
      rawText: resumeText.slice(0, 3000),
      parsed,
      uploadedAt,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/resume
 */
export function handleGetResume(req, res, next) {
  try {
    const row = db.prepare('SELECT * FROM resumes WHERE user_id = ?').get(req.user.id);
    if (!row) return res.json({ resume: null });

    let parsed = {};
    try { parsed = JSON.parse(row.parsed); } catch { /* ignore */ }

    res.json({
      resume: {
        fileName: row.file_name,
        charCount: row.raw_text.length,
        rawText: row.raw_text.slice(0, 3000),
        parsed,
        uploadedAt: row.uploaded_at,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/resume
 */
export function handleDeleteResume(req, res, next) {
  try {
    db.prepare('DELETE FROM resumes WHERE user_id = ?').run(req.user.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

function extractSections(text) {
  const sections = {};
  const headings = [
    { key: 'summary', regex: /(?:summary|objective|profile|about)[:\s]*\n([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i },
    { key: 'experience', regex: /(?:experience|work history|employment)[:\s]*\n([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i },
    { key: 'education', regex: /(?:education|academic)[:\s]*\n([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i },
    { key: 'skills', regex: /(?:skills|technical skills|technologies)[:\s]*\n([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i },
    { key: 'projects', regex: /(?:projects|portfolio)[:\s]*\n([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i },
  ];

  for (const { key, regex } of headings) {
    const match = text.match(regex);
    if (match) {
      sections[key] = match[1].trim().slice(0, 800);
    }
  }

  const firstLine = text.split('\n').find((l) => l.trim().length > 0);
  if (firstLine) sections.name = firstLine.trim();

  return sections;
}
