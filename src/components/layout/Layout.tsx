'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ThreeColumnLayoutProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  leftWidth?: string;
  rightWidth?: string;
}

export function ThreeColumnLayout({ 
  left, 
  center, 
  right,
  leftWidth = 'w-72',
  rightWidth = 'w-80'
}: ThreeColumnLayoutProps) {
  return (
    <div className="flex gap-6 h-full">
      {/* Left Column */}
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className={`${leftWidth} flex-shrink-0 overflow-y-auto`}
      >
        {left}
      </motion.aside>

      {/* Center Column */}
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex-1 overflow-y-auto min-w-0"
      >
        {center}
      </motion.main>

      {/* Right Column */}
      <motion.aside
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className={`${rightWidth} flex-shrink-0 overflow-y-auto`}
      >
        {right}
      </motion.aside>
    </div>
  );
}

// Full-width layout for pages that don't need 3 columns
interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageLayout({ children, title, subtitle, actions }: PageLayoutProps) {
  return (
    <div className="h-full flex flex-col">
      {(title || actions) && (
        <div className="flex items-center justify-between mb-6">
          <div>
            {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
            {subtitle && <p className="text-gray-400 mt-1">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </div>
      )}
      <div className="flex-1 min-h-0">
        {children}
      </div>
    </div>
  );
}

// Context banner for showing current selection
interface ContextBannerProps {
  items: { label: string; value: string }[];
}

export function ContextBanner({ items }: ContextBannerProps) {
  return (
    <div className="flex items-center gap-4 px-4 py-3 bg-surface rounded-lg border border-border mb-6">
      {items.map((item, index) => (
        <div key={item.label} className="flex items-center gap-2">
          {index > 0 && <span className="text-gray-600">·</span>}
          <span className="text-sm text-gray-400">{item.label}:</span>
          <span className="text-sm font-medium text-white">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
