// server/controllers/userController.js — User data controller (Supabase)
// Previously used Firebase Firestore; now queries the Supabase `interviews` table.
import { getSupabaseClient } from '../services/supabase.js';

/**
 * GET /api/user/interview/:id
 * Returns the full details of a single interview session by UUID.
 */
export async function handleGetInterview(req, res, next) {
  try {
    const userId = req.user.id; // Supabase user id (UUID)
    const { id } = req.params;
    const supabase = getSupabaseClient(req.token);

    const { data, error } = await supabase
      .from('interviews')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    if (data.user_id !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ interview: data });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/user/interview/:id
 * Deletes a single interview session (must belong to the authenticated user).
 */
export async function handleDeleteInterview(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const supabase = getSupabaseClient(req.token);

    // Check ownership first
    const { data, error: fetchErr } = await supabase
      .from('interviews')
      .select('id, user_id')
      .eq('id', id)
      .single();

    if (fetchErr || !data) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    if (data.user_id !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { error: deleteErr } = await supabase
      .from('interviews')
      .delete()
      .eq('id', id);

    if (deleteErr) {
      throw Object.assign(new Error('Failed to delete interview: ' + deleteErr.message), { statusCode: 500 });
    }

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/user/history
 * Returns the authenticated user's past interview sessions, newest first.
 */
export async function handleGetHistory(req, res, next) {
  try {
    const supabase = getSupabaseClient(req.token);

    const { data, error } = await supabase
      .from('interviews')
      .select(
        'id, session_id, job_role, interview_type, difficulty, duration, scores, overall_tips, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      throw Object.assign(new Error('Failed to fetch history: ' + error.message), { statusCode: 500 });
    }

    res.json({ history: data || [] });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/user/stats
 * Returns aggregate performance statistics across all interviews.
 */
export async function handleGetStats(req, res, next) {
  try {
    const supabase = getSupabaseClient(req.token);

    const { data: interviews, error } = await supabase
      .from('interviews')
      .select('scores, interview_type, difficulty, created_at')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      throw Object.assign(new Error('Failed to fetch stats: ' + error.message), { statusCode: 500 });
    }

    if (!interviews || interviews.length === 0) {
      return res.json({
        totalInterviews: 0,
        averageScore: 0,
        bestScore: 0,
        recentTrend: [],
        byType: {},
        byDifficulty: {},
      });
    }

    // Compute aggregates
    const scores = interviews.map((i) => i.scores?.overallScore || 0);
    const averageScore =
      Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
    const bestScore = Math.max(...scores);

    // Last 7 interviews for trend chart
    const recentTrend = interviews
      .slice(0, 7)
      .reverse()
      .map((i, idx) => ({
        label: `#${idx + 1}`,
        score: i.scores?.overallScore || 0,
        date: i.created_at?.slice(0, 10),
      }));

    // Group by interview type
    const byType = interviews.reduce((acc, i) => {
      const type = i.interview_type || 'Unknown';
      if (!acc[type]) acc[type] = { count: 0, totalScore: 0 };
      acc[type].count++;
      acc[type].totalScore += i.scores?.overallScore || 0;
      acc[type].avgScore =
        Math.round((acc[type].totalScore / acc[type].count) * 10) / 10;
      return acc;
    }, {});

    // Group by difficulty
    const byDifficulty = interviews.reduce((acc, i) => {
      const diff = i.difficulty || 'Unknown';
      if (!acc[diff]) acc[diff] = 0;
      acc[diff]++;
      return acc;
    }, {});

    res.json({
      totalInterviews: interviews.length,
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
