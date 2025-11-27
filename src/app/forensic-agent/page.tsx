'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageLayout } from '@/components/layout';
import { 
  Card, CardHeader, CardBody,
  Button, Badge, 
  Select,
  Modal
} from '@/components/ui';
import { 
  useCampaignState, 
  useCurrentCampaign, 
  useSelectedPersona
} from '@/lib/CampaignContext';
import { getAnalytics } from '@/lib/mockApi';
import { ExecutionResult, Strategy } from '@/lib/types';

// Animated counter hook
function useAnimatedNumber(target: number, duration: number = 1500) {
  const [current, setCurrent] = useState(0);
  
  useEffect(() => {
    const startTime = Date.now();
    const startValue = current;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = startValue + (target - startValue) * eased;
      
      setCurrent(Math.round(value * 10) / 10);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [target, duration]);
  
  return current;
}

// KPI Card Component
function KPICard({ 
  title, 
  value, 
  suffix = '', 
  prefix = '',
  variant = 'default',
  comparison,
  description
}: { 
  title: string; 
  value: number; 
  suffix?: string;
  prefix?: string;
  variant?: 'default' | 'success' | 'warning' | 'primary';
  comparison?: { value: number; label: string };
  description?: string;
}) {
  const animatedValue = useAnimatedNumber(value);
  
  const variantStyles = {
    default: 'text-white',
    success: 'text-success',
    warning: 'text-warning',
    primary: 'text-primary',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card animate={false} className="h-full">
        <CardBody className="space-y-2">
          <p className="text-sm text-gray-400">{title}</p>
          <div className="flex items-end gap-2">
            <span className={`text-3xl font-bold ${variantStyles[variant]}`}>
              {prefix}{animatedValue.toFixed(value % 1 !== 0 ? 1 : 0)}{suffix}
            </span>
            {comparison && (
              <span className={`text-sm mb-1 ${comparison.value > 0 ? 'text-success' : 'text-danger'}`}>
                {comparison.value > 0 ? '+' : ''}{comparison.value}% {comparison.label}
              </span>
            )}
          </div>
          {description && (
            <p className="text-xs text-gray-500">{description}</p>
          )}
        </CardBody>
      </Card>
    </motion.div>
  );
}

// Simple Bar Chart Component
function BarChart({ 
  dataA, 
  dataB, 
  labelA = 'Path A', 
  labelB = 'Path B',
  title = 'Reply Rate Comparison'
}: { 
  dataA: number; 
  dataB: number;
  labelA?: string;
  labelB?: string;
  title?: string;
}) {
  const max = Math.max(dataA, dataB, 30);
  const heightA = (dataA / max) * 200;
  const heightB = (dataB / max) * 200;

  return (
    <Card animate={false}>
      <CardHeader>{title}</CardHeader>
      <CardBody>
        <div className="flex items-end justify-center gap-12 h-64">
          {/* Path A */}
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: heightA }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="w-20 bg-gradient-to-t from-primary to-primary/60 rounded-t-lg relative group"
            >
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface px-2 py-1 rounded text-sm text-white border border-border">
                {dataA}%
              </div>
            </motion.div>
            <div className="mt-3 text-center">
              <p className="text-sm font-medium text-white">{dataA}%</p>
              <p className="text-xs text-gray-400">{labelA}</p>
              <Badge variant="info" className="mt-1">Risk Assessment</Badge>
            </div>
          </div>

          {/* Path B */}
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: heightB }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
              className="w-20 bg-gradient-to-t from-success to-success/60 rounded-t-lg relative group"
            >
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface px-2 py-1 rounded text-sm text-white border border-border">
                {dataB}%
              </div>
            </motion.div>
            <div className="mt-3 text-center">
              <p className="text-sm font-medium text-white">{dataB}%</p>
              <p className="text-xs text-gray-400">{labelB}</p>
              <Badge variant="success" className="mt-1">Checklist</Badge>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

// Verdict Card
function VerdictCard({ results }: { results: ExecutionResult }) {
  const { setPromotedPath, promotedPath, addToast } = useCampaignState();
  
  const winner = results.pathBReplyRate > results.pathAReplyRate ? 'B' : 'A';
  const improvement = Math.abs(
    ((results.pathBReplyRate - results.pathAReplyRate) / results.pathAReplyRate) * 100
  ).toFixed(0);

  const handlePromote = () => {
    setPromotedPath(winner as 'A' | 'B');
    addToast({ 
      type: 'success', 
      message: `Path ${winner} (${winner === 'B' ? 'Compliance Checklist' : 'Risk Assessment'}) promoted as default`
    });
  };

  return (
    <Card animate={false} className="h-full">
      <CardHeader>Due Diligence Verdict</CardHeader>
      <CardBody className="space-y-4">
        <div className="p-4 bg-surfaceLight rounded-lg border border-success/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-white">Path {winner} Wins</p>
              <p className="text-xs text-gray-400">
                {winner === 'B' ? 'Compliance Checklist' : 'Risk Assessment'}
              </p>
            </div>
          </div>
          
          <p className="text-sm text-gray-300">
            Path {winner} outperformed Path {winner === 'B' ? 'A' : 'B'} by <span className="font-semibold text-success">{improvement}%</span> in 
            reply rate, with significantly higher meeting conversion rates.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-400">
            <span>Path A Reply Rate</span>
            <span className="text-white">{results.pathAReplyRate}%</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Path B Reply Rate</span>
            <span className="text-success font-medium">{results.pathBReplyRate}%</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Path A Meetings</span>
            <span className="text-white">{results.pathAMeetingRate}%</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Path B Meetings</span>
            <span className="text-success font-medium">{results.pathBMeetingRate}%</span>
          </div>
        </div>

        <Button 
          onClick={handlePromote} 
          className="w-full"
          disabled={promotedPath === winner}
        >
          {promotedPath === winner ? (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Path {winner} Promoted
            </>
          ) : (
            <>Promote Path {winner} as Default</>
          )}
        </Button>
      </CardBody>
    </Card>
  );
}

// Root Cause Analysis Card
function RCACard({ rootCauses }: { rootCauses: string[] }) {
  return (
    <Card animate={false} className="h-full">
      <CardHeader>Root Cause Analysis</CardHeader>
      <CardBody>
        <p className="text-sm text-gray-400 mb-4">
          AI analysis of why certain paths underperformed:
        </p>
        <ul className="space-y-3">
          {rootCauses.map((cause, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-danger/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className="text-sm text-gray-300">{cause}</p>
            </motion.li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

// Win Pattern Card
function WinPatternCard({ 
  pattern, 
  index,
  onCreateWorkflow 
}: { 
  pattern: string; 
  index: number;
  onCreateWorkflow: (pattern: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card animate={false}>
        <CardBody>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-300">{pattern}</p>
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-2"
                onClick={() => onCreateWorkflow(pattern)}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Workflow
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
}

// Main Page
export default function ForensicAgentPage() {
  const { 
    campaigns, 
    personas,
    currentCampaignId,
    selectedPersonaId,
    setCurrentCampaign,
    setSelectedPersona,
    addStrategy,
    addToast
  } = useCampaignState();
  
  const [results, setResults] = useState<ExecutionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState('');

  // Load analytics when campaign/persona changes
  useEffect(() => {
    if (currentCampaignId && selectedPersonaId) {
      setIsLoading(true);
      getAnalytics(currentCampaignId, selectedPersonaId)
        .then(setResults)
        .finally(() => setIsLoading(false));
    }
  }, [currentCampaignId, selectedPersonaId]);

  const handleCreateWorkflow = (pattern: string) => {
    setSelectedPattern(pattern);
    setShowWorkflowModal(true);
  };

  const handleConfirmWorkflow = () => {
    const newStrategy: Strategy = {
      id: `strategy-${Date.now()}`,
      name: 'Audit Rescue Play',
      description: `AI-generated strategy based on win pattern: ${selectedPattern.substring(0, 50)}...`,
      tags: ['AI-Generated', 'Win Pattern', 'Audit-focused'],
      recommendedPersonaIds: [selectedPersonaId || ''],
      defaultPlanSteps: [
        { id: 'step-1', order: 1, type: 'linkedin_connect', label: 'LinkedIn Connection', autoMode: 'auto' },
        { id: 'step-2', order: 2, type: 'email', label: 'Pattern-Optimized Email', autoMode: 'auto' },
        { id: 'step-3', order: 3, type: 'asset', label: 'Compliance Checklist', autoMode: 'auto' },
        { id: 'step-4', order: 4, type: 'meeting', label: 'Quick Assessment Call', autoMode: 'manual' },
      ],
      isNew: true,
    };
    
    addStrategy(newStrategy);
    addToast({ 
      type: 'success', 
      message: 'New strategy "Audit Rescue Play" created and added to GTM Lab' 
    });
    setShowWorkflowModal(false);
  };

  return (
    <PageLayout
      title="Forensic Agent"
      subtitle="Analyze performance, understand root causes, and discover winning patterns"
    >
      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <Select
          options={campaigns.map(c => ({ value: c.id, label: c.name }))}
          value={currentCampaignId || ''}
          onChange={setCurrentCampaign}
          label="Campaign"
          className="w-64"
        />
        <Select
          options={[
            { value: '', label: 'All Personas' },
            ...personas.map(p => ({ value: p.id, label: p.name }))
          ]}
          value={selectedPersonaId || ''}
          onChange={(v) => setSelectedPersona(v || null)}
          label="Persona"
          className="w-64"
        />
        <Select
          options={[
            { value: '7d', label: 'Last 7 days' },
            { value: '30d', label: 'Last 30 days' },
            { value: '90d', label: 'Last 90 days' },
          ]}
          value="30d"
          onChange={() => {}}
          label="Date Range"
          className="w-48"
        />
      </div>

      {!selectedPersonaId ? (
        <Card className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Select a Persona</h3>
          <p className="text-gray-400">Choose a persona to view detailed analytics and performance insights</p>
        </Card>
      ) : isLoading ? (
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-surface rounded-card border border-border animate-pulse" />
          ))}
        </div>
      ) : results && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-4 gap-4">
            <KPICard
              title="Path A Reply Rate"
              value={results.pathAReplyRate}
              suffix="%"
              variant="primary"
            />
            <KPICard
              title="Path B Reply Rate"
              value={results.pathBReplyRate}
              suffix="%"
              variant="success"
              comparison={{ value: Math.round((results.pathBReplyRate - results.pathAReplyRate) / results.pathAReplyRate * 100), label: 'vs Path A' }}
            />
            <KPICard
              title="Meetings Booked"
              value={Math.round(results.totalLeads * (results.pathBMeetingRate / 100))}
              description={`${results.pathBMeetingRate}% conversion rate`}
            />
            <KPICard
              title="Auto vs Manual"
              value={results.autoExecuted}
              suffix={` / ${results.manualReview}`}
              description="Auto-Pilot / Control Tower"
            />
          </div>

          {/* Chart Row */}
          <div className="grid grid-cols-2 gap-6">
            <BarChart
              dataA={results.pathAReplyRate}
              dataB={results.pathBReplyRate}
            />
            
            <BarChart
              dataA={results.pathAMeetingRate}
              dataB={results.pathBMeetingRate}
              title="Meeting Conversion Rate"
            />
          </div>

          {/* Verdict & RCA */}
          <div className="grid grid-cols-2 gap-6">
            <VerdictCard results={results} />
            <RCACard rootCauses={results.rootCauses} />
          </div>

          {/* Win Patterns */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Win-Pattern Decoder</h3>
            <div className="grid grid-cols-2 gap-4">
              {results.winPatterns.map((pattern, index) => (
                <WinPatternCard
                  key={index}
                  pattern={pattern}
                  index={index}
                  onCreateWorkflow={handleCreateWorkflow}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Workflow Modal */}
      <Modal 
        isOpen={showWorkflowModal} 
        onClose={() => setShowWorkflowModal(false)}
        title="Create Strategy from Win Pattern"
        size="md"
      >
        <div className="space-y-4">
          <div className="p-4 bg-surfaceLight rounded-lg border border-border">
            <p className="text-sm text-gray-400 mb-2">Based on pattern:</p>
            <p className="text-white">{selectedPattern}</p>
          </div>

          <div className="p-4 bg-success/10 rounded-lg border border-success/20">
            <h4 className="font-semibold text-white mb-2">New Strategy: Audit Rescue Play</h4>
            <p className="text-sm text-gray-400">
              This will create a new optimized strategy targeting leads with matching signals,
              using the compliance checklist format that showed high engagement.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-400">Suggested workflow:</p>
            <ol className="list-decimal list-inside text-sm text-gray-300 space-y-1">
              <li>LinkedIn Connection Request</li>
              <li>Pattern-Optimized Email with Checklist</li>
              <li>Follow-up with Case Study</li>
              <li>Quick Assessment Call (Manual)</li>
            </ol>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowWorkflowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmWorkflow}>
              Create Strategy
            </Button>
          </div>
        </div>
      </Modal>
    </PageLayout>
  );
}
