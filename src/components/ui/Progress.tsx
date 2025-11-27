'use client';

import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'success' | 'warning';
  className?: string;
}

const sizeStyles = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

const variantStyles = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
};

export function ProgressBar({ 
  progress, 
  showLabel = false, 
  size = 'md',
  variant = 'primary',
  className = ''
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const displayProgress = Math.round(clampedProgress);

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full bg-surfaceLight rounded-full overflow-hidden ${sizeStyles[size]}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`h-full rounded-full ${variantStyles[variant]}`}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-xs text-gray-400 text-right">{displayProgress}%</div>
      )}
    </div>
  );
}

// Radial/circular progress
interface RadialProgressProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'primary' | 'success' | 'warning';
  showLabel?: boolean;
  className?: string;
}

export function RadialProgress({
  progress,
  size = 60,
  strokeWidth = 4,
  variant = 'primary',
  showLabel = true,
  className = ''
}: RadialProgressProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const displayProgress = Math.round(clampedProgress);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (clampedProgress / 100) * circumference;

  const colors = {
    primary: '#06B6D4',
    success: '#10B981',
    warning: '#F59E0B',
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors[variant]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-semibold text-white">{displayProgress}%</span>
        </div>
      )}
    </div>
  );
}

// Animated counter for KPI cards
interface CounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({ 
  value, 
  suffix = '', 
  prefix = '',
  duration = 1.5,
  className = '' 
}: CounterProps) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={className}
    >
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {prefix}
      </motion.span>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration }}
      >
        {value}
      </motion.span>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {suffix}
      </motion.span>
    </motion.span>
  );
}
