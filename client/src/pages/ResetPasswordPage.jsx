// client/src/pages/ResetPasswordPage.jsx — Set new password after clicking email link
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Lock, Eye, EyeOff, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '../services/supabase';
import { InlineSpinner } from '../components/LoadingSpinner';

export default function ResetPasswordPage() {
  const navigate = useNavigate();

  const [password, setPassword]     = useState('');
  const [confirm, setConfirm]       = useState('');
  const [showPw, setShowPw]         = useState(false);
  const [loading, setLoading]       = useState(false);
  const [done, setDone]             = useState(false);
  const [error, setError]           = useState('');
  const [sessionReady, setSessionReady] = useState(false);

  // Supabase fires PASSWORD_RECOVERY event after the user clicks the email link.
  // This gives us an active session so we can call updateUser.
  useEffect(() => {
    if (!supabase) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setSessionReady(true);
      }
    });

    // If navigated here directly with a valid session already active
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSessionReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) throw err;
      setDone(true);
      // Redirect to dashboard after short delay
      setTimeout(() => navigate('/dashboard', { replace: true }), 2500);
    } catch (err) {
      const m = (err.message || '').toLowerCase();
      if (m.includes('same password'))
        setError('New password must be different from your current password.');
      else if (m.includes('weak') || m.includes('should be at least'))
        setError('Password must be at least 6 characters.');
      else
        setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
              {done ? 'Password updated!' : 'Set a new password'}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {done
                ? 'Redirecting you to the dashboard…'
                : 'Choose a strong password for your account'}
            </p>
          </div>

          {/* ── Success state ── */}
          {done ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </div>
              <p className="text-gray-300 text-sm">Taking you to your dashboard…</p>
            </motion.div>
          ) : !sessionReady ? (
            /* ── No valid reset session ── */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="w-14 h-14 rounded-full bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-yellow-400" />
              </div>
              <p className="text-gray-300 text-sm">
                This reset link has expired or is invalid.
              </p>
              <Link
                to="/forgot-password"
                className="btn-primary inline-flex items-center gap-2 text-sm py-2 px-4"
              >
                Request a new link <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          ) : (
            /* ── New password form ── */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* New password */}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  id="reset-password-input"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="New password"
                  required
                  minLength={6}
                  autoFocus
                  className="input-field pl-10 pr-10 bg-dark-700 border-white/10 text-white placeholder-gray-500 focus:ring-primary-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Confirm password */}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  id="reset-confirm-input"
                  value={confirm}
                  onChange={(e) => { setConfirm(e.target.value); setError(''); }}
                  placeholder="Confirm new password"
                  required
                  minLength={6}
                  className="input-field pl-10 bg-dark-700 border-white/10 text-white placeholder-gray-500 focus:ring-primary-500"
                />
              </div>

              {/* Strength hint */}
              {password.length > 0 && password.length < 6 && (
                <p className="text-xs text-yellow-400">Password needs at least 6 characters.</p>
              )}

              {/* Error */}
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
                id="reset-submit-btn"
                disabled={loading}
                className="btn-primary w-full py-3 text-sm"
              >
                {loading ? (
                  <><InlineSpinner className="w-4 h-4" /> Updating password…</>
                ) : (
                  <>Update password <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
