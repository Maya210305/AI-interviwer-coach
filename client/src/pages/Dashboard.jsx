// client/src/pages/Dashboard.jsx — User dashboard with stats, history, and detail modal
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3, Trophy, Target, Plus, ArrowRight,
  TrendingUp, Calendar, Briefcase, ChevronRight,
  X, Trash2, ChevronDown, ChevronUp, CheckCircle,
  XCircle, Lightbulb, MessageSquare, Star,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { getHistory, getStats, getInterview, deleteInterview } from '../services/api';
import Navbar from '../components/Navbar';
import ScoreRing from '../components/ScoreRing';
import { SkeletonCard, InlineSpinner } from '../components/LoadingSpinner';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.1 } }),
};

// Difficulty badge colors
const diffColors = {
  Easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const getGrade = (score) => {
  if (score >= 9) return { label: 'Excellent', color: 'text-green-500' };
  if (score >= 7) return { label: 'Good', color: 'text-blue-500' };
  if (score >= 5) return { label: 'Average', color: 'text-yellow-500' };
  return { label: 'Needs Work', color: 'text-red-500' };
};

// ── Interview Detail Modal ────────────────────────────────────────────────────
function InterviewDetailModal({ interviewId, onClose, onDelete }) {
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await getInterview(interviewId);
        setInterview(res.interview);
      } catch (err) {
        setError(err.message || 'Failed to load interview details');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [interviewId]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteInterview(interviewId);
      onDelete(interviewId);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to delete interview');
      setDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl my-8"
      >
        {/* Modal Card */}
        <div className="glass-card-strong p-6 md:p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Interview Details
            </h2>
            <div className="flex items-center gap-2">
              {!confirmDelete ? (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  aria-label="Delete interview"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-500">Delete?</span>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="text-xs px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    {deleting ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs px-3 py-1 bg-gray-200 dark:bg-dark-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <button
                onClick={onClose}
                id="close-detail-modal-btn"
                className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <p className="text-red-500 text-sm p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">{error}</p>
          ) : interview ? (
            <>
              {/* Meta */}
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-xs font-medium">
                  {interview.jobRole}
                </span>
                <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-xs font-medium">
                  {interview.interviewType}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${diffColors[interview.difficulty] || diffColors.Medium}`}>
                  {interview.difficulty}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-dark-500 text-gray-500 dark:text-gray-400 rounded-full text-xs flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(interview.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              </div>

              {/* Score Rings */}
              <div className="glass-card p-6 mb-4">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 text-center">Scores</h3>
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <ScoreRing score={interview.scores?.overallScore ?? 0} label="Overall" size="lg" />
                  <div className="flex flex-wrap gap-6 justify-center">
                    <ScoreRing score={interview.scores?.communicationScore ?? 0} label="Communication" size="md" />
                    <ScoreRing score={interview.scores?.technicalScore ?? 0} label="Technical" size="md" />
                    <ScoreRing score={interview.scores?.confidenceScore ?? 0} label="Confidence" size="md" />
                  </div>
                </div>
              </div>

              {/* Overall Tips */}
              {interview.overallTips?.length > 0 && (
                <div className="glass-card p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Personalized Tips</span>
                  </div>
                  <ul className="space-y-2">
                    {interview.overallTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <Star className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Questions Accordion */}
              {interview.questionsAndEvaluations?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    Question Breakdown
                  </h3>
                  <div className="space-y-2">
                    {interview.questionsAndEvaluations.map((qa, idx) => {
                      const ev = qa.evaluation;
                      const isExpanded = expandedIdx === idx;
                      const qGrade = ev ? getGrade(ev.overallScore || 0) : null;

                      return (
                        <div key={idx} className="glass-card overflow-hidden">
                          <button
                            onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                            id={`modal-q-${idx + 1}-toggle`}
                            className="w-full p-4 flex items-center justify-between gap-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-left"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                                Q{idx + 1}
                              </div>
                              <p className="text-sm text-gray-900 dark:text-gray-100 truncate">{qa.question}</p>
                            </div>
                            {qGrade && (
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className={`text-sm font-bold ${qGrade.color}`}>
                                  {ev.overallScore?.toFixed(1)}/10
                                </span>
                                {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                              </div>
                            )}
                          </button>

                          {isExpanded && (
                            <div className="border-t border-gray-200/50 dark:border-white/5 p-4 space-y-4">
                              {/* Your Answer */}
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
                                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Your Answer</span>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-dark-600/30 rounded-lg p-3 leading-relaxed">
                                  {qa.answer || <em className="text-gray-400">No answer provided</em>}
                                </p>
                              </div>

                              {/* Score explanation */}
                              {ev?.scoreExplanation && (
                                <div>
                                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">Why This Score</span>
                                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{ev.scoreExplanation}</p>
                                </div>
                              )}

                              {/* Strengths & Weaknesses */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {ev?.strengths?.length > 0 && (
                                  <div>
                                    <div className="flex items-center gap-1 mb-1">
                                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                      <span className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider">Strengths</span>
                                    </div>
                                    <ul className="space-y-0.5">
                                      {ev.strengths.map((s, si) => (
                                        <li key={si} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-1.5">
                                          <span className="text-green-400">•</span> {s}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                {ev?.weaknesses?.length > 0 && (
                                  <div>
                                    <div className="flex items-center gap-1 mb-1">
                                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                                      <span className="text-xs font-semibold text-red-500 dark:text-red-400 uppercase tracking-wider">To Improve</span>
                                    </div>
                                    <ul className="space-y-0.5">
                                      {ev.weaknesses.map((w, wi) => (
                                        <li key={wi} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-1.5">
                                          <span className="text-red-400">•</span> {w}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>

                              {/* Model Answer */}
                              {ev?.suggestedAnswer && (
                                <div>
                                  <div className="flex items-center gap-1 mb-2">
                                    <Lightbulb className="w-3.5 h-3.5 text-yellow-500" />
                                    <span className="text-xs font-semibold text-yellow-600 dark:text-yellow-400 uppercase tracking-wider">Model Answer</span>
                                  </div>
                                  <p className="text-xs text-gray-600 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/30 rounded-lg p-3 leading-relaxed">
                                    {ev.suggestedAnswer}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Dashboard Component ───────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedInterviewId, setSelectedInterviewId] = useState(null);

  const firstName = user?.displayName?.split(' ')[0] || 'there';

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, historyRes] = await Promise.all([getStats(), getHistory()]);
        setStats(statsRes);
        setHistory(historyRes.history || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleDeleteFromHistory = (deletedId) => {
    setHistory(prev => prev.filter(h => h.id !== deletedId));
    // Refresh stats
    getStats().then(setStats).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-16">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-gray-500 dark:text-gray-400 mb-1"
            >
              Welcome back 👋
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl font-extrabold text-gray-900 dark:text-gray-100"
            >
              Hello, {firstName}!
            </motion.h1>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              to="/chat"
              id="dashboard-chat-btn"
              className="btn-secondary text-sm"
            >
              <MessageSquare className="w-4 h-4" />
              AI Coach Chat
            </Link>
            <Link
              to="/setup"
              id="quick-start-btn"
              className="btn-primary text-sm"
            >
              <Plus className="w-4 h-4" />
              Start New Interview
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        {/* ── Stat Cards ──────────────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                icon: Trophy,
                label: 'Total Interviews',
                value: stats?.totalInterviews ?? 0,
                color: 'from-blue-500 to-cyan-500',
                suffix: '',
              },
              {
                icon: Target,
                label: 'Average Score',
                value: stats?.averageScore ?? 0,
                color: 'from-purple-500 to-pink-500',
                suffix: '/10',
              },
              {
                icon: TrendingUp,
                label: 'Best Score',
                value: stats?.bestScore ?? 0,
                color: 'from-green-500 to-teal-500',
                suffix: '/10',
              },
              {
                icon: BarChart3,
                label: 'This Month',
                value: history.filter(h => {
                  const d = new Date(h.createdAt);
                  const now = new Date();
                  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                }).length,
                color: 'from-orange-500 to-red-500',
                suffix: ' sessions',
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="glass-card p-5"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        )}

        {/* ── Charts + History ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Score Trend Chart */}
          <motion.div
            variants={fadeUp}
            custom={4}
            initial="hidden"
            animate="visible"
            className="glass-card p-6 lg:col-span-2"
          >
            <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-1">Score Trend</h2>
            <p className="text-xs text-gray-400 mb-5">Your last 7 interview scores</p>

            {loading ? (
              <div className="h-48 animate-pulse bg-gray-100 dark:bg-dark-600 rounded-xl" />
            ) : stats?.recentTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={stats.recentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(156,163,175,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(26,26,46,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="url(#lineGradient)"
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', r: 5, strokeWidth: 2, stroke: '#fff' }}
                  />
                  <defs>
                    <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
                Complete your first interview to see your trend
              </div>
            )}
          </motion.div>

          {/* Interview Type Breakdown */}
          <motion.div
            variants={fadeUp}
            custom={5}
            initial="hidden"
            animate="visible"
            className="glass-card p-6"
          >
            <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-1">By Type</h2>
            <p className="text-xs text-gray-400 mb-5">Interviews by category</p>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-8 bg-gray-100 dark:bg-dark-600 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : stats && Object.keys(stats.byType || {}).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(stats.byType).map(([type, data]) => (
                  <div key={type}>
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                      <span>{type}</span>
                      <span>{data.avgScore}/10 avg</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-dark-600 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full progress-bar"
                        style={{ width: `${(data.avgScore / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-400 text-sm text-center">
                No data yet.<br />Complete an interview to see breakdowns.
              </div>
            )}
          </motion.div>
        </div>

        {/* ── Recent Interviews ─────────────────────────────────────────────── */}
        <motion.div
          variants={fadeUp}
          custom={6}
          initial="hidden"
          animate="visible"
          className="mt-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Recent Interviews</h2>
            <span className="text-xs text-gray-400">{history.length} total</span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : history.length > 0 ? (
            <div className="space-y-3">
              {history.slice(0, 10).map((item) => {
                const grade = getGrade(item.scores?.overallScore || 0);
                return (
                  <motion.button
                    key={item.id}
                    whileHover={{ y: -1 }}
                    onClick={() => setSelectedInterviewId(item.id)}
                    id={`history-item-${item.id}`}
                    className="glass-card p-4 flex items-center justify-between gap-4 hover:shadow-glow-blue transition-all duration-200 w-full text-left"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                          {item.jobRole}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${diffColors[item.difficulty] || diffColors.Medium}`}>
                            {item.difficulty}
                          </span>
                          <span className="text-xs text-gray-400">{item.interviewType}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 flex-shrink-0">
                      <div className="text-right">
                        <div className={`text-lg font-extrabold ${grade.color}`}>
                          {item.scores?.overallScore?.toFixed(1) ?? '--'}
                          <span className="text-xs text-gray-400 font-normal">/10</span>
                        </div>
                        <div className={`text-xs ${grade.color}`}>{grade.label}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/20 dark:to-purple-900/20 flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-primary-500" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">No interviews yet</h3>
              <p className="text-sm text-gray-400 mb-6">Start your first mock interview to see your performance here</p>
              <Link to="/setup" id="empty-start-btn" className="btn-primary text-sm inline-flex">
                Start Your First Interview <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </motion.div>

        {/* Error state */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* ── Interview Detail Modal ─────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedInterviewId && (
          <InterviewDetailModal
            interviewId={selectedInterviewId}
            onClose={() => setSelectedInterviewId(null)}
            onDelete={handleDeleteFromHistory}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
