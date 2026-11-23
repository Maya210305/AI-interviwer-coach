// server/middleware/auth.js — Supabase JWT verification middleware
// Firebase has been replaced by Supabase for all auth. Both verifyToken and
// verifySupabaseToken now verify Supabase JWTs so existing route definitions
// continue to work without changes.
import { verifySupabaseJWT, isSupabaseConfigured } from '../services/supabase.js';

/**
 * Verifies a Supabase JWT from the Authorization header.
 * Attaches the Supabase user as req.user (contains .id and .email).
 * Also stores the raw token as req.token for RLS-scoped Supabase queries.
 *
 * Route alias: verifyToken (previously Firebase) — same behaviour now.
 */
export async function verifyToken(req, res, next) {
  return verifySupabaseToken(req, res, next);
}

/**
 * Verifies the Supabase JWT from the Authorization header.
 * Attaches the decoded Supabase user to req.user and the raw token to req.token.
 */
export async function verifySupabaseToken(req, res, next) {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error:
        'Service Unavailable: Supabase is not configured. ' +
        'Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env.',
    });
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const user = await verifySupabaseJWT(token);
    req.user = user;   // { id, email, ... }
    req.token = token; // raw JWT — needed for RLS-scoped Supabase client
    next();
  } catch (error) {
    console.error('Supabase token verification failed:', error.message);
    return res.status(401).json({ error: 'Unauthorized: ' + error.message });
  }
}
