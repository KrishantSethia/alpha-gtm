import { 
  Persona, 
  Lead, 
  Action, 
  ExecutionResult, 
  GeneratedAsset,
  ABTestConfig 
} from './types';
import { 
  personas as mockPersonas, 
  leads as mockLeads, 
  assetTemplates,
  getExecutionResult,
  scannerMessages 
} from './mockData';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Random delay between min and max ms
const randomDelay = (min: number, max: number) => 
  delay(Math.floor(Math.random() * (max - min)) + min);

/**
 * Scan digital imprints and return personas
 */
export async function scanDigitalImprints(
  campaignId: string,
  contextText: string,
  connectedSources: string[],
  onProgress?: (progress: number, message: string) => void
): Promise<Persona[]> {
  const totalSteps = scannerMessages.length;
  
  for (let i = 0; i < totalSteps; i++) {
    await delay(200 + Math.random() * 150);
    const progress = Math.floor(((i + 1) / totalSteps) * 100);
    onProgress?.(progress, scannerMessages[i]);
  }
  
  // Return personas with slightly varied confidence based on context
  const contextLower = contextText.toLowerCase();
  const personas = mockPersonas.map(persona => {
    let matchScore = persona.matchScore || 50;
    
    // Boost score based on keyword matches
    persona.signals.forEach(signal => {
      if (contextLower.includes(signal.toLowerCase())) {
        matchScore = Math.min(100, matchScore + 5);
      }
    });
    
    // Add some randomness
    matchScore = Math.max(40, Math.min(100, matchScore + (Math.random() * 10 - 5)));
    
    return {
      ...persona,
      matchScore: Math.round(matchScore),
      confidence: Math.max(70, Math.min(98, persona.confidence + (Math.random() * 6 - 3))),
    };
  });
  
  // Sort by match score
  return personas.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
}

/**
 * Generate personalized assets for leads
 */
export async function generateAssets(
  campaignId: string,
  personaId: string,
  abConfig: ABTestConfig,
  onProgress?: (current: number, total: number) => void
): Promise<{ pathAAssets: GeneratedAsset[]; pathBAssets: GeneratedAsset[] }> {
  const personaLeads = mockLeads.filter(l => l.personaId === personaId);
  const total = personaLeads.length;
  
  const pathAAssets: GeneratedAsset[] = [];
  const pathBAssets: GeneratedAsset[] = [];
  
  const templateA = assetTemplates.find(t => t.id === abConfig.pathA.assetTemplateId);
  const templateB = assetTemplates.find(t => t.id === abConfig.pathB.assetTemplateId);
  
  for (let i = 0; i < total; i++) {
    const lead = personaLeads[i];
    
    if (i % 10 === 0) {
      await delay(50);
      onProgress?.(i + 1, total);
    }
    
    const isPathA = Math.random() < (abConfig.split / 100);
    const template = isPathA ? templateA : templateB;
    const path = isPathA ? 'A' : 'B';
    
    const asset: GeneratedAsset = {
      leadId: lead.id,
      leadName: lead.name,
      company: lead.company,
      path,
      title: template?.previewTitle
        .replace('[Company]', lead.company)
        .replace('[Name]', lead.name.split(' ')[0]) || 'Generated Asset',
      body: template?.previewBody
        .replace(/\[Company\]/g, lead.company)
        .replace(/\[Name\]/g, lead.name.split(' ')[0])
        .replace(/\[Industry\]/g, lead.industry || 'Technology')
        .replace(/\[Audit Date\]/g, 'Q1 2025') || 'Asset content',
    };
    
    if (isPathA) {
      pathAAssets.push(asset);
    } else {
      pathBAssets.push(asset);
    }
  }
  
  onProgress?.(total, total);
  return { pathAAssets, pathBAssets };
}

/**
 * Execute campaign for leads
 */
export async function executeCampaign(
  campaignId: string,
  personaId: string,
  leadIds: string[],
  threshold: number,
  abConfig: ABTestConfig,
  onLeadUpdate?: (leadId: string, status: Lead['status']) => void
): Promise<{ updatedLeads: Lead[]; actions: Action[] }> {
  const targetLeads = mockLeads.filter(l => leadIds.includes(l.id));
  const updatedLeads: Lead[] = [];
  const actions: Action[] = [];
  
  // Process leads in batches for visual effect
  for (const lead of targetLeads) {
    await delay(50 + Math.random() * 100);
    
    // Determine execution mode
    const isAutoExecute = lead.confidenceScore >= threshold && !lead.isVip;
    const newStatus: Lead['status'] = isAutoExecute ? 'sent' : 'manual_review';
    
    onLeadUpdate?.(lead.id, 'queued');
    await delay(30);
    
    if (isAutoExecute) {
      onLeadUpdate?.(lead.id, 'sending');
      await delay(50);
    }
    
    onLeadUpdate?.(lead.id, newStatus);
    
    const updatedLead: Lead = {
      ...lead,
      status: newStatus,
      path: Math.random() > 0.5 ? 'A' : 'B',
      lastActionAt: new Date().toISOString(),
    };
    updatedLeads.push(updatedLead);
    
    // Create action record
    const action: Action = {
      id: `action-${Date.now()}-${lead.id}`,
      leadId: lead.id,
      campaignId,
      type: 'email',
      channel: 'email',
      description: `${isAutoExecute ? 'Auto-executed' : 'Queued for review'}: Compliance outreach to ${lead.name}`,
      payloadPreview: `Email sent to ${lead.name} at ${lead.company}`,
      status: isAutoExecute ? 'executed' : 'pending',
      createdAt: new Date().toISOString(),
      executedAt: isAutoExecute ? new Date().toISOString() : undefined,
      path: updatedLead.path,
    };
    actions.push(action);
  }
  
  return { updatedLeads, actions };
}

/**
 * Get analytics for campaign/persona
 */
export async function getAnalytics(
  campaignId: string,
  personaId: string
): Promise<ExecutionResult> {
  await randomDelay(500, 1000);
  return getExecutionResult(campaignId, personaId);
}

/**
 * Enrich a lead with additional data
 */
export async function enrichLead(
  leadId: string,
  onProgress?: (message: string) => void
): Promise<Lead | null> {
  const lead = mockLeads.find(l => l.id === leadId);
  if (!lead) return null;
  
  const messages = [
    'Fetching LinkedIn profile...',
    'Analyzing company data...',
    'Gathering industry signals...',
    'Compiling enrichment data...',
  ];
  
  for (const message of messages) {
    onProgress?.(message);
    await delay(300 + Math.random() * 200);
  }
  
  return {
    ...lead,
    status: 'enriched' as const,
    followers: lead.followers || Math.floor(Math.random() * 5000) + 500,
    companySize: lead.companySize || '200-500',
    industry: lead.industry || 'Technology',
    techStack: lead.techStack || ['Salesforce', 'AWS', 'Slack'],
  };
}

/**
 * Approve and send a manual review lead
 */
export async function approveAndSend(
  leadId: string,
  emailBody: string,
  rating: number
): Promise<{ success: boolean; lead: Lead | null }> {
  await randomDelay(500, 1000);
  
  const lead = mockLeads.find(l => l.id === leadId);
  if (!lead) return { success: false, lead: null };
  
  return {
    success: true,
    lead: {
      ...lead,
      status: 'sent_manual' as const,
      lastActionAt: new Date().toISOString(),
    },
  };
}

/**
 * Regenerate email draft
 */
export async function regenerateDraft(
  leadId: string,
  currentDraft: string,
  rating: number
): Promise<{ newDraft: string }> {
  await randomDelay(800, 1200);
  
  const alternates = [
    `I noticed ${mockLeads.find(l => l.id === leadId)?.company || 'your company'} has been making moves in the compliance space. Given the upcoming audit season, I wanted to share some insights that helped similar companies reduce their compliance burden by 60%.

Would a 15-minute call this week work to explore if there's a fit?`,
    
    `Quick question: How is your team handling the increasing compliance requirements this quarter?

We've helped 50+ companies in your space automate their SOC2 workflows, and I'd love to share what's working.

Worth a quick chat?`,
    
    `I've been following your company's growth and wanted to reach out about something specific to your situation.

Based on your current tech stack and upcoming audit timeline, there might be some quick wins we could help with.

Do you have 10 minutes for a brief call?`,
  ];
  
  // Return a different alternate than the current draft
  const newDraft = alternates.find(a => a !== currentDraft) || alternates[0];
  return { newDraft };
}

/**
 * Create a new strategy from win pattern
 */
export async function createStrategyFromPattern(
  patternName: string,
  patternDescription: string
): Promise<{ strategyId: string; success: boolean }> {
  await randomDelay(500, 800);
  
  return {
    strategyId: `strategy-${Date.now()}`,
    success: true,
  };
}
