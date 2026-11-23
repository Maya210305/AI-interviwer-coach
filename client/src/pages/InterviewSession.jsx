// client/src/pages/InterviewSession.jsx — Live interview session page
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, ChevronRight, Send, AlertTriangle,
  MessageSquare, CheckCircle, Brain
} from 'lucide-react';
import { evaluateAnswer, finalizeInterview } from '../services/api';
import { useInterview } from '../contexts/InterviewContext';
import { AIThinking, InlineSpinner } from '../components/LoadingSpinner';

const QUESTION_TIME_LIMIT = 180; // 3 minutes per question

export default function InterviewSession() {
  const navigate = useNavigate();
  const { state, actions } = useInterview();

  const {
    questions, currentQuestionIndex, answers, evaluations,
    jobRole, interviewType, difficulty, sessionId, startTime,
  } = state;

  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const textareaRef = useRef(null);
  const timerRef = useRef(null);

  // Redirect if no questions loaded
  useEffect(() => {
    if (!questions || questions.length === 0) {
      navigate('/setup');
    }
  }, [questions, navigate]);

  // Reset answer and timer on question change
  // FIX: added `answers` to deps to avoid stale closure
  useEffect(() => {
    setAnswer(answers[currentQuestionIndex] || '');
    setTimeLeft(QUESTION_TIME_LIMIT);
    setError('');
    textareaRef.current?.focus();
  }, [currentQuestionIndex, answers]);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [currentQuestionIndex]);

  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const timerColor = timeLeft <= 30 ? 'text-red-500' : timeLeft <= 60 ? 'text-yellow-500' : 'text-gray-500 dark:text-gray-400';

  // FIX: handleFinalize declared BEFORE submitAnswerWithText so it can be
  // safely listed in submitAnswerWithText's useCallback dependency array.
  const handleFinalize = useCallback(async (lastEvaluation, lastAnswerText) => {
    setFinalizing(true);
    try {
      const allEvaluations = [...evaluations, lastEvaluation];
      // Use lastAnswerText if provided (avoids stale state on last question)
      const allAnswers = [...answers, lastAnswerText ?? answer];

      const questionsAndEvaluations = questions.map((q, i) => ({
        question: q,
        answer: allAnswers[i] || '',
        evaluation: allEvaluations[i] || null,
      })).filter(qa => qa.evaluation);

      const duration = Math.round((Date.now() - startTime) / 1000);

      const res = await finalizeInterview({
        sessionId,
        jobRole,
        interviewType,
        difficulty,
        questionsAndEvaluations,
        duration,
      });

      actions.setResults(res, res.interviewId);
      navigate('/results');
    } catch (err) {
      setError(err.message || 'Failed to save interview. Your results may not have been saved.');
      navigate('/results');
    } finally {
      setFinalizing(false);
    }
  }, [evaluations, answers, answer, questions, startTime, sessionId, jobRole, interviewType, difficulty, actions, navigate]);

  const submitAnswerWithText = useCallback(async (answerText) => {
    if (!answerText.trim() || evaluating) return;
    clearInterval(timerRef.current);
    setEvaluating(true);
    setError('');

    actions.submitAnswer(answerText);

    try {
      const res = await evaluateAnswer({
        question: questions[currentQuestionIndex],
        answer: answerText,
        jobRole,
        interviewType,
        difficulty,
      });

      actions.addEvaluation(res.evaluation);

      if (!isLastQuestion) {
        actions.nextQuestion();
      } else {
        // Last question — finalize, pass answerText directly to avoid stale state
        await handleFinalize(res.evaluation, answerText);
      }
    } catch (err) {
      setError(err.message || 'Failed to evaluate answer. Please try again.');
    } finally {
      setEvaluating(false);
    }
  }, [currentQuestionIndex, questions, jobRole, interviewType, difficulty, isLastQuestion, evaluating, handleFinalize, actions]);

  const handleSubmitAnswer = useCallback(() => {
    return submitAnswerWithText(answer);
  }, [answer, submitAnswerWithText]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmitAnswer();
    }
  };

  if (!questions || questions.length === 0) return null;
  if (finalizing) {
    return (
      <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center animate-pulse-slow shadow-glow-lg">
          <Brain className="w-10 h-10 text-white" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-white mb-2">Analyzing your responses...</h2>
          <p className="text-gray-400 text-sm">Our AI is generating your personalized feedback</p>
        </div>
        <div className="flex gap-2">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-primary-500"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex flex-col">
      {/* ── Header Bar ────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5">
        <div className="max-w-3xl mx-auto px-4 py-3">
          {/* Top row: title + timer */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-medium">{jobRole}</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-primary-600 dark:text-primary-400 font-semibold">{interviewType}</span>
                  <span className="text-gray-300 dark:text-gray-600">•</span>
                  <span className="text-gray-500 dark:text-gray-400">{difficulty}</span>
                </div>
              </div>
            </div>

            {/* Timer */}
            <div className={`flex items-center gap-1.5 font-mono text-sm font-bold ${timerColor}`}>
              <Clock className="w-4 h-4" />
              {formatTime(timeLeft)}
              {timeLeft <= 30 && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-red-500"
                />
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 bg-gray-200 dark:bg-dark-600 rounded-full overflow-hidden">
              <motion.div
                className="h-full progress-bar"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">
              {currentQuestionIndex + 1} / {questions.length}
            </span>
          </div>
        </div>
      </div>

      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        {/* Question dots */}
        <div className="flex gap-2 mb-6 justify-center flex-wrap">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i < currentQuestionIndex
                  ? 'w-6 bg-green-500'
                  : i === currentQuestionIndex
                  ? 'w-8 bg-primary-500'
                  : 'w-2 bg-gray-300 dark:bg-dark-500'
              }`}
            />
          ))}
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="glass-card p-6 mb-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-glow-blue">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                    Question {currentQuestionIndex + 1}
                  </span>
                </div>
                <p className="text-gray-900 dark:text-gray-100 font-medium text-lg leading-relaxed">
                  {questions[currentQuestionIndex]}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Answer Area */}
        <div className="glass-card p-4 mb-4">
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            Your Answer
          </label>
          <textarea
            ref={textareaRef}
            id="answer-textarea"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={evaluating}
            placeholder="Type your answer here... (Ctrl+Enter to submit)"
            rows={7}
            className="w-full bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 resize-none focus:outline-none text-sm leading-relaxed"
          />
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200/50 dark:border-white/5">
            <span className="text-xs text-gray-400">
              {answer.length} characters
            </span>
            <span className="text-xs text-gray-400 hidden sm:block">
              Ctrl+Enter to submit
            </span>
          </div>
        </div>

        {/* AI Thinking indicator */}
        <AnimatePresence>
          {evaluating && (
            <div className="mb-4">
              <AIThinking message="AI is evaluating your answer..." />
            </div>
          )}
        </AnimatePresence>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400 mb-4"
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {timeLeft === 0 && !evaluating && (
            <div className="flex-1 text-sm text-red-500 font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" /> Time's up!
            </div>
          )}

          <div className="flex gap-3 ml-auto">
            {!isLastQuestion && answer.trim() === '' && !evaluating && (
              <button
                onClick={() => setShowSkipConfirm(true)}
                id="skip-question-btn"
                className="btn-secondary text-sm py-2"
              >
                Skip
              </button>
            )}

            <button
              onClick={handleSubmitAnswer}
              disabled={evaluating || !answer.trim()}
              id="submit-answer-btn"
              className="btn-primary text-sm disabled:opacity-50"
            >
              {evaluating ? (
                <><InlineSpinner className="w-4 h-4" /> Evaluating...</>
              ) : isLastQuestion ? (
                <><CheckCircle className="w-4 h-4" /> Finish Interview</>
              ) : (
                <><Send className="w-4 h-4" /> Submit &amp; Next <ChevronRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </div>

        {/* Skip Confirm Modal */}
        <AnimatePresence>
          {showSkipConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowSkipConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()}
                className="glass-card-strong p-6 max-w-sm w-full text-center"
              >
                <AlertTriangle className="w-10 h-10 text-yellow-500 mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">Skip this question?</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Skipping will submit an empty answer which will receive a lower score.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowSkipConfirm(false)}
                    className="btn-secondary flex-1 text-sm"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => {
                      setShowSkipConfirm(false);
                      const skipText = 'I chose to skip this question.';
                      setAnswer(skipText);
                      submitAnswerWithText(skipText);
                    }}
                    className="btn-primary flex-1 text-sm"
                  >
                    Skip Anyway
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
