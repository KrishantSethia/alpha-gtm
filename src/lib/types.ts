// Core TypeScript interfaces for GTM ALPHA

export type LeadStatus = 
  | 'new' 
  | 'enriched' 
  | 'in_engine' 
  | 'queued' 
  | 'sending' 
  | 'sent' 
  | 'manual_review' 
  | 'sent_manual';

export type StepType = 
  | 'linkedin_connect' 
  | 'email' 
  | 'offer' 
  | 'asset' 
  | 'meeting';

export type AutoMode = 'auto' | 'manual';

export type AssetType = 'risk_assessment' | 'checklist';

export type ConnectorStatus = 'not_connected' | 'connecting' | 'live_sync' | 'error';

export interface Campaign {
  id: string;
  name: string;
  description: string;
  product: string;
  objective: string;
  totalLeads: number;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  domain: string;
  linkedInUrl: string;
  source: string;
  signals: string[];
  personaId?: string;
  path?: 'A' | 'B';
  confidenceScore: number;
  isVip: boolean;
  status: LeadStatus;
  lastActionAt?: string;
  estimatedARR?: number;
  notes?: string;
  // Enrichment data
  followers?: number;
  companySize?: string;
  industry?: string;
  techStack?: string[];
  profilePhotoUrl?: string;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  leadCount: number;
  confidence: number;
  signals: string[];
  exampleLeadIds: string[];
  matchScore?: number;
}

export interface PlanStep {
  id: string;
  order: number;
  type: StepType;
  label: string;
  autoMode: AutoMode;
  pathLabel?: 'A' | 'B';
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  tags: string[];
  recommendedPersonaIds: string[];
  defaultPlanSteps: PlanStep[];
  isNew?: boolean;
}

export interface ABTestConfig {
  variable: 'asset_type';
  pathA: {
    label: string;
    assetTemplateId: string;
  };
  pathB: {
    label: string;
    assetTemplateId: string;
  };
  split: number;
  enabled: boolean;
}

export interface AssetTemplate {
  id: string;
  name: string;
  type: AssetType;
  previewTitle: string;
  previewBody: string;
}

export interface Action {
  id: string;
  leadId: string;
  campaignId: string;
  type: StepType;
  channel: string;
  description: string;
  payloadPreview: string;
  status: 'pending' | 'executed' | 'failed';
  createdAt: string;
  executedAt?: string;
  path?: 'A' | 'B';
}

export interface ExecutionResult {
  campaignId: string;
  personaId: string;
  pathAReplyRate: number;
  pathBReplyRate: number;
  pathAMeetingRate: number;
  pathBMeetingRate: number;
  totalLeads: number;
  totalActions: number;
  rootCauses: string[];
  winPatterns: string[];
  autoExecuted: number;
  manualReview: number;
}

export interface Connector {
  id: string;
  name: string;
  icon: string;
  status: ConnectorStatus;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  duration?: number;
}

export interface LeadEnrichment {
  leadId: string;
  linkedIn: {
    headline: string;
    followers: number;
    connections: string;
    recentPosts: string[];
  };
  company: {
    size: string;
    industry: string;
    revenue: string;
    techStack: string[];
    recentNews: string[];
  };
}

export interface GeneratedAsset {
  leadId: string;
  leadName: string;
  company: string;
  path: 'A' | 'B';
  title: string;
  body: string;
}

export interface DraftEmail {
  subject: string;
  body: string;
  alternates: string[];
}
