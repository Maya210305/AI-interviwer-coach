// server/controllers/authController.js — Email/Password + Google OAuth authentication
import crypto from 'crypto';
import db from '../services/db.js';
import {
  hashPassword,
  verifyPassword,
  signJwt,
  formatUser,
  verifyGoogleAuth,
} from '../services/authService.js';

function issueSession(userRow) {
  const user = formatUser(userRow);
  const token = signJwt({ sub: user.id, email: user.email });
  return { user, token };
}

/**
 * POST /api/auth/register
 */
export function handleRegister(req, res, next) {
  try {
    const { email, password, displayName } = req.body || {};

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });
    }

    const id = crypto.randomUUID();
    const name = (displayName || '').trim() || normalizedEmail.split('@')[0];
    const passwordHash = hashPassword(password);
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, email, password_hash, display_name, provider, created_at)
      VALUES (?, ?, ?, ?, 'email', ?)
    `).run(id, normalizedEmail, passwordHash, name, createdAt);

    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return res.status(201).json(issueSession(row));
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 */
export function handleLogin(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);

    if (!row) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!row.password_hash) {
      return res.status(401).json({
        error: 'This account uses Google Sign-In. Please click "Continue with Google".',
      });
    }

    if (!verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    return res.json(issueSession(row));
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/google
 * Accepts { credential } (ID token), { accessToken }, or { code, redirectUri }.
 */
export async function handleGoogleLogin(req, res, next) {
  try {
    const profile = await verifyGoogleAuth(req.body || {});
    let row = db
      .prepare('SELECT * FROM users WHERE google_id = ? OR email = ?')
      .get(profile.googleId, profile.email);

    if (!row) {
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      db.prepare(`
        INSERT INTO users (id, email, display_name, avatar_url, google_id, provider, created_at)
        VALUES (?, ?, ?, ?, ?, 'google', ?)
      `).run(id, profile.email, profile.displayName, profile.avatarUrl, profile.googleId, createdAt);
      row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    } else {
      // Link Google ID and refresh avatar/display name if needed
      db.prepare(`
        UPDATE users
        SET google_id = COALESCE(google_id, ?),
            avatar_url = COALESCE(?, avatar_url),
            display_name = CASE WHEN display_name = '' THEN ? ELSE display_name END
        WHERE id = ?
      `).run(profile.googleId, profile.avatarUrl, profile.displayName, row.id);
      row = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
    }

    return res.json(issueSession(row));
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/google/redirect
 * Server-side OAuth redirect fallback.
 */
export function handleGoogleRedirect(req, res) {
  const clientId = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  const serverOrigin = `${req.protocol}://${req.get('host')}`;
  const redirectUri = `${serverOrigin}/api/auth/google/callback`;

  if (!clientId) {
    return res.status(503).json({ error: 'Google Client ID is not configured' });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

/**
 * GET /api/auth/google/callback
 * Handles Google OAuth redirect callback and passes JWT back to frontend.
 */
export async function handleGoogleCallback(req, res) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const { code, error: oauthErr } = req.query;

  if (oauthErr || !code) {
    const msg = encodeURIComponent(oauthErr || 'Google authentication was cancelled');
    return res.redirect(`${clientUrl}/login?error=${msg}`);
  }

  try {
    const serverOrigin = `${req.protocol}://${req.get('host')}`;
    const redirectUri = `${serverOrigin}/api/auth/google/callback`;
    const profile = await verifyGoogleAuth({ code: String(code), redirectUri });

    let row = db
      .prepare('SELECT * FROM users WHERE google_id = ? OR email = ?')
      .get(profile.googleId, profile.email);

    if (!row) {
      const id = crypto.randomUUID();
      db.prepare(`
        INSERT INTO users (id, email, display_name, avatar_url, google_id, provider, created_at)
        VALUES (?, ?, ?, ?, ?, 'google', ?)
      `).run(id, profile.email, profile.displayName, profile.avatarUrl, profile.googleId, new Date().toISOString());
      row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    }

    const { token } = issueSession(row);
    return res.redirect(`${clientUrl}/login?token=${encodeURIComponent(token)}`);
  } catch (err) {
    const msg = encodeURIComponent(err.message || 'Google login failed');
    return res.redirect(`${clientUrl}/login?error=${msg}`);
  }
}

/**
 * GET /api/auth/me
 */
export function handleGetMe(req, res) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json({ user: formatUser(row) });
}

/**
 * POST /api/auth/forgot-password
 */
export function handleForgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(normalizedEmail);

    if (!user) {
      // Return generic success to avoid email enumeration
      return res.json({
        success: true,
        message: 'If an account exists for this email, a password reset link has been generated.',
      });
    }

    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = Date.now() + 30 * 60 * 1000; // 30 minutes
    db.prepare('INSERT INTO password_resets (token, user_id, expires_at, used) VALUES (?, ?, ?, 0)')
      .run(token, user.id, expiresAt);

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password?token=${token}`;

    return res.json({
      success: true,
      message: 'Password reset link generated.',
      resetUrl,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/reset-password
 */
export function handleResetPassword(req, res, next) {
  try {
    const { token, password } = req.body || {};
    if (!token || !password || password.length < 6) {
      return res.status(400).json({ error: 'Valid reset token and password (6+ chars) are required' });
    }

    const reset = db.prepare('SELECT * FROM password_resets WHERE token = ?').get(token);
    if (!reset || reset.used || reset.expires_at < Date.now()) {
      return res.status(400).json({ error: 'This reset link has expired or is invalid' });
    }

    const passwordHash = hashPassword(password);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, reset.user_id);
    db.prepare('UPDATE password_resets SET used = 1 WHERE token = ?').run(token);

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(reset.user_id);
    return res.json({ success: true, ...issueSession(userRow) });
  } catch (error) {
    next(error);
  }
}
