// server/middleware/auth.js — JWT verification middleware backed by SQLite users
import db from '../services/db.js';
import { verifyJwt, formatUser } from '../services/authService.js';

/**
 * Verifies the Bearer JWT from Authorization header and attaches req.user.
 */
export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const decoded = verifyJwt(token);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.sub);
    if (!userRow) {
      return res.status(401).json({ error: 'Unauthorized: User account no longer exists' });
    }
    req.user = formatUser(userRow);
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({ error: error.message || 'Unauthorized: Invalid token' });
  }
}

export const verifySupabaseToken = verifyToken;
