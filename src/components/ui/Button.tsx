'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  icon?: ReactNode;
}

const variantStyles = {
  primary: 'bg-primary hover:bg-primary-dark text-white shadow-glow/50 hover:shadow-glow',
  secondary: 'bg-surfaceLight hover:bg-gray-700 text-white border border-border hover:border-borderLight',
  ghost: 'bg-transparent hover:bg-surfaceLight text-gray-300 hover:text-white',
  danger: 'bg-danger hover:bg-red-600 text-white',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  type = 'button',
  icon,
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={`
        inline-flex items-center justify-center gap-2
        font-medium rounded-lg transition-all duration-200
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {loading ? (
        <>
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </motion.button>
  );
}

// Icon button variant
interface IconButtonProps {
  icon: ReactNode;
  onClick?: () => void;
  variant?: 'ghost' | 'secondary';
  size?: 'sm' | 'md';
  className?: string;
  title?: string;
}

export function IconButton({
  icon,
  onClick,
  variant = 'ghost',
  size = 'md',
  className = '',
  title,
}: IconButtonProps) {
  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
  };

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title={title}
      className={`
        rounded-lg transition-colors
        ${variant === 'ghost' ? 'text-gray-400 hover:text-white hover:bg-surfaceLight' : 'bg-surfaceLight text-gray-300 hover:text-white border border-border'}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {icon}
    </motion.button>
  );
}

// Toggle button
interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function Toggle({ enabled, onChange, label, disabled = false }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!enabled)}
      className={`
        flex items-center gap-3
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <div
        className={`
          relative w-11 h-6 rounded-full transition-colors duration-200
          ${enabled ? 'bg-primary' : 'bg-surfaceLight border border-border'}
        `}
      >
        <motion.div
          animate={{ x: enabled ? 20 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`
            absolute top-1 w-4 h-4 rounded-full
            ${enabled ? 'bg-white' : 'bg-gray-400'}
          `}
        />
      </div>
      {label && <span className="text-sm text-gray-300">{label}</span>}
    </button>
  );
}

// Pill toggle for multi-option selection
interface PillToggleProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function PillToggle({ options, value, onChange, className = '' }: PillToggleProps) {
  return (
    <div className={`flex bg-surfaceLight rounded-lg p-1 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`
            px-3 py-1.5 text-sm font-medium rounded-md transition-all
            ${value === option.value 
              ? 'bg-primary text-white' 
              : 'text-gray-400 hover:text-white'
            }
          `}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
