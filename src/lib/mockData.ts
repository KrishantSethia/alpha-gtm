import { 
  Campaign, 
  Lead, 
  Persona, 
  Strategy, 
  ABTestConfig, 
  AssetTemplate, 
  ExecutionResult,
  Connector,
  LeadEnrichment,
  DraftEmail
} from './types';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Campaigns
export const campaigns: Campaign[] = [
  {
    id: 'camp-001',
    name: 'Enterprise Compliance',
    description: 'Target CFOs and compliance leaders at mid-market companies facing audit pressure',
    product: 'ComplianceAI Pro',
    objective: 'Generate qualified meetings with finance leaders managing SOC2/audit requirements',
    totalLeads: 200,
    createdAt: '2024-11-01T10:00:00Z',
  },
  {
    id: 'camp-002',
    name: 'Usage-Based Billing Upgrade',
    description: 'Convert existing customers to new usage-based pricing model',
    product: 'BillingFlex',
    objective: 'Upgrade 50 accounts to usage-based billing within Q4',
    totalLeads: 85,
    createdAt: '2024-11-15T14:30:00Z',
  },
  {
    id: 'camp-003',
    name: 'Security-First CIO Initiative',
    description: 'Reach CIOs prioritizing security posture improvements',
    product: 'SecureStack Enterprise',
    objective: 'Book 30 demos with CIOs at companies with 500+ employees',
    totalLeads: 120,
    createdAt: '2024-10-20T09:00:00Z',
  },
];

// Companies for lead generation
const companies = [
  { name: 'TechFlow Inc', domain: 'techflow.io', industry: 'SaaS', size: '200-500' },
  { name: 'DataPrime Systems', domain: 'dataprime.com', industry: 'Data Analytics', size: '500-1000' },
  { name: 'CloudNine Solutions', domain: 'cloudnine.co', industry: 'Cloud Infrastructure', size: '100-200' },
  { name: 'FinanceStack', domain: 'financestack.com', industry: 'FinTech', size: '200-500' },
  { name: 'SecureOps Global', domain: 'secureops.io', industry: 'Cybersecurity', size: '500-1000' },
  { name: 'GrowthMetrics', domain: 'growthmetrics.co', industry: 'Marketing Tech', size: '50-100' },
  { name: 'ScaleForce', domain: 'scaleforce.com', industry: 'Enterprise Software', size: '1000+' },
  { name: 'Innovate Labs', domain: 'innovatelabs.io', industry: 'R&D', size: '100-200' },
  { name: 'PipelineHQ', domain: 'pipelinehq.com', industry: 'Sales Tech', size: '200-500' },
  { name: 'ComplianceFirst', domain: 'compliancefirst.co', industry: 'RegTech', size: '100-200' },
  { name: 'Apex Ventures', domain: 'apexventures.com', industry: 'VC/PE', size: '50-100' },
  { name: 'NexGen Systems', domain: 'nexgensys.io', industry: 'IT Services', size: '500-1000' },
  { name: 'Quantum Analytics', domain: 'quantumanalytics.co', industry: 'Business Intelligence', size: '200-500' },
  { name: 'Elevate Partners', domain: 'elevatepartners.com', industry: 'Consulting', size: '100-200' },
  { name: 'Synergy Corp', domain: 'synergycorp.io', industry: 'Enterprise Software', size: '1000+' },
  { name: 'Velocity Tech', domain: 'velocitytech.com', industry: 'Dev Tools', size: '200-500' },
  { name: 'Horizon Digital', domain: 'horizondigital.co', industry: 'Digital Agency', size: '50-100' },
  { name: 'Meridian Systems', domain: 'meridiansys.com', industry: 'Healthcare IT', size: '500-1000' },
  { name: 'Catalyst Software', domain: 'catalystsw.io', industry: 'SaaS', size: '200-500' },
  { name: 'Prism Technologies', domain: 'prismtech.co', industry: 'AI/ML', size: '100-200' },
];

const firstNames = ['Michael', 'Sarah', 'David', 'Jennifer', 'Robert', 'Lisa', 'James', 'Emily', 'William', 'Amanda', 'Christopher', 'Jessica', 'Daniel', 'Ashley', 'Matthew', 'Stephanie', 'Andrew', 'Nicole', 'Joseph', 'Rachel'];
const lastNames = ['Anderson', 'Thompson', 'Martinez', 'Johnson', 'Williams', 'Brown', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Lee', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Hall', 'Young'];

const titlesByPersona: Record<string, string[]> = {
  'persona-001': ['CFO', 'VP Finance', 'Chief Financial Officer', 'Finance Director', 'Controller'],
  'persona-002': ['CFO', 'VP Finance', 'Head of FP&A', 'Finance Director', 'VP Financial Planning'],
  'persona-003': ['CIO', 'CISO', 'VP Information Security', 'Head of IT Security', 'Chief Security Officer'],
  'persona-004': ['Head of Compliance', 'VP Risk & Compliance', 'Chief Compliance Officer', 'Director of Compliance', 'Risk Manager'],
};

const signalsByPersona: Record<string, string[][]> = {
  'persona-001': [
    ['Mentioned auditors', 'SOC2 renewal upcoming'],
    ['Budget cuts announced', 'Audit pressure'],
    ['Regulatory scrutiny', 'Mentioned compliance gaps'],
    ['Recently hired compliance team', 'SOC2 certification goal'],
    ['Mentioned auditor concerns', 'Q4 audit deadline'],
  ],
  'persona-002': [
    ['Growth funding round', 'Expanding finance team'],
    ['IPO preparation mentioned', 'Scaling operations'],
    ['Mentioned budget optimization', 'Cost reduction focus'],
    ['Revenue growth focus', 'Financial reporting upgrade'],
    ['Mentioned M&A activity', 'Due diligence needs'],
  ],
  'persona-003': [
    ['Security breach concern', 'Zero-trust initiative'],
    ['Mentioned vulnerability assessment', 'SIEM upgrade'],
    ['Compliance-driven security', 'SOC2 security controls'],
    ['Cloud security focus', 'Mentioned pen testing'],
    ['Security posture review', 'Board security mandate'],
  ],
  'persona-004': [
    ['Regulatory audit upcoming', 'Compliance automation need'],
    ['Mentioned risk assessment', 'Policy update required'],
    ['Industry regulation changes', 'Compliance gap identified'],
    ['Mentioned internal audit', 'Risk framework update'],
    ['Regulatory fine risk', 'Compliance reporting needs'],
  ],
};

// Generate ~200 leads
const generateLeads = (): Lead[] => {
  const leads: Lead[] = [];
  const personas = ['persona-001', 'persona-002', 'persona-003', 'persona-004'];
  const statuses: Lead['status'][] = ['new', 'enriched', 'in_engine', 'queued', 'sending', 'sent', 'manual_review', 'sent_manual'];
  
  for (let i = 0; i < 200; i++) {
    const personaId = personas[Math.floor(Math.random() * personas.length)];
    const company = companies[Math.floor(Math.random() * companies.length)];
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const titles = titlesByPersona[personaId];
    const title = titles[Math.floor(Math.random() * titles.length)];
    const signals = signalsByPersona[personaId][Math.floor(Math.random() * signalsByPersona[personaId].length)];
    const confidenceScore = Math.floor(Math.random() * 30) + 70; // 70-100
    const isVip = confidenceScore >= 95 || Math.random() < 0.1;
    const statusIndex = Math.floor(Math.random() * statuses.length);
    
    leads.push({
      id: `lead-${String(i + 1).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      title,
      company: company.name,
      domain: company.domain,
      linkedInUrl: `https://linkedin.com/in/${firstName.toLowerCase()}${lastName.toLowerCase()}`,
      source: ['LinkedIn', 'ZoomInfo', 'Apollo', 'Manual'][Math.floor(Math.random() * 4)],
      signals,
      personaId,
      path: Math.random() > 0.5 ? 'A' : 'B',
      confidenceScore,
      isVip,
      status: statuses[statusIndex],
      lastActionAt: statusIndex > 2 ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      estimatedARR: Math.floor(Math.random() * 500000) + 50000,
      followers: Math.floor(Math.random() * 5000) + 100,
      companySize: company.size,
      industry: company.industry,
      techStack: ['Salesforce', 'HubSpot', 'Slack', 'AWS', 'Snowflake', 'Tableau'].slice(0, Math.floor(Math.random() * 4) + 2),
    });
  }
  
  return leads;
};

export const leads: Lead[] = generateLeads();

// Personas
export const personas: Persona[] = [
  {
    id: 'persona-001',
    name: 'Audit Risk CFO',
    description: 'Finance leaders under audit pressure, prioritizing compliance and risk mitigation. Typically at mid-market companies facing SOC2 renewals or regulatory scrutiny.',
    leadCount: leads.filter(l => l.personaId === 'persona-001').length,
    confidence: 94,
    signals: ['Mentioned auditors', 'SOC2 renewal', 'Budget cuts', 'Regulatory pressure', 'Compliance gaps'],
    exampleLeadIds: leads.filter(l => l.personaId === 'persona-001').slice(0, 5).map(l => l.id),
    matchScore: 95,
  },
  {
    id: 'persona-002',
    name: 'Growth CFO',
    description: 'Finance executives focused on scaling operations, often preparing for funding rounds or IPO. Value efficiency and strategic planning tools.',
    leadCount: leads.filter(l => l.personaId === 'persona-002').length,
    confidence: 88,
    signals: ['Growth funding', 'IPO preparation', 'Scaling operations', 'Budget optimization', 'M&A activity'],
    exampleLeadIds: leads.filter(l => l.personaId === 'persona-002').slice(0, 5).map(l => l.id),
    matchScore: 82,
  },
  {
    id: 'persona-003',
    name: 'Security-First CIO',
    description: 'Technology leaders prioritizing security posture, often responding to board mandates or recent industry breaches. Focus on zero-trust and compliance.',
    leadCount: leads.filter(l => l.personaId === 'persona-003').length,
    confidence: 91,
    signals: ['Security initiative', 'Zero-trust', 'Vulnerability assessment', 'Board mandate', 'Compliance-driven'],
    exampleLeadIds: leads.filter(l => l.personaId === 'persona-003').slice(0, 5).map(l => l.id),
    matchScore: 78,
  },
  {
    id: 'persona-004',
    name: 'Compliance Champion',
    description: 'Risk and compliance officers navigating complex regulatory requirements. Need automation and reporting tools to manage growing compliance burden.',
    leadCount: leads.filter(l => l.personaId === 'persona-004').length,
    confidence: 86,
    signals: ['Regulatory audit', 'Compliance automation', 'Risk assessment', 'Policy updates', 'Internal audit'],
    exampleLeadIds: leads.filter(l => l.personaId === 'persona-004').slice(0, 5).map(l => l.id),
    matchScore: 75,
  },
];

// Strategies
export const strategies: Strategy[] = [
  {
    id: 'strategy-001',
    name: 'Compliance Urgency Play',
    description: 'High-touch sequence for risk-averse buyers facing immediate compliance deadlines',
    tags: ['High risk aversion', 'Urgent timeline', 'Audit-focused'],
    recommendedPersonaIds: ['persona-001', 'persona-004'],
    defaultPlanSteps: [
      { id: 'step-1', order: 1, type: 'linkedin_connect', label: 'LinkedIn Connection Request', autoMode: 'auto' },
      { id: 'step-2', order: 2, type: 'email', label: 'Compliance Risk Email', autoMode: 'auto' },
      { id: 'step-3', order: 3, type: 'asset', label: 'Send Risk Assessment', autoMode: 'auto' },
      { id: 'step-4', order: 4, type: 'email', label: 'Follow-up with Case Study', autoMode: 'auto' },
      { id: 'step-5', order: 5, type: 'meeting', label: 'Book Discovery Call', autoMode: 'manual' },
    ],
  },
  {
    id: 'strategy-002',
    name: 'Growth Partnership Sequence',
    description: 'Value-focused outreach for growth-minded executives exploring scalable solutions',
    tags: ['Growth-focused', 'ROI-driven', 'Partnership tone'],
    recommendedPersonaIds: ['persona-002'],
    defaultPlanSteps: [
      { id: 'step-1', order: 1, type: 'linkedin_connect', label: 'LinkedIn Connection', autoMode: 'auto' },
      { id: 'step-2', order: 2, type: 'email', label: 'Growth Value Prop Email', autoMode: 'auto' },
      { id: 'step-3', order: 3, type: 'offer', label: 'Send ROI Calculator', autoMode: 'auto' },
      { id: 'step-4', order: 4, type: 'email', label: 'Customer Success Story', autoMode: 'auto' },
      { id: 'step-5', order: 5, type: 'meeting', label: 'Schedule Strategy Call', autoMode: 'manual' },
    ],
  },
  {
    id: 'strategy-003',
    name: 'Security Trust Builder',
    description: 'Technical credibility-first approach for security-conscious technology leaders',
    tags: ['Technical depth', 'Trust-building', 'Security-first'],
    recommendedPersonaIds: ['persona-003'],
    defaultPlanSteps: [
      { id: 'step-1', order: 1, type: 'linkedin_connect', label: 'LinkedIn Intro', autoMode: 'auto' },
      { id: 'step-2', order: 2, type: 'email', label: 'Security Posture Email', autoMode: 'auto' },
      { id: 'step-3', order: 3, type: 'asset', label: 'Technical Architecture Doc', autoMode: 'auto' },
      { id: 'step-4', order: 4, type: 'email', label: 'Compliance Mapping Email', autoMode: 'auto' },
      { id: 'step-5', order: 5, type: 'meeting', label: 'Book Technical Demo', autoMode: 'manual' },
    ],
  },
  {
    id: 'strategy-004',
    name: 'Cost Efficiency Sprint',
    description: 'Budget-conscious messaging for executives focused on cost reduction',
    tags: ['Cost-sensitive', 'Quick wins', 'Efficiency-focused'],
    recommendedPersonaIds: ['persona-001', 'persona-002'],
    defaultPlanSteps: [
      { id: 'step-1', order: 1, type: 'linkedin_connect', label: 'LinkedIn Outreach', autoMode: 'auto' },
      { id: 'step-2', order: 2, type: 'email', label: 'Cost Savings Email', autoMode: 'auto' },
      { id: 'step-3', order: 3, type: 'asset', label: 'TCO Comparison Sheet', autoMode: 'auto' },
      { id: 'step-4', order: 4, type: 'meeting', label: 'Quick Value Assessment', autoMode: 'manual' },
    ],
  },
];

// A/B Test Config
export const defaultABTestConfig: ABTestConfig = {
  variable: 'asset_type',
  pathA: {
    label: 'Risk Assessment Report',
    assetTemplateId: 'asset-001',
  },
  pathB: {
    label: 'Compliance Checklist',
    assetTemplateId: 'asset-002',
  },
  split: 50,
  enabled: false,
};

// Asset Templates
export const assetTemplates: AssetTemplate[] = [
  {
    id: 'asset-001',
    name: 'Personalized Risk Assessment',
    type: 'risk_assessment',
    previewTitle: 'Compliance Risk Assessment for [Company]',
    previewBody: `Dear [Name],

Based on our analysis of [Company]'s current compliance posture in the [Industry] sector, we've identified several key risk areas that may impact your upcoming audit cycle.

Key Findings:
• Your current SOC2 controls may have gaps in [specific area]
• Industry peers have reported 40% reduction in audit prep time with automated compliance
• [Audit Date] is approaching - we recommend starting preparation now

We've prepared a detailed risk assessment specifically for [Company] that outlines:
1. Critical compliance gaps and remediation priorities
2. Recommended automation opportunities
3. Timeline for SOC2 readiness

Would you have 15 minutes this week to discuss these findings?

Best regards,
GTM ALPHA Team`,
  },
  {
    id: 'asset-002',
    name: 'Compliance Readiness Checklist',
    type: 'checklist',
    previewTitle: '[Company] SOC2 Readiness Checklist',
    previewBody: `Hi [Name],

I noticed [Company] is navigating SOC2 compliance requirements. Here's a practical checklist we've developed from working with 200+ [Industry] companies:

✓ SOC2 Readiness Checklist for [Company]:

□ Access Control Review
  - User access audit completed
  - Privileged access documented
  - Access removal process defined

□ Security Monitoring
  - Log aggregation configured
  - Alert thresholds set
  - Incident response plan tested

□ Vendor Management
  - Third-party risk assessments current
  - Vendor SOC2 reports collected
  - Data processing agreements signed

□ Policy Documentation
  - Security policies updated (last 12 months)
  - Employee acknowledgments collected
  - Training records maintained

Based on typical [Industry] timelines, starting 90 days before [Audit Date] is optimal.

Want me to walk through which items typically need the most attention?

Best,
GTM ALPHA Team`,
  },
  {
    id: 'asset-003',
    name: 'ROI Calculator',
    type: 'risk_assessment',
    previewTitle: 'Compliance ROI Calculator for [Company]',
    previewBody: `[Name],

For a [Industry] company of [Company]'s size, here's what automation typically delivers:

Projected Annual Savings:
• Manual audit prep: 200 hours → 40 hours (80% reduction)
• Compliance staff time: $150K savings
• Audit remediation costs: 60% reduction
• Insurance premium impact: 15-20% reduction

Total estimated ROI: 340% in Year 1

Should I show you the specific calculations for [Company]?

Best,
GTM ALPHA Team`,
  },
];

// Execution Results (with slight randomization)
export const getExecutionResult = (campaignId: string, personaId: string): ExecutionResult => {
  const baseResults: Record<string, ExecutionResult> = {
    'persona-001': {
      campaignId,
      personaId,
      pathAReplyRate: 12,
      pathBReplyRate: 23,
      pathAMeetingRate: 4,
      pathBMeetingRate: 9,
      totalLeads: leads.filter(l => l.personaId === 'persona-001').length,
      totalActions: 450,
      rootCauses: [
        'Path A "Risk Assessment" triggered spam filters in 18% of sends due to attachment size',
        'Path A subject line "Risk Assessment" had lower open rates than Path B "Checklist"',
        'Leads with "budget cuts" signal showed 40% lower engagement with longer-form content',
        'Path A emails sent on Monday had 25% lower open rates than mid-week sends',
      ],
      winPatterns: [
        'Leads mentioning "auditor visit" + checklist tone had 40% reply rate',
        'CFOs at 200-500 employee companies responded 2.3x more to checklists',
        'Leads with "SOC2 renewal" signal + Path B had 35% meeting conversion',
        'Follow-up within 48 hours of LinkedIn accept increased reply rate by 28%',
      ],
      autoExecuted: 180,
      manualReview: 20,
    },
    'persona-002': {
      campaignId,
      personaId,
      pathAReplyRate: 18,
      pathBReplyRate: 15,
      pathAMeetingRate: 7,
      pathBMeetingRate: 5,
      totalLeads: leads.filter(l => l.personaId === 'persona-002').length,
      totalActions: 280,
      rootCauses: [
        'Growth-focused leads prefer detailed ROI data over quick checklists',
        'IPO-track companies showed 30% higher engagement with comprehensive reports',
        'Path B checklist format perceived as "too basic" for strategic discussions',
      ],
      winPatterns: [
        'Leads with "funding round" signal responded best to partnership messaging',
        'VP Finance titles had 25% higher engagement than CFO titles for this persona',
        'Companies in growth phase (Series B+) had 3x meeting conversion',
      ],
      autoExecuted: 140,
      manualReview: 15,
    },
    'persona-003': {
      campaignId,
      personaId,
      pathAReplyRate: 20,
      pathBReplyRate: 22,
      pathAMeetingRate: 8,
      pathBMeetingRate: 9,
      totalLeads: leads.filter(l => l.personaId === 'persona-003').length,
      totalActions: 320,
      rootCauses: [
        'Technical depth appreciated equally across both paths for security audience',
        'Slight edge for checklist format due to actionable, scannable structure',
        'CISOs preferred shorter initial outreach with option for deep-dive',
      ],
      winPatterns: [
        'Security leaders with "board mandate" signal had 45% reply rate',
        'Zero-trust keywords in outreach correlated with 2x engagement',
        'Technical case studies outperformed generic value props by 35%',
      ],
      autoExecuted: 95,
      manualReview: 12,
    },
    'persona-004': {
      campaignId,
      personaId,
      pathAReplyRate: 14,
      pathBReplyRate: 28,
      pathAMeetingRate: 5,
      pathBMeetingRate: 12,
      totalLeads: leads.filter(l => l.personaId === 'persona-004').length,
      totalActions: 200,
      rootCauses: [
        'Compliance officers strongly prefer actionable checklists over reports',
        'Path A report format seen as "more work to review" by busy compliance teams',
        'Checklist format aligned better with compliance officers\' existing workflows',
      ],
      winPatterns: [
        'Leads with "regulatory audit" signal + checklist had 50% reply rate',
        'Compliance titles responded 3x better to checklist than risk assessment',
        'Mentions of specific regulations (SOC2, GDPR) boosted engagement 40%',
      ],
      autoExecuted: 85,
      manualReview: 10,
    },
  };

  const base = baseResults[personaId] || baseResults['persona-001'];
  
  // Add random noise to make it feel dynamic
  const noise = () => Math.floor(Math.random() * 5) - 2; // -2 to +2
  
  return {
    ...base,
    pathAReplyRate: Math.max(5, base.pathAReplyRate + noise()),
    pathBReplyRate: Math.max(5, base.pathBReplyRate + noise()),
    pathAMeetingRate: Math.max(1, base.pathAMeetingRate + Math.floor(noise() / 2)),
    pathBMeetingRate: Math.max(1, base.pathBMeetingRate + Math.floor(noise() / 2)),
  };
};

// Connectors
export const connectors: Connector[] = [
  { id: 'linkedin', name: 'LinkedIn', icon: 'linkedin', status: 'not_connected' },
  { id: 'twitter', name: 'X / Twitter', icon: 'twitter', status: 'not_connected' },
  { id: 'salesforce', name: 'Salesforce', icon: 'salesforce', status: 'not_connected' },
  { id: 'news', name: 'News Feeds', icon: 'news', status: 'not_connected' },
];

// Lead Enrichment Data
export const getLeadEnrichment = (lead: Lead): LeadEnrichment => {
  return {
    leadId: lead.id,
    linkedIn: {
      headline: `${lead.title} at ${lead.company} | ${lead.industry || 'Technology'} Leader`,
      followers: lead.followers || Math.floor(Math.random() * 5000) + 500,
      connections: '500+',
      recentPosts: [
        `Excited to share that ${lead.company} just completed our SOC2 Type II certification!`,
        'Great insights from the CFO Summit on managing compliance in a scaling organization.',
        `Looking forward to discussing ${lead.industry || 'industry'} trends at next week\'s conference.`,
      ],
    },
    company: {
      size: lead.companySize || '200-500 employees',
      industry: lead.industry || 'Technology',
      revenue: `$${Math.floor(Math.random() * 100) + 10}M - $${Math.floor(Math.random() * 100) + 110}M`,
      techStack: lead.techStack || ['Salesforce', 'AWS', 'Slack', 'Tableau'],
      recentNews: [
        `${lead.company} announces Series B funding round`,
        `${lead.company} expands compliance team ahead of audit season`,
        `${lead.company} recognized in Top 100 Fastest Growing Companies`,
      ],
    },
  };
};

// Draft Emails
export const getDraftEmail = (lead: Lead, persona: Persona, path: 'A' | 'B'): DraftEmail => {
  const template = assetTemplates.find(t => t.id === (path === 'A' ? 'asset-001' : 'asset-002'));
  
  const subject = path === 'A' 
    ? `${lead.company} Compliance Risk Assessment`
    : `Your ${lead.company} SOC2 Readiness Checklist`;
  
  const body = template?.previewBody
    .replace(/\[Company\]/g, lead.company)
    .replace(/\[Name\]/g, lead.name.split(' ')[0])
    .replace(/\[Industry\]/g, lead.industry || 'Technology')
    .replace(/\[Audit Date\]/g, 'Q1 2025')
    || 'Draft email content';

  return {
    subject,
    body,
    alternates: [
      `Quick question about ${lead.company}'s compliance approach`,
      `Saw ${lead.company} is preparing for SOC2 - can I help?`,
      `${lead.name.split(' ')[0]}, compliance insights for ${lead.company}`,
    ],
  };
};

// Scanner progress messages
export const scannerMessages = [
  'Analyzing LinkedIn activity patterns...',
  'Scanning company news and press releases...',
  'Processing financial signals...',
  'Identifying compliance indicators...',
  'Mapping organizational structures...',
  'Correlating industry trends...',
  'Building persona confidence scores...',
  'Finalizing digital imprint analysis...',
];

// Context keywords mapping
export const contextKeywords: Record<string, string[]> = {
  audit: ['audits', 'auditor', 'audit season', 'compliance audit'],
  compliance: ['SOC2', 'regulatory', 'compliance', 'regulations'],
  risk: ['risk', 'risk assessment', 'risk management', 'risk mitigation'],
  security: ['security', 'cybersecurity', 'data security', 'infosec'],
  budget: ['budget', 'cost', 'spending', 'investment'],
  growth: ['growth', 'scaling', 'expansion', 'funding'],
};

// Sample context text
export const sampleContextText = `Our Enterprise Compliance campaign targets CFOs and finance leaders at mid-market SaaS companies who are facing increasing pressure from auditors and regulators. 

Key signals we're tracking:
- SOC2 certification renewals in Q1 2025
- Recent mentions of audit concerns on LinkedIn
- Companies that have hired compliance roles in the past 6 months
- Budget discussions around compliance tooling

The ideal customer is experiencing audit fatigue and looking for automation solutions to reduce manual compliance work. They typically have 200-1000 employees and are in growth mode, making efficiency critical.`;
