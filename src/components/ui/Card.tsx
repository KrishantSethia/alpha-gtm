'use client';

import { motion } from 'framer-motion';
import { ReactNode, MouseEventHandler } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
  selected?: boolean;
  hoverable?: boolean;
  animate?: boolean;
}

export function Card({ 
  children, 
  className = '', 
  onClick, 
  selected = false,
  hoverable = true,
  animate = true
}: CardProps) {
  const baseClasses = `
    bg-surface rounded-card border border-border
    ${hoverable ? 'transition-all duration-200' : ''}
    ${hoverable && !selected ? 'hover:border-borderLight hover:shadow-card hover:-translate-y-0.5' : ''}
    ${selected ? 'border-primary/50 shadow-glow' : ''}
    ${onClick ? 'cursor-pointer' : ''}
  `;

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`${baseClasses} ${className}`}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${baseClasses} ${className}`} onClick={onClick}>
      {children}
    </div>
  );
}

interface CardHeaderProps {
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}

export function CardHeader({ children, className = '', actions }: CardHeaderProps) {
  return (
    <div className={`flex items-center justify-between p-4 border-b border-border ${className}`}>
      <div className="font-semibold text-white">{children}</div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return (
    <div className={`p-4 ${className}`}>
      {children}
    </div>
  );
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div className={`p-4 border-t border-border ${className}`}>
      {children}
    </div>
  );
}

// Skeleton loading card
export function CardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-surface rounded-card border border-border animate-pulse ${className}`}>
      <div className="p-4 space-y-3">
        <div className="h-4 bg-surfaceLight rounded w-3/4" />
        <div className="h-3 bg-surfaceLight rounded w-full" />
        <div className="h-3 bg-surfaceLight rounded w-5/6" />
        <div className="flex gap-2 mt-4">
          <div className="h-6 bg-surfaceLight rounded-full w-16" />
          <div className="h-6 bg-surfaceLight rounded-full w-20" />
        </div>
      </div>
    </div>
  );
}
