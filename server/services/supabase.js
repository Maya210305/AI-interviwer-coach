// server/services/supabase.js — Supabase client + auth token verification
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL      = process.env.SUPABASE_URL      || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

/**
 * Returns true if Supabase credentials are configured.
 */
export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY &&
    !SUPABASE_URL.includes('your_supabase') &&
    !SUPABASE_ANON_KEY.includes('your_supabase'));
}

/**
 * Creates a base (anonymous) Supabase client.
 * Used for admin-level operations (e.g. verifying tokens via getUser).
 */
export function getBaseSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw Object.assign(
      new Error('Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env'),
      { statusCode: 503 }
    );
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

/**
 * Creates a user-scoped Supabase client by passing the user's JWT in the
 * Authorization header. This makes all DB operations subject to RLS policies
 * as that specific user.
 *
 * @param {string} userToken — The user's Supabase JWT (from Authorization header)
 */
export function getSupabaseClient(userToken) {
  if (!isSupabaseConfigured()) {
    throw Object.assign(
      new Error('Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env'),
      { statusCode: 503 }
    );
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Verifies a Supabase JWT and returns the user object.
 * Throws a 401 error if the token is invalid or expired.
 *
 * @param {string} token — The raw JWT from the Authorization header
 * @returns {Promise<object>} Supabase user object { id, email, ... }
 */
export async function verifySupabaseJWT(token) {
  const supabase = getBaseSupabaseClient();
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    throw Object.assign(
      new Error('Unauthorized: Invalid or expired Supabase token'),
      { statusCode: 401 }
    );
  }

  return data.user;
}
