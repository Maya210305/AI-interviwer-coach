// client/src/components/LoadingSpinner.jsx — Reusable loading states
import { motion } from 'framer-motion';
import { Brain } from 'lucide-react';

/**
 * Full-page loading spinner with animated brain icon and optional message.
 */
export function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-dark-900">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow-blue mb-4"
      >
        <Brain className="w-8 h-8 text-white" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-gray-500 dark:text-gray-400 text-sm font-medium"
      >
        {message}
      </motion.p>
    </div>
  );
}

/**
 * Inline spinner for buttons and small areas.
 */
export function InlineSpinner({ className = 'w-5 h-5' }) {
  return (
    <svg
      className={`animate-spin text-current ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12" cy="12" r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

/**
 * Skeleton card placeholder for loading states.
 */
export function SkeletonCard({ className = '' }) {
  return (
    <div className={`glass-card p-6 animate-pulse ${className}`}>
      <div className="h-4 bg-gray-200 dark:bg-dark-500 rounded-full w-3/4 mb-3" />
      <div className="h-3 bg-gray-200 dark:bg-dark-500 rounded-full w-full mb-2" />
      <div className="h-3 bg-gray-200 dark:bg-dark-500 rounded-full w-5/6" />
    </div>
  );
}

/**
 * AI Thinking animation — shown while waiting for OpenAI responses.
 */
export function AIThinking({ message = 'AI is thinking...' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 p-4 glass-card"
    >
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-purple-500"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
          />
        ))}
      </div>
      <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">{message}</span>
    </motion.div>
  );
}
