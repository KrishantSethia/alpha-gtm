'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'vip' | 'new';
  size?: 'sm' | 'md';
  className?: string;
}

const variantStyles = {
  default: 'bg-gray-700/50 text-gray-300 border-gray-600/50',
  success: 'bg-success-soft text-success border-success/30',
  warning: 'bg-warning-soft text-warning border-warning/30',
  danger: 'bg-danger-soft text-danger border-danger/30',
  info: 'bg-primary-soft text-primary border-primary/30',
  vip: 'bg-purple-900/50 text-purple-400 border-purple-500/30',
  new: 'bg-cyan-900/50 text-cyan-400 border-cyan-500/30',
};

const sizeStyles = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
};

export function Badge({ children, variant = 'default', size = 'sm', className = '' }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full border
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

// Status-specific badges
export function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    new: { label: 'New', variant: 'default' },
    enriched: { label: 'Enriched', variant: 'info' },
    in_engine: { label: 'In Engine', variant: 'info' },
    queued: { label: 'Queued', variant: 'warning' },
    sending: { label: 'Sending...', variant: 'warning' },
    sent: { label: 'Sent', variant: 'success' },
    manual_review: { label: 'Manual Review', variant: 'warning' },
    sent_manual: { label: 'Sent (Manual)', variant: 'success' },
    not_connected: { label: 'Not Connected', variant: 'default' },
    connecting: { label: 'Connecting...', variant: 'warning' },
    live_sync: { label: 'Live Sync', variant: 'success' },
    error: { label: 'Error', variant: 'danger' },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' as const };

  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      key={status}
    >
      <Badge variant={config.variant}>{config.label}</Badge>
    </motion.span>
  );
}

export function VipBadge() {
  return (
    <Badge variant="vip" size="sm">
      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
      VIP
    </Badge>
  );
}

export function PathBadge({ path }: { path: 'A' | 'B' }) {
  return (
    <Badge variant={path === 'A' ? 'info' : 'success'} size="sm">
      Path {path}
    </Badge>
  );
}
