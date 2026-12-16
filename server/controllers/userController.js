// server/controllers/userController.js — User interview history & analytics (SQLite)
import db from '../services/db.js';

function safeParseJson(value, fallback) {
  if (typeof value !== 'string') return value ?? fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function formatInterview(row) {
  if (!row) return null;
  return {
    id: row.id,
    sessionId: row.session_id ?? null,
    jobRole: row.job_role,
    interviewType: row.interview_type,
    difficulty: row.difficulty,
    duration: row.duration ?? 0,
    scores: safeParseJson(row.scores, {}),
    questionsAndEvaluations: safeParseJson(row.questions_and_evaluations, []),
    overallTips: safeParseJson(row.overall_tips, []),
    createdAt: row.created_at,
  };
}

/**
 * GET /api/user/interview/:id
 */
export function handleGetInterview(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const row = db.prepare('SELECT * FROM interviews WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Interview not found' });
    if (row.user_id !== userId) return res.status(403).json({ error: 'Forbidden' });

    res.json({ interview: formatInterview(row) });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/user/interview/:id
 */
export function handleDeleteInterview(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const row = db.prepare('SELECT id, user_id FROM interviews WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Interview not found' });
    if (row.user_id !== userId) return res.status(403).json({ error: 'Forbidden' });

    db.prepare('DELETE FROM interviews WHERE id = ? AND user_id = ?').run(id, userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/user/history
 */
export function handleGetHistory(req, res, next) {
  try {
    const rows = db.prepare(`
      SELECT id, session_id, job_role, interview_type, difficulty, duration, scores, overall_tips, created_at
      FROM interviews
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 30
    `).all(req.user.id);

    res.json({ history: rows.map(formatInterview) });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/user/stats
 */
export function handleGetStats(req, res, next) {
  try {
    const rows = db.prepare(`
      SELECT scores, interview_type, difficulty, created_at
      FROM interviews
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(req.user.id);

    if (!rows.length) {
      return res.json({
        totalInterviews: 0,
        averageScore: 0,
        bestScore: 0,
        recentTrend: [],
        byType: {},
        byDifficulty: {},
      });
    }

    const parsed = rows.map((r) => ({
      ...r,
      scores: safeParseJson(r.scores, {}),
    }));

    const scores = parsed.map((i) => i.scores?.overallScore || 0);
    const averageScore = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
    const bestScore = Math.max(...scores);

    const recentTrend = parsed
      .slice(0, 7)
      .reverse()
      .map((i, idx) => ({
        label: `#${idx + 1}`,
        score: i.scores?.overallScore || 0,
        date: i.created_at?.slice(0, 10),
      }));

    const byType = parsed.reduce((acc, i) => {
      const type = i.interview_type || 'Unknown';
      if (!acc[type]) acc[type] = { count: 0, totalScore: 0 };
      acc[type].count++;
      acc[type].totalScore += i.scores?.overallScore || 0;
      acc[type].avgScore = Math.round((acc[type].totalScore / acc[type].count) * 10) / 10;
      return acc;
    }, {});

    const byDifficulty = parsed.reduce((acc, i) => {
      const diff = i.difficulty || 'Unknown';
      acc[diff] = (acc[diff] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalInterviews: parsed.length,
      averageScore,
      bestScore,
      recentTrend,
      byType,
      byDifficulty,
    });
  } catch (error) {
    next(error);
  }
}
