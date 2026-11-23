// client/src/pages/AuthPage.jsx — Login and Signup pages
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Eye, EyeOff, Mail, Lock, User, ArrowRight, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { InlineSpinner } from '../components/LoadingSpinner';
import { IS_SUPABASE_CONFIGURED } from '../services/supabase';

/**
 * Shared Auth page component — switches between Login and Signup modes
 * based on the `mode` prop.
 */
export function LoginPage() { return <AuthPage mode="login" />; }
export function SignupPage() { return <AuthPage mode="signup" />; }

function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';


  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmEmail, setConfirmEmail] = useState(''); // set when email confirmation is needed

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await login(form.email, form.password);
        navigate(from, { replace: true });
      } else {
        const result = await register(form.email, form.password, form.name);
        // If Supabase returns a user but no session, email confirmation is required
        if (result?.user && !result?.session) {
          setConfirmEmail(form.email);
        } else {
          navigate(from, { replace: true });
        }
      }
    } catch (err) {
      // Show the real error message — Supabase gives human-readable messages
      setError(friendlyError(err.message || err.code || String(err)));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyError(err.message || err.code || String(err)));
    } finally {
      setGoogleLoading(false);
    }
  };

  // ── Email confirmation screen ────────────────────────────────────────────────
  if (confirmEmail) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-16 relative overflow-hidden">
        <div className="orb w-96 h-96 bg-primary-700 -top-48 -left-48" />
        <div className="orb w-96 h-96 bg-purple-700 -bottom-48 -right-48" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="bg-dark-800/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto mb-5">
              <Mail className="w-8 h-8 text-green-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Check your inbox</h1>
            <p className="text-gray-400 text-sm mb-2">We sent a confirmation link to</p>
            <p className="font-semibold text-white text-sm mb-6 break-all">{confirmEmail}</p>
            <p className="text-gray-500 text-xs mb-6">
              Click the link in the email to activate your account, then come back and sign in.
            </p>
            <Link
              to="/login"
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              Go to Sign In <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background orbs */}
      <div className="orb w-96 h-96 bg-primary-700 -top-48 -left-48" />
      <div className="orb w-96 h-96 bg-purple-700 -bottom-48 -right-48" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-dark-800/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-white mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow-blue">
                <Brain className="w-6 h-6 text-white" />
              </div>
              InterviewAI
            </Link>
            <h1 className="text-2xl font-bold text-white mt-2">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {isLogin ? 'Sign in to continue practicing' : 'Start your interview prep journey'}
            </p>
          </div>

          {/* Supabase Not Configured Banner */}
          {!IS_SUPABASE_CONFIGURED && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 mb-5 px-3 py-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Setup Required</strong> — Supabase credentials are not configured.
                Open <code className="bg-red-500/10 px-1 rounded">client/.env</code> and set{' '}
                <code className="bg-red-500/10 px-1 rounded">VITE_SUPABASE_URL</code> and{' '}
                <code className="bg-red-500/10 px-1 rounded">VITE_SUPABASE_ANON_KEY</code>.
              </span>
            </motion.div>
          )}

          {/* Google OAuth */}

          <button
            onClick={handleGoogle}
            disabled={googleLoading || loading}
            id="google-auth-btn"
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-medium text-sm transition-all duration-200 disabled:opacity-50 mb-5"
          >
            {googleLoading ? (
              <InlineSpinner className="w-4 h-4" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-gray-500">or continue with email</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  name="name"
                  id="name-input"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Full name"
                  required={!isLogin}
                  className="input-field pl-10 bg-dark-700 border-white/10 text-white placeholder-gray-500 focus:ring-primary-500"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="email"
                name="email"
                id="email-input"
                value={form.email}
                onChange={handleChange}
                placeholder="Email address"
                required
                className="input-field pl-10 bg-dark-700 border-white/10 text-white placeholder-gray-500 focus:ring-primary-500"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showPw ? 'text' : 'password'}
                name="password"
                id="password-input"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                required
                minLength={6}
                className="input-field pl-10 pr-10 bg-dark-700 border-white/10 text-white placeholder-gray-500 focus:ring-primary-500"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                id="toggle-password-btn"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Forgot password link — login only */}
            {isLogin && (
              <div className="text-right -mt-1">
                <Link
                  to="/forgot-password"
                  id="forgot-password-link"
                  className="text-xs text-gray-400 hover:text-primary-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
            )}

            {/* Error message */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              id="auth-submit-btn"
              disabled={loading || googleLoading}
              className="btn-primary w-full py-3 text-sm"
            >
              {loading ? (
                <><InlineSpinner className="w-4 h-4" /> {isLogin ? 'Signing in...' : 'Creating account...'}</>
              ) : (
                <>{isLogin ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          {/* Switch mode */}
          <p className="text-center text-sm text-gray-400 mt-6">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <Link
              to={isLogin ? '/signup' : '/login'}
              className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
            >
              {isLogin ? 'Sign up free' : 'Sign in'}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// Convert Supabase/auth error messages to user-friendly text
function friendlyError(message) {
  if (!message) return 'Something went wrong. Please try again.';
  const m = message.toLowerCase();

  // Supabase-specific messages
  if (m.includes('invalid login credentials') || m.includes('invalid_credentials'))
    return 'Incorrect email or password. Please try again.';
  if (m.includes('email not confirmed'))
    return 'Please check your inbox and confirm your email before signing in.';
  if (m.includes('user already registered') || m.includes('already been registered'))
    return 'An account with this email already exists. Try signing in.';
  if (m.includes('password should be at least'))
    return 'Password must be at least 6 characters.';
  if (m.includes('unable to validate email address'))
    return 'Please enter a valid email address.';
  if (m.includes('email rate limit') || m.includes('too many requests') || m.includes('rate_limit'))
    return 'Too many attempts. Please wait a moment and try again.';
  if (m.includes('supabase is not configured') || m.includes('not configured'))
    return 'Database not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in client/.env';
  if (m.includes('fetch') || m.includes('networkerror') || m.includes('failed to fetch'))
    return 'Network error — check your internet connection and Supabase URL.';

  // Return the real message if it\'s not too technical
  if (message.length < 120) return message;
  return 'Something went wrong. Please try again.';
}
