// client/src/components/ScoreRing.jsx — Animated circular score display
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Animated circular score ring that fills up on mount.
 *
 * @param {number} score - Score value (0-10)
 * @param {string} label - Label below the ring
 * @param {string} [size='lg'] - 'sm' | 'md' | 'lg'
 * @param {string} [color] - Override gradient color
 */
export default function ScoreRing({ score, label, size = 'lg', color }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const sizes = {
    sm: { r: 30, stroke: 5, dim: 80, fontSize: 'text-lg', labelSize: 'text-xs' },
    md: { r: 40, stroke: 6, dim: 100, fontSize: 'text-2xl', labelSize: 'text-xs' },
    lg: { r: 55, stroke: 8, dim: 130, fontSize: 'text-4xl', labelSize: 'text-sm' },
  };

  const { r, stroke, dim, fontSize, labelSize } = sizes[size];
  const circumference = 2 * Math.PI * r;
  const maxScore = 10;

  useEffect(() => {
    // Animate the score count up
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const progress = animatedScore / maxScore;
  const strokeDashoffset = circumference * (1 - progress);

  // Color based on score
  const getColor = () => {
    if (color) return color;
    if (score >= 8) return '#22c55e';
    if (score >= 6) return '#3b82f6';
    if (score >= 4) return '#f59e0b';
    return '#ef4444';
  };

  const scoreColor = getColor();

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-gray-200 dark:text-dark-600"
          />
          {/* Animated progress circle */}
          <motion.circle
            cx={dim / 2}
            cy={dim / 2}
            r={r}
            fill="none"
            stroke={scoreColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>

        {/* Score text in center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className={`font-bold ${fontSize}`}
            style={{ color: scoreColor }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {score.toFixed(1)}
          </motion.span>
        </div>
      </div>

      {label && (
        <span className={`font-medium text-gray-600 dark:text-gray-400 ${labelSize} text-center`}>
          {label}
        </span>
      )}
    </div>
  );
}
