// server/controllers/interviewController.js — Interview business logic (SQLite + Gemini)
import crypto from 'crypto';
import db from '../services/db.js';
import { generateQuestions, evaluateAnswer, generateOverallTips } from '../services/gemini.js';

/**
 * POST /api/interview/generate
 */
export async function handleGenerateQuestions(req, res, next) {
  try {
    const { jobRole, interviewType, difficulty, resumeText, count } = req.body;

    if (!jobRole || !interviewType || !difficulty) {
      return res.status(400).json({ error: 'jobRole, interviewType, and difficulty are required' });
    }

    const questionCount = Math.min(12, Math.max(3, Number(count) || 8));

    const questions = await generateQuestions({
      jobRole,
      interviewType,
      difficulty,
      resumeText,
      count: questionCount,
    });

    res.json({ questions });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/interview/evaluate
 */
export async function handleEvaluateAnswer(req, res, next) {
  try {
    const { question, answer, jobRole, interviewType, difficulty } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ error: 'question and answer are required' });
    }

    const evaluation = await evaluateAnswer({
      question,
      answer,
      jobRole: jobRole || 'Software Engineer',
      interviewType: interviewType || 'Technical',
      difficulty: difficulty || 'Medium',
    });

    res.json({ evaluation });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/interview/finalize
 */
export async function handleFinalizeInterview(req, res, next) {
  try {
    const {
      sessionId,
      jobRole,
      interviewType,
      difficulty,
      questionsAndEvaluations,
      duration,
    } = req.body;

    const userId = req.user.id;

    if (!questionsAndEvaluations || !Array.isArray(questionsAndEvaluations) || questionsAndEvaluations.length === 0) {
      return res.status(400).json({ error: 'questionsAndEvaluations non-empty array is required' });
    }

    const evaluations = questionsAndEvaluations.map((qa) => qa.evaluation);

    const avgScore = (field) =>
      Math.round(
        (evaluations.reduce((sum, e) => sum + (e?.[field] || 0), 0) / evaluations.length) * 10
      ) / 10;

    const scores = {
      overallScore: avgScore('overallScore'),
      communicationScore: avgScore('communicationScore'),
      technicalScore: avgScore('technicalScore'),
      confidenceScore: avgScore('confidenceScore'),
    };

    const overallTips = await generateOverallTips(evaluations, jobRole);

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO interviews (
        id, user_id, session_id, job_role, interview_type, difficulty,
        duration, scores, questions_and_evaluations, overall_tips, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      userId,
      sessionId || null,
      jobRole || 'Software Engineer',
      interviewType || 'Technical',
      difficulty || 'Medium',
      Number(duration) || 0,
      JSON.stringify(scores),
      JSON.stringify(questionsAndEvaluations),
      JSON.stringify(overallTips),
      createdAt
    );

    res.json({
      interviewId: id,
      scores,
      overallTips,
    });
  } catch (error) {
    next(error);
  }
}
