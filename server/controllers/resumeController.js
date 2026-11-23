// server/controllers/resumeController.js — Resume PDF parsing controller
// pdf-parse is a CJS-only package; use createRequire for ESM compatibility
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import { getDb } from '../services/firebase.js';


/**
 * POST /api/resume/parse
 * Accepts a PDF file upload, extracts text, and stores in Firestore.
 */
export async function handleResumeUpload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    // Parse PDF from buffer
    const data = await pdfParse(req.file.buffer);
    const resumeText = data.text;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(422).json({ error: 'Could not extract meaningful text from the PDF' });
    }

    // Extract basic sections with regex heuristics
    const parsed = extractSections(resumeText);

    // Save to Firestore under user's document
    const uid = req.user.uid;
    const db = getDb();
    await db.collection('resumes').doc(uid).set({
      uid,
      rawText: resumeText,
      parsed,
      fileName: req.file.originalname,
      uploadedAt: new Date().toISOString(),
    });

    res.json({
      success: true,
      fileName: req.file.originalname,
      charCount: resumeText.length,
      rawText: resumeText.slice(0, 3000), // Provide raw text for question personalization
      parsed,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Simple regex-based section extractor.
 * Looks for common resume headings and extracts text after them.
 */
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
      sections[key] = match[1].trim().slice(0, 800); // limit section length
    }
  }

  // Extract name from first line
  const firstLine = text.split('\n').find(l => l.trim().length > 0);
  if (firstLine) sections.name = firstLine.trim();

  return sections;
}
