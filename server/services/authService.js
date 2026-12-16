// server/services/authService.js — Password hashing, JWT tokens, and Google OAuth
import crypto from 'crypto';

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret() {
  return process.env.JWT_SECRET || process.env.GOOGLE_CLIENT_SECRET || 'interviewai-local-dev-secret-change-me';
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function base64UrlEncode(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signJwt(payload, expiresInSeconds = TOKEN_TTL_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds }));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${signature}`;
}

export function verifyJwt(token) {
  if (!token || typeof token !== 'string') {
    throw Object.assign(new Error('Unauthorized: Missing token'), { statusCode: 401 });
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw Object.assign(new Error('Unauthorized: Malformed token'), { statusCode: 401 });
  }
  const [header, body, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    throw Object.assign(new Error('Unauthorized: Invalid token signature'), { statusCode: 401 });
  }
  const decoded = JSON.parse(base64UrlDecode(body));
  if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
    throw Object.assign(new Error('Unauthorized: Token expired'), { statusCode: 401 });
  }
  return decoded;
}

export function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    avatarUrl: row.avatar_url || null,
    provider: row.provider || 'email',
    createdAt: row.created_at,
  };
}

/**
 * Verifies a Google credential (ID token), OAuth access_token, or authorization code
 * and returns the normalized Google user profile { googleId, email, displayName, avatarUrl }.
 */
export async function verifyGoogleAuth({ credential, accessToken, code, redirectUri }) {
  const clientId = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId) {
    throw Object.assign(new Error('Google OAuth Client ID is not configured on the server'), { statusCode: 503 });
  }

  // 1) Exchange authorization code if provided
  let resolvedAccessToken = accessToken;
  let resolvedIdToken = credential;

  if (code) {
    if (!clientSecret) {
      throw Object.assign(new Error('GOOGLE_CLIENT_SECRET is not configured on the server'), { statusCode: 503 });
    }
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri || 'postmessage',
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || tokenData.error) {
      throw Object.assign(
        new Error('Google token exchange failed: ' + (tokenData.error_description || tokenData.error || 'Unknown error')),
        { statusCode: 401 }
      );
    }
    resolvedAccessToken = tokenData.access_token;
    resolvedIdToken = tokenData.id_token;
  }

  // 2) Verify ID token if available
  if (resolvedIdToken) {
    const infoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(resolvedIdToken)}`
    );
    const info = await infoRes.json();
    if (!infoRes.ok || info.error || !info.email) {
      throw Object.assign(new Error('Invalid Google ID token'), { statusCode: 401 });
    }
    if (info.aud !== clientId) {
      throw Object.assign(new Error('Google token audience mismatch'), { statusCode: 401 });
    }
    return {
      googleId: info.sub,
      email: info.email.toLowerCase(),
      displayName: info.name || info.email.split('@')[0],
      avatarUrl: info.picture || null,
    };
  }

  // 3) Verify OAuth access token via Google userinfo endpoint
  if (resolvedAccessToken) {
    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${resolvedAccessToken}` },
    });
    const profile = await userRes.json();
    if (!userRes.ok || !profile.email) {
      throw Object.assign(new Error('Failed to verify Google access token'), { statusCode: 401 });
    }
    return {
      googleId: profile.sub,
      email: profile.email.toLowerCase(),
      displayName: profile.name || profile.email.split('@')[0],
      avatarUrl: profile.picture || null,
    };
  }

  throw Object.assign(new Error('Google credential, accessToken, or code is required'), { statusCode: 400 });
}
