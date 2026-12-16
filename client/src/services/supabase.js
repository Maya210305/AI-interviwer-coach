// client/src/services/supabase.js — Supabase client for the frontend
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const PLACEHOLDERS = ['', 'your_supabase_project_url_here', 'your_supabase_anon_key_here'];

export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const IS_SUPABASE_CONFIGURED =
  !IS_DEMO_MODE &&
  !PLACEHOLDERS.includes(supabaseUrl) &&
  !PLACEHOLDERS.includes(supabaseAnonKey);

/**
 * Supabase client instance — used for auth and optionally direct DB queries.
 * Auth tokens from this client are sent to the Express server for API calls.
 */
export const supabase = IS_SUPABASE_CONFIGURED
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export default supabase;
