'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThreeColumnLayout, ContextBanner } from '@/components/layout';
import { 
  Card, CardHeader, CardBody,
  Button, Badge, Toggle,
  Slider, Select, TextArea, StarRating,
  ProgressBar,
  Modal, Drawer, ConfirmModal,
  LeadTable
} from '@/components/ui';
import { 
  useCampaignState, 
  useCurrentCampaign, 
  useSelectedPersona,
  useSelectedStrategy,
  usePersonaLeads
} from '@/lib/CampaignContext';
import { generateAssets, executeCampaign, approveAndSend, regenerateDraft } from '@/lib/mockApi';
import { assetTemplates, getDraftEmail } from '@/lib/mockData';
import { Strategy, Lead, PlanStep, ABTestConfig, GeneratedAsset } from '@/lib/types';

// Strategy Library (Left Column)
function StrategyLibrary() {
  const { strategies, selectedStrategyId, setSelectedStrategy } = useCampaignState();
  const selectedPersona = useSelectedPersona();

  const filteredStrategies = useMemo(() => {
    if (!selectedPersona) return strategies;
    return strategies.sort((a, b) => {
      const aRecommended = a.recommendedPersonaIds.includes(selectedPersona.id);
      const bRecommended = b.recommendedPersonaIds.includes(selectedPersona.id);
      if (aRecommended && !bRecommended) return -1;
      if (!aRecommended && bRecommended) return 1;
      return 0;
    });
  }, [strategies, selectedPersona]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Strategy Library</h2>
        <span className="text-xs text-gray-500">{strategies.length} strategies</span>
      </div>

      <div className="space-y-3">
        {filteredStrategies.map((strategy) => {
          const isSelected = selectedStrategyId === strategy.id;
          const isRecommended = selectedPersona && strategy.recommendedPersonaIds.includes(selectedPersona.id);
          
          return (
            <motion.div
              key={strategy.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card
                onClick={() => setSelectedStrategy(strategy.id)}
                selected={isSelected}
                className="relative"
              >
                {strategy.isNew && (
                  <div className="absolute -top-2 -right-2">
                    <Badge variant="new">New</Badge>
                  </div>
                )}
                <CardBody className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-white">{strategy.name}</h3>
                      {isRecommended && (
                        <span className="text-xs text-success">✓ Recommended for this persona</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2">{strategy.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {strategy.tags.slice(0, 2).map((tag) => (
                      <span 
                        key={tag}
                        className="px-2 py-0.5 text-[10px] bg-surfaceLight text-gray-400 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// Action Plan Builder (Center)
function ActionPlanBuilder() {
  const { 
    abConfig, 
    setABConfig, 
    confidenceThreshold, 
    setConfidenceThreshold,
    selectedPersonaId,
    leads,
    updateLead,
    addToast,
    promotedPath
  } = useCampaignState();
  const campaign = useCurrentCampaign();
  const selectedPersona = useSelectedPersona();
  const selectedStrategy = useSelectedStrategy();
  const personaLeads = usePersonaLeads(selectedPersonaId);
  
  const [showABModal, setShowABModal] = useState(false);
  const [showLaunchModal, setShowLaunchModal] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [highlightedLeads, setHighlightedLeads] = useState<Set<string>>(new Set());
  const [highlightColor, setHighlightColor] = useState<'green' | 'amber'>('green');
  const [showControlTower, setShowControlTower] = useState(false);
  const [selectedVipLead, setSelectedVipLead] = useState<Lead | null>(null);

  // Calculate execution counts
  const executionCounts = useMemo(() => {
    const autoLeads = personaLeads.filter(l => l.confidenceScore >= confidenceThreshold && !l.isVip);
    const manualLeads = personaLeads.filter(l => l.confidenceScore < confidenceThreshold || l.isVip);
    return {
      auto: autoLeads.length,
      manual: manualLeads.length,
      total: personaLeads.length,
    };
  }, [personaLeads, confidenceThreshold]);

  const handleLaunchCampaign = useCallback(async () => {
    setIsLaunching(true);
    
    try {
      const leadIds = personaLeads.map(l => l.id);
      await executeCampaign(
        campaign?.id || '',
        selectedPersonaId || '',
        leadIds,
        confidenceThreshold,
        abConfig,
        (leadId, status) => {
          updateLead(leadId, { status });
          
          const lead = personaLeads.find(l => l.id === leadId);
          const color = lead?.isVip || lead?.confidenceScore! < confidenceThreshold ? 'amber' : 'green';
          setHighlightColor(color);
          setHighlightedLeads(prev => {
            const next = new Set(Array.from(prev));
            next.add(leadId);
            return next;
          });
          
          // Remove highlight after animation
          setTimeout(() => {
            setHighlightedLeads(prev => {
              const next = new Set(Array.from(prev));
              next.delete(leadId);
              return next;
            });
          }, 2000);
        }
      );
      
      addToast({ 
        type: 'success', 
        message: `${executionCounts.auto} leads executed via Auto-Pilot, ${executionCounts.manual} queued for Control Tower` 
      });
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to launch campaign' });
    } finally {
      setIsLaunching(false);
      setShowLaunchModal(false);
    }
  }, [campaign, selectedPersonaId, personaLeads, confidenceThreshold, abConfig, executionCounts, updateLead, addToast]);

  const handleRowClick = (lead: Lead) => {
    if (lead.status === 'manual_review' || lead.isVip) {
      setSelectedVipLead(lead);
      setShowControlTower(true);
    }
  };

  if (!selectedStrategy) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Select a Strategy</h3>
          <p className="text-gray-400 text-sm">
            Choose a strategy from the library to build your action plan
          </p>
        </Card>
      </div>
    );
  }

  // Build steps with A/B split if enabled
  const buildSteps = () => {
    const steps = [...selectedStrategy.defaultPlanSteps];
    if (abConfig.enabled) {
      const emailStepIndex = steps.findIndex(s => s.type === 'email');
      if (emailStepIndex !== -1) {
        const emailStep = steps[emailStepIndex];
        steps.splice(emailStepIndex, 1, 
          { ...emailStep, id: `${emailStep.id}-a`, pathLabel: 'A' as const },
          { ...emailStep, id: `${emailStep.id}-b`, pathLabel: 'B' as const }
        );
      }
    }
    return steps;
  };

  return (
    <div className="space-y-6">
      {/* Context Banner */}
      {campaign && selectedPersona && (
        <ContextBanner items={[
          { label: 'Campaign', value: campaign.name },
          { label: 'Persona', value: selectedPersona.name },
          { label: 'Leads', value: `${personaLeads.length}` },
        ]} />
      )}

      {/* Strategy Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">{selectedStrategy.name}</h2>
          <p className="text-sm text-gray-400">{selectedStrategy.description}</p>
        </div>
        <Toggle
          enabled={abConfig.enabled}
          onChange={(enabled) => {
            if (enabled) {
              setShowABModal(true);
            } else {
              setABConfig({ ...abConfig, enabled: false });
            }
          }}
          label="Enable Due Diligence (A/B)"
        />
      </div>

      {/* Action Plan Timeline */}
      <Card animate={false}>
        <CardHeader>Action Plan Timeline</CardHeader>
        <CardBody>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
            
            <div className="space-y-4">
              {buildSteps().map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative flex items-start gap-4"
                >
                  {/* Step indicator */}
                  <div className={`
                    relative z-10 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0
                    ${step.pathLabel === 'A' ? 'bg-primary/20 border-2 border-primary' :
                      step.pathLabel === 'B' ? 'bg-success/20 border-2 border-success' :
                      'bg-surfaceLight border border-border'}
                  `}>
                    <StepIcon type={step.type} />
                  </div>
                  
                  {/* Step content */}
                  <div className="flex-1 pt-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-white">{step.label}</h4>
                      {step.pathLabel && (
                        <Badge variant={step.pathLabel === 'A' ? 'info' : 'success'}>
                          Path {step.pathLabel}
                        </Badge>
                      )}
                      {promotedPath && step.type === 'asset' && !step.pathLabel && (
                        <Badge variant="success">
                          Default: {promotedPath === 'A' ? 'Risk Assessment' : 'Compliance Checklist'}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {step.autoMode === 'auto' ? 'Auto-Pilot eligible' : 'Manual review required'}
                    </p>
                  </div>

                  {/* Auto/Manual indicator */}
                  <div className={`
                    px-2 py-1 rounded text-xs font-medium
                    ${step.autoMode === 'auto' ? 'bg-primary/10 text-primary' : 'bg-warning/10 text-warning'}
                  `}>
                    {step.autoMode === 'auto' ? 'Auto' : 'Manual'}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Confidence Threshold */}
      <Card animate={false}>
        <CardHeader>Variable Autonomy</CardHeader>
        <CardBody>
          <Slider
            value={confidenceThreshold}
            onChange={setConfidenceThreshold}
            min={50}
            max={100}
            label="Confidence Threshold"
            valueSuffix="%"
            helperText={`Leads ≥ ${confidenceThreshold}% confidence will run on Auto-Pilot. VIPs always go to Control Tower.`}
          />
          
          <div className="mt-4 flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success" />
              <span className="text-gray-400">Auto-Pilot: {executionCounts.auto}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-warning" />
              <span className="text-gray-400">Control Tower: {executionCounts.manual}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Leads Table */}
      <Card animate={false}>
        <CardHeader actions={
          <Button 
            onClick={() => setShowLaunchModal(true)} 
            disabled={personaLeads.length === 0}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Launch Campaign
          </Button>
        }>
          Leads Execution Queue
        </CardHeader>
        <div className="max-h-[400px] overflow-y-auto">
          <LeadTable 
            leads={personaLeads.slice(0, 50)}
            onRowClick={handleRowClick}
            highlightedIds={highlightedLeads}
            highlightColor={highlightColor}
            showPath={abConfig.enabled}
          />
        </div>
      </Card>

      {/* A/B Test Config Modal */}
      <Modal 
        isOpen={showABModal} 
        onClose={() => setShowABModal(false)}
        title="Configure A/B Test (Due Diligence)"
        size="md"
      >
        <div className="space-y-6">
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Test Variable</label>
            <Select
              options={[{ value: 'asset_type', label: 'Asset Type' }]}
              value="asset_type"
              onChange={() => {}}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-surfaceLight rounded-lg border border-primary/30">
              <Badge variant="info" className="mb-2">Path A</Badge>
              <h4 className="font-medium text-white">Risk Assessment Report</h4>
              <p className="text-xs text-gray-400 mt-1">Detailed analysis with personalized findings</p>
            </div>
            <div className="p-4 bg-surfaceLight rounded-lg border border-success/30">
              <Badge variant="success" className="mb-2">Path B</Badge>
              <h4 className="font-medium text-white">Compliance Checklist</h4>
              <p className="text-xs text-gray-400 mt-1">Actionable checklist format</p>
            </div>
          </div>
          
          <Slider
            value={abConfig.split}
            onChange={(split) => setABConfig({ ...abConfig, split })}
            min={10}
            max={90}
            step={10}
            label="Traffic Split"
            valueSuffix="% Path A"
          />

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowABModal(false)}>Cancel</Button>
            <Button onClick={() => {
              setABConfig({ ...abConfig, enabled: true });
              setShowABModal(false);
              addToast({ type: 'info', message: 'A/B test enabled - leads will be split across paths' });
            }}>
              Enable A/B Test
            </Button>
          </div>
        </div>
      </Modal>

      {/* Launch Confirmation Modal */}
      <ConfirmModal
        isOpen={showLaunchModal}
        onClose={() => setShowLaunchModal(false)}
        onConfirm={handleLaunchCampaign}
        title="Launch Campaign"
        message={
          <div className="space-y-4">
            <p>You're about to launch the campaign for {personaLeads.length} leads:</p>
            <div className="p-4 bg-surfaceLight rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Auto-Pilot execution</span>
                <span className="text-success font-medium">{executionCounts.auto} leads</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Control Tower (VIP/Low confidence)</span>
                <span className="text-warning font-medium">{executionCounts.manual} leads</span>
              </div>
            </div>
          </div>
        }
        confirmLabel="Launch Campaign"
        loading={isLaunching}
      />

      {/* Control Tower Drawer */}
      <ControlTowerDrawer
        isOpen={showControlTower}
        onClose={() => {
          setShowControlTower(false);
          setSelectedVipLead(null);
        }}
        lead={selectedVipLead}
      />
    </div>
  );
}

// Step Icon Component
function StepIcon({ type }: { type: PlanStep['type'] }) {
  const icons: Record<PlanStep['type'], JSX.Element> = {
    linkedin_connect: (
      <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    ),
    email: (
      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    asset: (
      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    offer: (
      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    meeting: (
      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  };
  
  return icons[type];
}

// Control Tower Drawer
function ControlTowerDrawer({ isOpen, onClose, lead }: { isOpen: boolean; onClose: () => void; lead: Lead | null }) {
  const { personas, updateLead, addToast } = useCampaignState();
  const [rating, setRating] = useState(0);
  const [isApproving, setIsApproving] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  
  const persona = personas.find(p => p.id === lead?.personaId);
  const draft = lead && persona ? getDraftEmail(lead, persona, lead.path || 'A') : null;
  const [emailBody, setEmailBody] = useState(draft?.body || '');

  // Update email body when lead changes
  useMemo(() => {
    if (draft) {
      setEmailBody(draft.body);
    }
  }, [draft]);

  const handleApprove = async () => {
    if (!lead) return;
    setIsApproving(true);
    
    try {
      await approveAndSend(lead.id, emailBody, rating);
      updateLead(lead.id, { status: 'sent_manual' });
      addToast({ type: 'success', message: `Approved and sent email to ${lead.name}` });
      onClose();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to send email' });
    } finally {
      setIsApproving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!lead) return;
    setIsRegenerating(true);
    
    try {
      const { newDraft } = await regenerateDraft(lead.id, emailBody, rating);
      setEmailBody(newDraft);
      addToast({ type: 'info', message: 'Draft regenerated based on feedback' });
    } finally {
      setIsRegenerating(false);
    }
  };

  if (!lead) return null;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Control Tower Review" width="w-[500px]">
      <div className="space-y-6">
        {/* Lead Summary */}
        <div className="p-4 bg-surfaceLight rounded-lg">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2">
                {lead.name}
                {lead.isVip && <Badge variant="vip">VIP</Badge>}
              </h3>
              <p className="text-sm text-gray-400">{lead.title} at {lead.company}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Confidence</p>
              <p className="text-lg font-bold text-primary">{lead.confidenceScore}%</p>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-border flex items-center gap-4">
            <div>
              <p className="text-xs text-gray-500">Strategy</p>
              <p className="text-sm text-white">{persona?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Path</p>
              <p className="text-sm text-white">{lead.path || 'Not assigned'}</p>
            </div>
          </div>
        </div>

        {/* Email Draft */}
        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            Email Subject
          </label>
          <div className="px-3 py-2 bg-surfaceLight rounded-lg text-white text-sm">
            {draft?.subject}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            Email Body
          </label>
          <TextArea
            value={emailBody}
            onChange={setEmailBody}
            rows={12}
          />
        </div>

        {/* RLHF Rating */}
        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            Rate this draft
          </label>
          <div className="flex items-center gap-4">
            <StarRating value={rating} onChange={setRating} size="lg" />
            <span className="text-sm text-gray-500">
              {rating === 0 ? 'Not rated' :
               rating <= 2 ? 'Will improve future drafts' :
               rating >= 4 ? 'Great match!' : 'Average'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleRegenerate}
            loading={isRegenerating}
            className="flex-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Regenerate Draft
          </Button>
          <Button
            onClick={handleApprove}
            loading={isApproving}
            className="flex-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Approve & Send
          </Button>
        </div>
      </div>
    </Drawer>
  );
}

// Smart Asset Manager (Right Column)
function AssetManager() {
  const { selectedPersonaId, abConfig, addToast } = useCampaignState();
  const personaLeads = usePersonaLeads(selectedPersonaId);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateProgress, setGenerateProgress] = useState({ current: 0, total: 0 });
  const [generatedAssets, setGeneratedAssets] = useState<GeneratedAsset[]>([]);

  const handleGenerateAssets = async () => {
    if (!selectedPersonaId) return;
    
    setIsGenerating(true);
    setGenerateProgress({ current: 0, total: personaLeads.length });
    
    try {
      const { pathAAssets, pathBAssets } = await generateAssets(
        'campaign-001',
        selectedPersonaId,
        abConfig,
        (current, total) => setGenerateProgress({ current, total })
      );
      
      setGeneratedAssets([...pathAAssets.slice(0, 2), ...pathBAssets.slice(0, 2)]);
      addToast({ 
        type: 'success', 
        message: `Generated ${pathAAssets.length + pathBAssets.length} personalized assets` 
      });
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to generate assets' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Smart Asset Manager</h2>

      {/* Asset Templates */}
      <div className="space-y-3">
        {assetTemplates.slice(0, 2).map((template) => (
          <Card key={template.id} animate={false}>
            <CardBody className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-white">{template.name}</h4>
                <Badge variant={template.type === 'risk_assessment' ? 'info' : 'success'}>
                  {template.type === 'risk_assessment' ? 'Report' : 'Checklist'}
                </Badge>
              </div>
              <p className="text-xs text-gray-500">{template.previewTitle}</p>
              <p className="text-xs text-gray-400 line-clamp-3">
                {template.previewBody.substring(0, 150)}...
              </p>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Generate Assets */}
      <Card animate={false}>
        <CardBody className="space-y-4">
          <Button 
            onClick={handleGenerateAssets}
            loading={isGenerating}
            disabled={!selectedPersonaId || personaLeads.length === 0}
            className="w-full"
          >
            Generate Assets for {personaLeads.length} Leads
          </Button>
          
          {isGenerating && (
            <div className="space-y-2">
              <ProgressBar 
                progress={(generateProgress.current / generateProgress.total) * 100} 
                variant="primary"
              />
              <p className="text-xs text-gray-400 text-center">
                Generated {generateProgress.current}/{generateProgress.total} personalized assets
              </p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Generated Preview */}
      {generatedAssets.length > 0 && (
        <Card animate={false}>
          <CardHeader>Sample Generated Assets</CardHeader>
          <CardBody className="space-y-3">
            {generatedAssets.slice(0, 3).map((asset, index) => (
              <div 
                key={`${asset.leadId}-${index}`}
                className="p-3 bg-surfaceLight rounded-lg border border-border"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-white">{asset.leadName}</span>
                  <Badge variant={asset.path === 'A' ? 'info' : 'success'}>
                    Path {asset.path}
                  </Badge>
                </div>
                <p className="text-xs text-gray-400">{asset.company}</p>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{asset.title}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}

// Main Page
export default function GTMLabPage() {
  return (
    <ThreeColumnLayout
      left={<StrategyLibrary />}
      center={<ActionPlanBuilder />}
      right={<AssetManager />}
    />
  );
}
