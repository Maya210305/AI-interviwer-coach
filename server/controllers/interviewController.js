// server/controllers/interviewController.js — Interview business logic (Supabase)
// Previously saved results to Firestore; now inserts into Supabase `interviews` table.
import { generateQuestions, evaluateAnswer, generateOverallTips } from '../services/gemini.js';
import { getSupabaseClient } from '../services/supabase.js';

/**
 * POST /api/interview/generate
 * Generates interview questions based on job role, type, and difficulty.
 * Optionally uses resume text for personalization.
 */
export async function handleGenerateQuestions(req, res, next) {
  try {
    const { jobRole, interviewType, difficulty, resumeText } = req.body;

    if (!jobRole || !interviewType || !difficulty) {
      return res.status(400).json({ error: 'jobRole, interviewType, and difficulty are required' });
    }

    const questions = await generateQuestions({
      jobRole,
      interviewType,
      difficulty,
      resumeText,
      count: 8,
    });

    res.json({ questions });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/interview/evaluate
 * Evaluates a single answer and returns scores + detailed feedback.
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
 * Computes overall scores, generates improvement tips, and saves to Supabase.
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

    const userId = req.user.id; // Supabase user UUID

    if (!questionsAndEvaluations || !Array.isArray(questionsAndEvaluations)) {
      return res.status(400).json({ error: 'questionsAndEvaluations array is required' });
    }

    const evaluations = questionsAndEvaluations.map((qa) => qa.evaluation);

    // Compute aggregate scores
    const avgScore = (field) =>
      Math.round(
        (evaluations.reduce((sum, e) => sum + (e[field] || 0), 0) / evaluations.length) * 10
      ) / 10;

    const overallScore       = avgScore('overallScore');
    const communicationScore = avgScore('communicationScore');
    const technicalScore     = avgScore('technicalScore');
    const confidenceScore    = avgScore('confidenceScore');

    // Generate personalized overall tips via Claude
    const overallTips = await generateOverallTips(evaluations, jobRole);

    // ── Save to Supabase ───────────────────────────────────────────────────────
    const supabase = getSupabaseClient(req.token);

    const { data, error } = await supabase
      .from('interviews')
      .insert({
        user_id:                  userId,
        session_id:               sessionId || null,
        job_role:                 jobRole,
        interview_type:           interviewType,
        difficulty,
        duration:                 duration || 0,
        scores: {
          overallScore,
          communicationScore,
          technicalScore,
          confidenceScore,
        },
        questions_and_evaluations: questionsAndEvaluations,
        overall_tips:              overallTips,
      })
      .select('id')
      .single();

    if (error) {
      console.error('❌ Failed to save interview:', error.message);
      throw Object.assign(
        new Error('Failed to save interview: ' + error.message),
        { statusCode: 500 }
      );
    }

    res.json({
      interviewId: data.id,
      scores: { overallScore, communicationScore, technicalScore, confidenceScore },
      overallTips,
    });
  } catch (error) {
    next(error);
  }
}
