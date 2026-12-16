// client/src/pages/ResultsPage.jsx — Interview results and feedback page
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, Download, RotateCcw, ChevronDown, ChevronUp,
  CheckCircle, XCircle, Lightbulb, MessageSquare,
  Star, ArrowRight, Home
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useInterview } from '../contexts/InterviewContext';
import Navbar from '../components/Navbar';
import ScoreRing from '../components/ScoreRing';
import { InlineSpinner } from '../components/LoadingSpinner';

export default function ResultsPage() {
  const navigate = useNavigate();
  const { state, actions } = useInterview();
  const { results, jobRole, interviewType, difficulty, questions, answers, evaluations } = state;
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const reportRef = useRef(null);

  // Redirect to dashboard if there are no results (e.g., page refresh)
  useEffect(() => {
    if (!results && (!questions || questions.length === 0)) {
      navigate('/dashboard', { replace: true });
    }
  }, [results, questions, navigate]);

  // Fallback if results aren't loaded (e.g. page refresh)
  const scores = results?.scores || {};
  const overallTips = results?.overallTips || [];

  const overallScore = scores.overallScore ?? 0;
  const communicationScore = scores.communicationScore ?? 0;
  const technicalScore = scores.technicalScore ?? 0;
  const confidenceScore = scores.confidenceScore ?? 0;

  const getGrade = (score) => {
    if (score >= 9) return { label: 'Excellent', color: 'text-green-500' };
    if (score >= 7) return { label: 'Good', color: 'text-blue-500' };
    if (score >= 5) return { label: 'Average', color: 'text-yellow-500' };
    return { label: 'Needs Work', color: 'text-red-500' };
  };

  const grade = getGrade(overallScore);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setDownloading(true);
    try {
      const isDarkMode = document.documentElement.classList.contains('dark');
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: isDarkMode ? '#0a0a0f' : '#f9fafb',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pageWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`interview-results-${jobRole?.replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleNewInterview = () => {
    actions.reset();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />

      <div ref={reportRef} className="max-w-4xl mx-auto px-4 md:px-8 pt-24 pb-16">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-glow-blue">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-gray-100 mb-2">
            Interview Complete!
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {jobRole} • {interviewType} • {difficulty}
          </p>
          <div className={`text-lg font-bold mt-2 ${grade.color}`}>
            {grade.label}
          </div>
        </motion.div>

        {/* ── Overall Score Rings ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-8 mb-6"
        >
          <h2 className="font-bold text-gray-900 dark:text-gray-100 text-center mb-8">Your Scores</h2>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            <ScoreRing score={overallScore} label="Overall Score" size="lg" />
            <div className="flex flex-wrap justify-center gap-8">
              <ScoreRing score={communicationScore} label="Communication" size="md" />
              <ScoreRing score={technicalScore} label="Technical" size="md" />
              <ScoreRing score={confidenceScore} label="Confidence" size="md" />
            </div>
          </div>
        </motion.div>

        {/* ── Overall Tips ──────────────────────────────────────────────────── */}
        {overallTips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6 mb-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-white" />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-gray-100">Personalized Improvement Tips</h2>
            </div>
            <ul className="space-y-3">
              {overallTips.map((tip, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-5 h-5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Star className="w-3 h-3 text-yellow-500" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{tip}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* ── Per-Question Breakdown ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-4">Question-by-Question Breakdown</h2>

          <div className="space-y-3">
            {questions.map((question, idx) => {
              const evaluation = evaluations[idx];
              const userAnswer = answers[idx] || '';
              const isExpanded = expandedIdx === idx;

              if (!evaluation) return null;

              const qGrade = getGrade(evaluation.overallScore || 0);

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + idx * 0.05 }}
                  className="glass-card overflow-hidden"
                >
                  {/* Question Header */}
                  <button
                    onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                    id={`question-${idx + 1}-toggle`}
                    className="w-full p-5 flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                        Q{idx + 1}
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {question}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <div className={`text-sm font-bold ${qGrade.color}`}>
                          {evaluation.overallScore?.toFixed(1)}/10
                        </div>
                        <div className={`text-xs ${qGrade.color}`}>{qGrade.label}</div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-gray-200/50 dark:border-white/5 p-5 space-y-5"
                    >
                      {/* Sub-scores */}
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Communication', value: evaluation.communicationScore },
                          { label: 'Technical', value: evaluation.technicalScore },
                          { label: 'Confidence', value: evaluation.confidenceScore },
                        ].map(s => (
                          <div key={s.label} className="bg-gray-50 dark:bg-dark-600/50 rounded-xl p-3 text-center">
                            <div className={`text-lg font-bold ${getGrade(s.value || 0).color}`}>
                              {(s.value || 0).toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Your answer */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MessageSquare className="w-4 h-4 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Your Answer</span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-dark-600/30 rounded-lg p-3 leading-relaxed">
                          {userAnswer || <em className="text-gray-400">No answer provided</em>}
                        </p>
                      </div>

                      {/* Score explanation */}
                      {evaluation.scoreExplanation && (
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Why This Score</span>
                          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {evaluation.scoreExplanation}
                          </p>
                        </div>
                      )}

                      {/* Strengths & Weaknesses */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {evaluation.strengths?.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider">Strengths</span>
                            </div>
                            <ul className="space-y-1">
                              {evaluation.strengths.map((s, si) => (
                                <li key={si} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                                  <span className="text-green-400 mt-0.5">•</span> {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {evaluation.weaknesses?.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <XCircle className="w-4 h-4 text-red-400" />
                              <span className="text-xs font-semibold text-red-500 dark:text-red-400 uppercase tracking-wider">To Improve</span>
                            </div>
                            <ul className="space-y-1">
                              {evaluation.weaknesses.map((w, wi) => (
                                <li key={wi} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                                  <span className="text-red-400 mt-0.5">•</span> {w}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Suggested Answer */}
                      {evaluation.suggestedAnswer && (
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="w-4 h-4 text-yellow-500" />
                            <span className="text-xs font-semibold text-yellow-600 dark:text-yellow-400 uppercase tracking-wider">Model Answer</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/30 rounded-lg p-3 leading-relaxed">
                            {evaluation.suggestedAnswer}
                          </p>
                        </div>
                      )}

                      {/* Improvement Tips */}
                      {evaluation.improvementTips?.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Tips for Next Time</span>
                          <ul className="space-y-1.5">
                            {evaluation.improvementTips.map((tip, ti) => (
                              <li key={ti} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                                <Star className="w-3 h-3 text-primary-400 mt-0.5 flex-shrink-0" /> {tip}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ── Action Buttons ────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 flex flex-col sm:flex-row gap-4"
        >
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            id="download-pdf-btn"
            className="btn-secondary flex-1"
          >
            {downloading ? (
              <><InlineSpinner className="w-4 h-4" /> Generating PDF...</>
            ) : (
              <><Download className="w-4 h-4" /> Download PDF Report</>
            )}
          </button>

          <Link
            to="/setup"
            onClick={handleNewInterview}
            id="new-interview-btn"
            className="btn-primary flex-1 justify-center"
          >
            <RotateCcw className="w-4 h-4" /> Try Another Interview
          </Link>

          <Link
            to="/chat"
            id="ask-coach-btn"
            className="btn-secondary flex-1 justify-center"
          >
            <MessageSquare className="w-4 h-4" /> Ask AI Coach
          </Link>

          <Link
            to="/dashboard"
            id="go-dashboard-btn"
            className="btn-secondary flex-1 justify-center"
          >
            <Home className="w-4 h-4" /> Dashboard
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
