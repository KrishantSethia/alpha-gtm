'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useCampaignState } from '@/lib/CampaignContext';
import { Connector } from '@/lib/types';

const connectorIcons: Record<string, JSX.Element> = {
  linkedin: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  ),
  twitter: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  salesforce: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M10.006 5.415a4.195 4.195 0 013.045-1.306c1.56 0 2.954.9 3.69 2.205.63-.3 1.35-.45 2.1-.45 2.85 0 5.159 2.34 5.159 5.22s-2.31 5.22-5.16 5.22c-.45 0-.9-.06-1.32-.165a3.874 3.874 0 01-3.42 2.085 3.995 3.995 0 01-2.07-.585 4.62 4.62 0 01-3.72 1.89c-2.31 0-4.23-1.68-4.59-3.9a4.2 4.2 0 01-.51.03c-2.325 0-4.21-1.905-4.21-4.26s1.885-4.26 4.21-4.26c.66 0 1.29.15 1.845.435a5.133 5.133 0 014.95-3.63c.77 0 1.5.165 2.16.465z"/>
    </svg>
  ),
  news: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    </svg>
  ),
};

const statusConfig = {
  not_connected: { label: 'Not Connected', color: 'bg-gray-600 text-gray-300' },
  connecting: { label: 'Connecting...', color: 'bg-warning/20 text-warning' },
  live_sync: { label: 'Live Sync', color: 'bg-success/20 text-success' },
  error: { label: 'Error', color: 'bg-danger/20 text-danger' },
};

function ConnectorButton({ connector, onClick }: { connector: Connector; onClick: () => void }) {
  const status = statusConfig[connector.status];
  
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-3 px-4 py-2 bg-surfaceLight/50 hover:bg-surfaceLight rounded-lg border border-border transition-colors"
    >
      <span className={connector.status === 'live_sync' ? 'text-primary' : 'text-gray-400'}>
        {connectorIcons[connector.icon]}
      </span>
      <span className="text-sm font-medium text-white">{connector.name}</span>
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${status.color}`}>
        {connector.status === 'connecting' && (
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="inline-block mr-1"
          >
            ⟳
          </motion.span>
        )}
        {status.label}
      </span>
    </motion.button>
  );
}

export function IntegrationRibbon() {
  const { connectors, updateConnectorStatus } = useCampaignState();

  const handleConnectorClick = useCallback((connector: Connector) => {
    if (connector.status === 'not_connected') {
      // Start connecting
      updateConnectorStatus(connector.id, 'connecting');
      
      // Simulate connection process
      setTimeout(() => {
        // 90% chance of success
        if (Math.random() < 0.9) {
          updateConnectorStatus(connector.id, 'live_sync');
        } else {
          updateConnectorStatus(connector.id, 'error');
        }
      }, 1500);
    } else if (connector.status === 'error') {
      // Retry connection
      updateConnectorStatus(connector.id, 'connecting');
      setTimeout(() => {
        updateConnectorStatus(connector.id, 'live_sync');
      }, 1500);
    } else if (connector.status === 'live_sync') {
      // Disconnect
      updateConnectorStatus(connector.id, 'not_connected');
    }
  }, [updateConnectorStatus]);

  const connectedCount = connectors.filter(c => c.status === 'live_sync').length;

  return (
    <div className="fixed top-16 left-0 right-0 z-30 h-14 bg-background border-b border-border">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400 mr-2">Data Sources</span>
          <span className="px-2 py-0.5 text-xs font-medium bg-primary/20 text-primary rounded-full">
            {connectedCount}/{connectors.length} Connected
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          {connectors.map((connector) => (
            <ConnectorButton
              key={connector.id}
              connector={connector}
              onClick={() => handleConnectorClick(connector)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
