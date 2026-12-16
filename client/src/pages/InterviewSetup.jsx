// client/src/pages/InterviewSetup.jsx — Interview configuration page
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ChevronDown, ArrowRight, Zap, Briefcase,
  Check, X, Sparkles
} from 'lucide-react';
import { generateQuestions, getResume } from '../services/api';
import { useInterview } from '../contexts/InterviewContext';
import Navbar from '../components/Navbar';
import { InlineSpinner } from '../components/LoadingSpinner';

// ─── Data ─────────────────────────────────────────────────────────────────────
const ROLE_CATEGORIES = [
  {
    id: 'Engineering',
    label: 'Engineering',
    roles: [
      'Software Engineer',
      'Senior Software Engineer',
      'Frontend Developer',
      'Backend Developer',
      'Full Stack Developer',
      'React Developer',
      'Node.js Developer',
      'Python Developer',
      'Mobile Developer (iOS)',
      'Mobile Developer (Android)',
      'DevOps Engineer',
      'Cloud Architect',
      'QA Engineer',
      'Cybersecurity Analyst',
      'Systems Architect',
    ],
  },
  {
    id: 'Data & AI',
    label: 'Data & AI',
    roles: [
      'Data Scientist',
      'Machine Learning Engineer',
      'Data Analyst',
      'AI Engineer',
      'Data Engineer',
    ],
  },
  {
    id: 'Product & Design',
    label: 'Product & Design',
    roles: [
      'Product Manager',
      'Project Manager',
      'UX Designer',
      'UI/UX Researcher',
      'Business Analyst',
    ],
  },
  {
    id: 'Leadership',
    label: 'Leadership',
    roles: [
      'Tech Lead',
      'Engineering Manager',
      'VP of Engineering',
      'Scrum Master',
    ],
  },
];

const ALL_ROLES = ROLE_CATEGORIES.flatMap((c) => c.roles);

const QUICK_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'Product Manager',
  'DevOps Engineer',
  'UX Designer',
];

const INTERVIEW_TYPES = [
  {
    id: 'Technical',
    label: 'Technical',
    desc: 'Coding, system design, and problem-solving questions',
    emoji: '⚙️',
  },
  {
    id: 'Behavioral',
    label: 'Behavioral',
    desc: 'STAR-format questions about past experiences and teamwork',
    emoji: '🤝',
  },
  {
    id: 'HR',
    label: 'HR',
    desc: 'Culture fit, career goals, and soft skills assessment',
    emoji: '👔',
  },
];

const DIFFICULTIES = [
  {
    id: 'Easy',
    label: 'Easy',
    desc: 'Entry-level, straightforward questions',
    activeColor: 'bg-green-50 dark:bg-green-900/20 border-green-500',
    dot: 'bg-green-400',
  },
  {
    id: 'Medium',
    label: 'Medium',
    desc: 'Mid-level, requires solid knowledge',
    activeColor: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500',
    dot: 'bg-yellow-400',
  },
  {
    id: 'Hard',
    label: 'Hard',
    desc: 'Senior-level, in-depth and challenging',
    activeColor: 'bg-red-50 dark:bg-red-900/20 border-red-500',
    dot: 'bg-red-400',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function InterviewSetup() {
  const navigate = useNavigate();
  const { state, actions } = useInterview();
  const roleContainerRef = useRef(null);

  const [jobRole, setJobRole] = useState(state.jobRole || '');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [interviewType, setInterviewType] = useState(state.interviewType || 'Technical');
  const [difficulty, setDifficulty] = useState(state.difficulty || 'Medium');
  const [questionCount, setQuestionCount] = useState(8);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!state.resumeText) {
      getResume()
        .then((res) => {
          if (res?.resume?.rawText) {
            actions.setSetup({ resumeText: res.resume.rawText });
          }
        })
        .catch(() => {});
    }
  }, []);

  // Close dropdown cleanly on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (roleContainerRef.current && !roleContainerRef.current.contains(e.target)) {
        setShowRoleDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categoryRoles =
    activeCategory === 'All'
      ? ALL_ROLES
      : ROLE_CATEGORIES.find((c) => c.id === activeCategory)?.roles || ALL_ROLES;

  const query = jobRole.trim().toLowerCase();
  const filteredRoles = query
    ? categoryRoles.filter((r) => r.toLowerCase().includes(query))
    : categoryRoles;

  const isExactPreset = ALL_ROLES.some((r) => r.toLowerCase() === query);

  const handleRoleSelect = (role) => {
    setJobRole(role);
    setShowRoleDropdown(false);
    setError('');
  };

  const handleStart = async () => {
    const cleanRole = jobRole.trim();
    if (!cleanRole) {
      setError('Please select or enter a job role to continue.');
      return;
    }
    setLoading(true);
    setError('');

    actions.setSetup({ jobRole: cleanRole, interviewType, difficulty });

    try {
      const res = await generateQuestions({
        jobRole: cleanRole,
        interviewType,
        difficulty,
        resumeText: state.resumeText || '',
        count: questionCount,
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

      <div className="max-w-3xl mx-auto px-4 md:px-8 pt-24 pb-16">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
            Set Up Your Interview
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Pick your target role and interview preferences — Gemini AI will tailor every question.
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* ── Job Role ──────────────────────────────────────────────────── */}
          <motion.div
            ref={roleContainerRef}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 relative z-30"
          >
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                  <Briefcase className="w-3.5 h-3.5 text-white" />
                </div>
                <label htmlFor="job-role-input" className="font-semibold text-gray-900 dark:text-gray-100">
                  Target Job Role
                </label>
              </div>
              {jobRole.trim() && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                  <Check className="w-3 h-3" /> Selected
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Search, pick a popular role below, or type any custom job title
            </p>

            {/* Category filter tabs */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {['All', ...ROLE_CATEGORIES.map((c) => c.id)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setShowRoleDropdown(true);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-primary-500 text-white shadow-sm'
                      : 'bg-gray-100 dark:bg-dark-600 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search / Custom Role Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                type="text"
                id="job-role-input"
                value={jobRole}
                onChange={(e) => {
                  setJobRole(e.target.value);
                  setShowRoleDropdown(true);
                  setError('');
                }}
                onFocus={() => setShowRoleDropdown(true)}
                placeholder="Search or enter any role (e.g. Senior React Developer)"
                autoComplete="off"
                className="input-field pl-10 pr-16"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {jobRole && (
                  <button
                    type="button"
                    onClick={() => {
                      setJobRole('');
                      setShowRoleDropdown(true);
                    }}
                    aria-label="Clear job role"
                    className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowRoleDropdown((prev) => !prev)}
                  aria-label="Toggle roles list"
                  className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      showRoleDropdown ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {showRoleDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute z-40 top-full left-0 right-0 mt-2 bg-white dark:bg-dark-700 border border-gray-200 dark:border-white/10 rounded-xl shadow-2xl max-h-60 overflow-y-auto divide-y divide-gray-100 dark:divide-white/5"
                  >
                    {query && !isExactPreset && (
                      <button
                        type="button"
                        onClick={() => handleRoleSelect(jobRole.trim())}
                        className="w-full text-left px-4 py-2.5 text-sm flex items-center justify-between bg-primary-50/70 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 hover:bg-primary-100/80 dark:hover:bg-primary-900/35 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <Sparkles className="w-3.5 h-3.5" />
                          Use custom role: "{jobRole.trim()}"
                        </span>
                        <span className="text-xs opacity-75">Custom</span>
                      </button>
                    )}

                    {filteredRoles.length > 0 ? (
                      filteredRoles.map((role) => {
                        const selected = role.toLowerCase() === query;
                        return (
                          <button
                            key={role}
                            type="button"
                            onClick={() => handleRoleSelect(role)}
                            className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                              selected
                                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-semibold'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-dark-600'
                            }`}
                          >
                            <span>{role}</span>
                            {selected && <Check className="w-4 h-4 text-primary-500" />}
                          </button>
                        );
                      })
                    ) : (
                      !query && (
                        <div className="px-4 py-3 text-xs text-gray-400 text-center">
                          No matching preset roles — type any custom title above.
                        </div>
                      )
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Popular Quick-Pick Chips */}
            <div className="mt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                Popular Roles
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_ROLES.map((role) => {
                  const selected = jobRole.trim().toLowerCase() === role.toLowerCase();
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleRoleSelect(role)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                        selected
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/25 text-primary-600 dark:text-primary-400 shadow-sm'
                          : 'border-gray-200 dark:border-white/10 bg-white/60 dark:bg-dark-700/50 text-gray-600 dark:text-gray-300 hover:border-primary-300 dark:hover:border-primary-700'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* ── Interview Type ─────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 relative z-20"
          >
            <label className="block font-semibold text-gray-900 dark:text-gray-100 mb-1">
              Interview Type
            </label>
            <p className="text-xs text-gray-400 mb-4">Choose the style of interview you want to practice</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {INTERVIEW_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  id={`type-${type.id.toLowerCase()}-btn`}
                  onClick={() => setInterviewType(type.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer ${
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

          {/* ── Difficulty & Length ─────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6 relative z-10"
          >
            <label className="block font-semibold text-gray-900 dark:text-gray-100 mb-1">
              Difficulty Level
            </label>
            <p className="text-xs text-gray-400 mb-4">Adjust question complexity to match your experience</p>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  id={`diff-${diff.id.toLowerCase()}-btn`}
                  onClick={() => setDifficulty(diff.id)}
                  className={`p-4 rounded-xl border-2 text-center transition-all duration-200 cursor-pointer ${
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

            <div className="pt-4 border-t border-gray-200/60 dark:border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-sm text-gray-900 dark:text-gray-100">Number of Questions</div>
                <div className="text-xs text-gray-400">Choose session length</div>
              </div>
              <div className="flex gap-2">
                {[5, 8, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuestionCount(n)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      questionCount === n
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/25 text-primary-600 dark:text-primary-400'
                        : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {n} Qs
                  </button>
                ))}
              </div>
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
              {jobRole.trim() ? (
                <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-xs font-medium">
                  {jobRole.trim()}
                </span>
              ) : (
                <span className="px-3 py-1 bg-gray-100 dark:bg-dark-500 text-gray-400 rounded-full text-xs">
                  No role selected yet
                </span>
              )}
              <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-xs font-medium">
                {interviewType}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  difficulty === 'Easy'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                    : difficulty === 'Medium'
                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                }`}
              >
                {difficulty}
              </span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-dark-500 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium">
                {questionCount} Questions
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
