// client/src/pages/ForgotPasswordPage.jsx — Forgot password flow
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { forgotPassword } from '../services/api';
import { InlineSpinner } from '../components/LoadingSpinner';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetUrl, setResetUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await forgotPassword(email);
      setResetUrl(res.resetUrl || '');
      setSent(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <div className="orb w-96 h-96 bg-primary-700 -top-48 -left-48" />
      <div className="orb w-96 h-96 bg-purple-700 -bottom-48 -right-48" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-dark-800/85 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-7">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-white mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow-blue">
                <Brain className="w-6 h-6 text-white" />
              </div>
              InterviewAI
            </Link>
            <h1 className="text-2xl font-bold text-white mt-1">Reset your password</h1>
            <p className="text-gray-400 text-sm mt-1">
              {sent
                ? 'Your password reset link is ready'
                : "Enter your email to generate a reset link"}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-4"
              >
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </div>
                </div>
                <p className="text-gray-300 text-sm">
                  Password reset requested for <span className="font-semibold text-white">{email}</span>
                </p>

                {resetUrl && (
                  <a
                    href={resetUrl}
                    className="btn-primary w-full py-3 text-sm"
                  >
                    Open Reset Password Page <ArrowRight className="w-4 h-4" />
                  </a>
                )}

                <div>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to sign in
                  </Link>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    id="forgot-email-input"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    placeholder="Email address"
                    required
                    autoFocus
                    className="w-full py-3 pl-10 pr-4 rounded-xl bg-dark-700 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  id="forgot-submit-btn"
                  disabled={loading}
                  className="btn-primary w-full py-3 text-sm"
                >
                  {loading ? (
                    <><InlineSpinner className="w-4 h-4" /> Generating link...</>
                  ) : (
                    <>Continue <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>

                <p className="text-center text-sm text-gray-400 mt-4">
                  Remember your password?{' '}
                  <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
                    Sign in
                  </Link>
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
