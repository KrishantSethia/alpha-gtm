'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { 
  Campaign, 
  Lead, 
  Persona, 
  Strategy, 
  ABTestConfig, 
  Connector,
  Toast,
  ExecutionResult,
  Action
} from './types';
import { 
  campaigns as mockCampaigns, 
  leads as mockLeads, 
  personas as mockPersonas,
  strategies as mockStrategies,
  connectors as mockConnectors,
  defaultABTestConfig
} from './mockData';

interface CampaignState {
  // Data
  campaigns: Campaign[];
  leads: Lead[];
  personas: Persona[];
  strategies: Strategy[];
  connectors: Connector[];
  actions: Action[];
  
  // Selection state
  currentCampaignId: string | null;
  selectedPersonaId: string | null;
  selectedStrategyId: string | null;
  
  // Config
  abConfig: ABTestConfig;
  confidenceThreshold: number;
  
  // UI state
  hasScanned: boolean;
  promotedPath: 'A' | 'B' | null;
  
  // Results
  executionResults: ExecutionResult | null;
  
  // Toasts
  toasts: Toast[];
}

interface CampaignActions {
  setCurrentCampaign: (campaignId: string) => void;
  setSelectedPersona: (personaId: string | null) => void;
  setSelectedStrategy: (strategyId: string | null) => void;
  updateLead: (leadId: string, updates: Partial<Lead>) => void;
  updateLeads: (updates: { id: string; updates: Partial<Lead> }[]) => void;
  setPersonas: (personas: Persona[]) => void;
  setABConfig: (config: ABTestConfig) => void;
  setConfidenceThreshold: (threshold: number) => void;
  setHasScanned: (scanned: boolean) => void;
  setPromotedPath: (path: 'A' | 'B' | null) => void;
  setExecutionResults: (results: ExecutionResult | null) => void;
  updateConnectorStatus: (connectorId: string, status: Connector['status']) => void;
  addStrategy: (strategy: Strategy) => void;
  addAction: (action: Action) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (toastId: string) => void;
  resetCampaign: () => void;
}

type CampaignContextType = CampaignState & CampaignActions;

const CampaignContext = createContext<CampaignContextType | undefined>(undefined);

const initialState: CampaignState = {
  campaigns: mockCampaigns,
  leads: mockLeads,
  personas: mockPersonas,
  strategies: mockStrategies,
  connectors: mockConnectors,
  actions: [],
  currentCampaignId: mockCampaigns[0]?.id || null,
  selectedPersonaId: null,
  selectedStrategyId: null,
  abConfig: defaultABTestConfig,
  confidenceThreshold: 90,
  hasScanned: false,
  promotedPath: null,
  executionResults: null,
  toasts: [],
};

export function CampaignProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CampaignState>(initialState);

  const setCurrentCampaign = useCallback((campaignId: string) => {
    setState(prev => ({
      ...prev,
      currentCampaignId: campaignId,
      selectedPersonaId: null,
      hasScanned: false,
    }));
  }, []);

  const setSelectedPersona = useCallback((personaId: string | null) => {
    setState(prev => ({ ...prev, selectedPersonaId: personaId }));
  }, []);

  const setSelectedStrategy = useCallback((strategyId: string | null) => {
    setState(prev => ({ ...prev, selectedStrategyId: strategyId }));
  }, []);

  const updateLead = useCallback((leadId: string, updates: Partial<Lead>) => {
    setState(prev => ({
      ...prev,
      leads: prev.leads.map(lead =>
        lead.id === leadId ? { ...lead, ...updates } : lead
      ),
    }));
  }, []);

  const updateLeads = useCallback((updates: { id: string; updates: Partial<Lead> }[]) => {
    setState(prev => ({
      ...prev,
      leads: prev.leads.map(lead => {
        const update = updates.find(u => u.id === lead.id);
        return update ? { ...lead, ...update.updates } : lead;
      }),
    }));
  }, []);

  const setPersonas = useCallback((personas: Persona[]) => {
    setState(prev => ({ ...prev, personas }));
  }, []);

  const setABConfig = useCallback((config: ABTestConfig) => {
    setState(prev => ({ ...prev, abConfig: config }));
  }, []);

  const setConfidenceThreshold = useCallback((threshold: number) => {
    setState(prev => ({ ...prev, confidenceThreshold: threshold }));
  }, []);

  const setHasScanned = useCallback((hasScanned: boolean) => {
    setState(prev => ({ ...prev, hasScanned }));
  }, []);

  const setPromotedPath = useCallback((promotedPath: 'A' | 'B' | null) => {
    setState(prev => ({ ...prev, promotedPath }));
  }, []);

  const setExecutionResults = useCallback((executionResults: ExecutionResult | null) => {
    setState(prev => ({ ...prev, executionResults }));
  }, []);

  const updateConnectorStatus = useCallback((connectorId: string, status: Connector['status']) => {
    setState(prev => ({
      ...prev,
      connectors: prev.connectors.map(conn =>
        conn.id === connectorId ? { ...conn, status } : conn
      ),
    }));
  }, []);

  const addStrategy = useCallback((strategy: Strategy) => {
    setState(prev => ({
      ...prev,
      strategies: [{ ...strategy, isNew: true }, ...prev.strategies],
    }));
  }, []);

  const addAction = useCallback((action: Action) => {
    setState(prev => ({
      ...prev,
      actions: [...prev.actions, action],
    }));
  }, []);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}`;
    setState(prev => ({
      ...prev,
      toasts: [...prev.toasts, { ...toast, id }],
    }));
    
    // Auto-remove after duration
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        toasts: prev.toasts.filter(t => t.id !== id),
      }));
    }, toast.duration || 4000);
  }, []);

  const removeToast = useCallback((toastId: string) => {
    setState(prev => ({
      ...prev,
      toasts: prev.toasts.filter(t => t.id !== toastId),
    }));
  }, []);

  const resetCampaign = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedPersonaId: null,
      selectedStrategyId: null,
      hasScanned: false,
      promotedPath: null,
      executionResults: null,
      leads: mockLeads,
    }));
  }, []);

  const value: CampaignContextType = {
    ...state,
    setCurrentCampaign,
    setSelectedPersona,
    setSelectedStrategy,
    updateLead,
    updateLeads,
    setPersonas,
    setABConfig,
    setConfidenceThreshold,
    setHasScanned,
    setPromotedPath,
    setExecutionResults,
    updateConnectorStatus,
    addStrategy,
    addAction,
    addToast,
    removeToast,
    resetCampaign,
  };

  return (
    <CampaignContext.Provider value={value}>
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaignState() {
  const context = useContext(CampaignContext);
  if (context === undefined) {
    throw new Error('useCampaignState must be used within a CampaignProvider');
  }
  return context;
}

// Selector hooks for common derived state
export function useCurrentCampaign() {
  const { campaigns, currentCampaignId } = useCampaignState();
  return campaigns.find(c => c.id === currentCampaignId) || null;
}

export function useSelectedPersona() {
  const { personas, selectedPersonaId } = useCampaignState();
  return personas.find(p => p.id === selectedPersonaId) || null;
}

export function useSelectedStrategy() {
  const { strategies, selectedStrategyId } = useCampaignState();
  return strategies.find(s => s.id === selectedStrategyId) || null;
}

export function usePersonaLeads(personaId: string | null) {
  const { leads } = useCampaignState();
  if (!personaId) return [];
  return leads.filter(l => l.personaId === personaId);
}

export function useLeadCounts() {
  const { leads, selectedPersonaId } = useCampaignState();
  const filteredLeads = selectedPersonaId 
    ? leads.filter(l => l.personaId === selectedPersonaId)
    : leads;
  
  return {
    new: filteredLeads.filter(l => l.status === 'new').length,
    enriched: filteredLeads.filter(l => l.status === 'enriched').length,
    inEngine: filteredLeads.filter(l => ['in_engine', 'queued', 'sending'].includes(l.status)).length,
    completed: filteredLeads.filter(l => ['sent', 'sent_manual'].includes(l.status)).length,
    manualReview: filteredLeads.filter(l => l.status === 'manual_review').length,
    total: filteredLeads.length,
  };
}
