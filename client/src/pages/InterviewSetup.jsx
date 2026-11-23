// client/src/pages/InterviewSetup.jsx — Interview configuration page
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ChevronDown, ArrowRight, Zap } from 'lucide-react';
import { generateQuestions } from '../services/api';
import { useInterview } from '../contexts/InterviewContext';
import Navbar from '../components/Navbar';
import { InlineSpinner } from '../components/LoadingSpinner';

// ─── Data ─────────────────────────────────────────────────────────────────────
const JOB_ROLES = [
  'Software Engineer', 'Senior Software Engineer', 'Frontend Developer',
  'Backend Developer', 'Full Stack Developer', 'React Developer',
  'Node.js Developer', 'Python Developer', 'Data Scientist',
  'Machine Learning Engineer', 'DevOps Engineer', 'Cloud Architect',
  'Product Manager', 'Project Manager', 'UX Designer',
  'Data Analyst', 'Business Analyst', 'Mobile Developer (iOS)',
  'Mobile Developer (Android)', 'QA Engineer', 'Cybersecurity Analyst',
  'Systems Architect', 'Tech Lead', 'Engineering Manager',
];

const INTERVIEW_TYPES = [
  {
    id: 'Technical',
    label: 'Technical',
    desc: 'Coding, system design, and problem-solving questions',
    emoji: '⚙️',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'Behavioral',
    label: 'Behavioral',
    desc: 'STAR-format questions about past experiences and teamwork',
    emoji: '🤝',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'HR',
    label: 'HR',
    desc: 'Culture fit, career goals, and soft skills assessment',
    emoji: '👔',
    color: 'from-green-500 to-teal-500',
  },
];

const DIFFICULTIES = [
  {
    id: 'Easy',
    label: 'Easy',
    desc: 'Entry-level, straightforward questions',
    color: 'border-green-400 text-green-600 dark:text-green-400',
    activeColor: 'bg-green-50 dark:bg-green-900/20 border-green-500',
    dot: 'bg-green-400',
  },
  {
    id: 'Medium',
    label: 'Medium',
    desc: 'Mid-level, requires solid knowledge',
    color: 'border-yellow-400 text-yellow-600 dark:text-yellow-400',
    activeColor: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500',
    dot: 'bg-yellow-400',
  },
  {
    id: 'Hard',
    label: 'Hard',
    desc: 'Senior-level, in-depth and challenging',
    color: 'border-red-400 text-red-600 dark:text-red-400',
    activeColor: 'bg-red-50 dark:bg-red-900/20 border-red-500',
    dot: 'bg-red-400',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function InterviewSetup() {
  const navigate = useNavigate();
  const { state, actions } = useInterview();

  const [jobRole, setJobRole] = useState(state.jobRole || '');
  const [roleSearch, setRoleSearch] = useState('');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [interviewType, setInterviewType] = useState(state.interviewType || 'Technical');
  const [difficulty, setDifficulty] = useState(state.difficulty || 'Medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const filteredRoles = JOB_ROLES.filter(r =>
    r.toLowerCase().includes(roleSearch.toLowerCase())
  );

  const handleRoleSelect = (role) => {
    setJobRole(role);
    setRoleSearch(role);
    setShowRoleDropdown(false);
  };

  const handleStart = async () => {
    if (!jobRole.trim()) {
      setError('Please select or enter a job role to continue.');
      return;
    }
    setLoading(true);
    setError('');

    // Save setup to context
    actions.setSetup({ jobRole, interviewType, difficulty });

    try {
      const res = await generateQuestions({
        jobRole,
        interviewType,
        difficulty,
        resumeText: state.resumeText || '',
      });
      actions.setQuestions(res.questions);
      navigate('/interview');
    } catch (err) {
      setError(err.message || 'Failed to generate questions. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 md:px-8 pt-24 pb-16">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
            Set Up Your Interview
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Configure your mock interview and our AI will generate personalized questions.
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* ── Job Role ──────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <label className="block font-semibold text-gray-900 dark:text-gray-100 mb-1">
              Job Role
            </label>
            <p className="text-xs text-gray-400 mb-3">
              Select from the list or type any custom role
            </p>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                id="job-role-input"
                value={roleSearch || jobRole}
                onChange={(e) => {
                  setRoleSearch(e.target.value);
                  setJobRole(e.target.value);
                  setShowRoleDropdown(true);
                  setError('');
                }}
                onFocus={() => setShowRoleDropdown(true)}
                placeholder="e.g. Senior React Developer"
                className="input-field pl-10 pr-10"
              />
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

              {/* Dropdown */}
              {showRoleDropdown && filteredRoles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute z-20 top-full left-0 right-0 mt-1 bg-white dark:bg-dark-700 border border-gray-200 dark:border-white/10 rounded-xl shadow-xl max-h-48 overflow-y-auto"
                >
                  {filteredRoles.map(role => (
                    <button
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {role}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Click outside to close */}
            {showRoleDropdown && (
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowRoleDropdown(false)}
              />
            )}
          </motion.div>

          {/* ── Interview Type ─────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <label className="block font-semibold text-gray-900 dark:text-gray-100 mb-1">
              Interview Type
            </label>
            <p className="text-xs text-gray-400 mb-4">Choose the style of interview you want to practice</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {INTERVIEW_TYPES.map(type => (
                <button
                  key={type.id}
                  id={`type-${type.id.toLowerCase()}-btn`}
                  onClick={() => setInterviewType(type.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    interviewType === type.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-white/10 hover:border-primary-300 dark:hover:border-primary-700'
                  }`}
                >
                  <div className="text-2xl mb-2">{type.emoji}</div>
                  <div className="font-semibold text-sm text-gray-900 dark:text-gray-100">{type.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5 leading-relaxed">{type.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* ── Difficulty ─────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <label className="block font-semibold text-gray-900 dark:text-gray-100 mb-1">
              Difficulty Level
            </label>
            <p className="text-xs text-gray-400 mb-4">Adjust question complexity to match your experience</p>

            <div className="grid grid-cols-3 gap-3">
              {DIFFICULTIES.map(diff => (
                <button
                  key={diff.id}
                  id={`diff-${diff.id.toLowerCase()}-btn`}
                  onClick={() => setDifficulty(diff.id)}
                  className={`p-4 rounded-xl border-2 text-center transition-all duration-200 ${
                    difficulty === diff.id
                      ? diff.activeColor
                      : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full ${diff.dot} mx-auto mb-2`} />
                  <div className="font-semibold text-sm text-gray-900 dark:text-gray-100">{diff.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{diff.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* ── Summary & Start ────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6"
          >
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Interview Summary</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {jobRole && (
                <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-xs font-medium">
                  {jobRole}
                </span>
              )}
              <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-xs font-medium">
                {interviewType}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                difficulty === 'Easy' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                difficulty === 'Medium' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
              }`}>
                {difficulty}
              </span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-dark-500 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium">
                8 Questions
              </span>
              {state.resumeText && (
                <span className="px-3 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 rounded-full text-xs font-medium">
                  ✓ Resume personalized
                </span>
              )}
            </div>

            {error && (
              <p className="text-red-500 dark:text-red-400 text-sm mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                {error}
              </p>
            )}

            <button
              onClick={handleStart}
              disabled={loading || !jobRole.trim()}
              id="start-interview-btn"
              className="btn-primary w-full py-4 text-base disabled:opacity-50"
            >
              {loading ? (
                <><InlineSpinner /> Generating questions with AI...</>
              ) : (
                <><Zap className="w-5 h-5" /> Start Interview <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
