'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCampaignState } from '@/lib/CampaignContext';
import { Modal } from '@/components/ui';

const navItems = [
  { href: '/mission-control', label: 'Mission Control' },
  { href: '/gtm-lab', label: 'GTM Lab' },
  { href: '/forensic-agent', label: 'Forensic Agent' },
];

export function TopBar() {
  const pathname = usePathname();
  const [showHelp, setShowHelp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-surface border-b border-border">
        <div className="flex items-center justify-between h-full px-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">GTM ALPHA</span>
              <span className="px-2 py-0.5 text-xs font-semibold bg-primary/20 text-primary rounded-full">
                ALPHA
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (pathname === '/' && item.href === '/mission-control');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    relative px-4 py-2 text-sm font-medium rounded-lg transition-colors
                    ${isActive 
                      ? 'text-white' 
                      : 'text-gray-400 hover:text-white hover:bg-surfaceLight'
                    }
                  `}
                >
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-primary/10 rounded-lg border border-primary/30"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button className="p-2 text-gray-400 hover:text-white hover:bg-surfaceLight rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>

            {/* Help */}
            <button 
              onClick={() => setShowHelp(true)}
              className="p-2 text-gray-400 hover:text-white hover:bg-surfaceLight rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>

            {/* Profile */}
            <div className="relative">
              <button 
                onClick={() => setShowProfile(!showProfile)}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-medium"
              >
                JD
              </button>
              
              <AnimatePresence>
                {showProfile && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-lg shadow-xl overflow-hidden"
                  >
                    <div className="p-3 border-b border-border">
                      <p className="text-sm font-medium text-white">John Doe</p>
                      <p className="text-xs text-gray-400">john@company.com</p>
                    </div>
                    <div className="py-1">
                      <button className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-surfaceLight">
                        Profile
                      </button>
                      <button className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-surfaceLight">
                        Settings
                      </button>
                      <button className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-surfaceLight">
                        Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Help Modal */}
      <Modal isOpen={showHelp} onClose={() => setShowHelp(false)} title="How GTM ALPHA Works" size="lg">
        <div className="space-y-4 text-gray-300">
          <p>
            GTM ALPHA is a glass-box AI growth engine that automates your go-to-market workflow
            while keeping you in control.
          </p>
          
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold">1</span>
              </div>
              <div>
                <h4 className="font-medium text-white">Mission Control</h4>
                <p className="text-sm text-gray-400">Scan digital imprints to identify and segment your ideal customer personas based on signals.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold">2</span>
              </div>
              <div>
                <h4 className="font-medium text-white">GTM Lab</h4>
                <p className="text-sm text-gray-400">Build action plans, run A/B tests, and execute campaigns with variable autonomy.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold">3</span>
              </div>
              <div>
                <h4 className="font-medium text-white">Forensic Agent</h4>
                <p className="text-sm text-gray-400">Analyze performance, understand root causes, and discover winning patterns.</p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
            <p className="text-sm">
              <strong className="text-primary">Variable Autonomy:</strong> Set confidence thresholds 
              to let AI handle high-confidence leads automatically while routing VIPs and edge cases 
              to your Control Tower for human review.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
