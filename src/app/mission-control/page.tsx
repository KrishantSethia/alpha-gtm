'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThreeColumnLayout } from '@/components/layout';
import { 
  Card, CardHeader, CardBody, CardSkeleton,
  Button, Badge, 
  Select, TextArea,
  ProgressBar, RadialProgress,
  Modal, Drawer
} from '@/components/ui';
import { 
  useCampaignState, 
  useCurrentCampaign, 
  useSelectedPersona,
  useLeadCounts 
} from '@/lib/CampaignContext';
import { scanDigitalImprints, enrichLead } from '@/lib/mockApi';
import { sampleContextText, getLeadEnrichment } from '@/lib/mockData';
import { Persona, Lead } from '@/lib/types';

// Campaign Selector & Lead Summary
function LeftColumn() {
  const { 
    campaigns, 
    currentCampaignId, 
    setCurrentCampaign,
    resetCampaign 
  } = useCampaignState();
  const leadCounts = useLeadCounts();

  const handleCampaignChange = (id: string) => {
    setCurrentCampaign(id);
    resetCampaign();
  };

  return (
    <div className="space-y-4">
      {/* Campaign Selector */}
      <Card animate={false}>
        <CardHeader>Campaign</CardHeader>
        <CardBody>
          <Select
            options={campaigns.map(c => ({ value: c.id, label: c.name }))}
            value={currentCampaignId || ''}
            onChange={handleCampaignChange}
          />
        </CardBody>
      </Card>

      {/* Lead Summary */}
      <Card animate={false}>
        <CardHeader>Lead Summary</CardHeader>
        <CardBody className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">New</span>
            <span className="text-sm font-semibold text-white">{leadCounts.new}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Enriched</span>
            <span className="text-sm font-semibold text-primary">{leadCounts.enriched}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">In Engine</span>
            <span className="text-sm font-semibold text-warning">{leadCounts.inEngine}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Completed</span>
            <span className="text-sm font-semibold text-success">{leadCounts.completed}</span>
          </div>
          <div className="pt-3 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Total</span>
              <span className="text-sm font-bold text-white">{leadCounts.total}</span>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

// Scanner & Persona Cards
function CenterColumn() {
  const { 
    hasScanned, 
    setHasScanned, 
    personas, 
    setPersonas,
    selectedPersonaId,
    setSelectedPersona,
    connectors,
    addToast
  } = useCampaignState();
  const campaign = useCurrentCampaign();
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanMessage, setScanMessage] = useState('');
  const [showScanModal, setShowScanModal] = useState(false);

  const connectedSources = connectors.filter(c => c.status === 'live_sync').map(c => c.name);

  const handleScan = useCallback(async () => {
    setShowScanModal(true);
    setIsScanning(true);
    setScanProgress(0);
    
    try {
      const results = await scanDigitalImprints(
        campaign?.id || '',
        sampleContextText,
        connectedSources,
        (progress, message) => {
          setScanProgress(progress);
          setScanMessage(message);
        }
      );
      
      setPersonas(results);
      setHasScanned(true);
      addToast({ 
        type: 'success', 
        message: `Successfully identified ${results.length} personas across ${campaign?.totalLeads || 0} leads` 
      });
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to scan digital imprints' });
    } finally {
      setIsScanning(false);
      setShowScanModal(false);
    }
  }, [campaign, connectedSources, setPersonas, setHasScanned, addToast]);

  if (!hasScanned) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="max-w-lg w-full text-center p-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
            <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Digital Imprint Scanner</h2>
          <p className="text-gray-400 mb-6">
            Analyze signals across your connected data sources to identify and segment 
            high-intent prospects into actionable personas.
          </p>
          <Button onClick={handleScan} size="lg">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Scan Digital Imprints
          </Button>
          {connectedSources.length === 0 && (
            <p className="text-xs text-warning mt-4">
              Connect data sources above for richer persona identification
            </p>
          )}
        </Card>

        {/* Scan Progress Modal */}
        <Modal isOpen={showScanModal} onClose={() => {}} title="Scanning Digital Imprints" showCloseButton={false}>
          <div className="space-y-6 py-4">
            <div className="flex justify-center">
              <div className="relative w-32 h-32">
                <RadialProgress progress={scanProgress} size={128} strokeWidth={6} />
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-primary/30"
                  animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400 h-6">{scanMessage}</p>
            </div>
            <ProgressBar progress={scanProgress} variant="primary" />
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Identified Personas</h2>
        <Button variant="ghost" size="sm" onClick={() => setHasScanned(false)}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Re-scan
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {personas.map((persona, index) => (
          <PersonaCard
            key={persona.id}
            persona={persona}
            isSelected={selectedPersonaId === persona.id}
            onSelect={() => setSelectedPersona(persona.id === selectedPersonaId ? null : persona.id)}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}

// Persona Card Component
function PersonaCard({ 
  persona, 
  isSelected, 
  onSelect,
  index
}: { 
  persona: Persona; 
  isSelected: boolean; 
  onSelect: () => void;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card
        onClick={onSelect}
        selected={isSelected}
        className="h-full"
      >
        <CardBody className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-white">{persona.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{persona.leadCount} leads</p>
            </div>
            <RadialProgress 
              progress={persona.confidence} 
              size={48} 
              strokeWidth={4}
              variant={persona.confidence >= 90 ? 'success' : 'primary'}
            />
          </div>
          
          <p className="text-sm text-gray-400 line-clamp-2">{persona.description}</p>
          
          <div className="flex flex-wrap gap-1.5">
            {persona.signals.slice(0, 3).map((signal) => (
              <span 
                key={signal}
                className="px-2 py-0.5 text-xs bg-surfaceLight text-gray-300 rounded-full"
              >
                {signal}
              </span>
            ))}
            {persona.signals.length > 3 && (
              <span className="px-2 py-0.5 text-xs text-gray-500">
                +{persona.signals.length - 3} more
              </span>
            )}
          </div>

          {persona.matchScore && (
            <div className="flex items-center gap-2 pt-2 border-t border-border">
              <span className="text-xs text-gray-500">Match Score</span>
              <div className="flex-1 h-1.5 bg-surfaceLight rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent-blue rounded-full"
                  style={{ width: `${persona.matchScore}%` }}
                />
              </div>
              <span className="text-xs font-medium text-primary">{Math.round(persona.matchScore)}%</span>
            </div>
          )}
        </CardBody>
      </Card>
    </motion.div>
  );
}

// Live Context & Lead Details
function RightColumn() {
  const { leads, selectedPersonaId, addToast } = useCampaignState();
  const selectedPersona = useSelectedPersona();
  const [contextText, setContextText] = useState(sampleContextText);
  const [enrichingLeadId, setEnrichingLeadId] = useState<string | null>(null);
  const [showEnrichModal, setShowEnrichModal] = useState(false);
  const [enrichedLead, setEnrichedLead] = useState<Lead | null>(null);

  // Extract keywords from context
  const keywords = useMemo(() => {
    const keywordMap: Record<string, string[]> = {
      audit: ['audits', 'auditor', 'audit'],
      compliance: ['SOC2', 'compliance', 'regulatory'],
      risk: ['risk', 'assessment'],
      budget: ['budget', 'cost'],
      growth: ['growth', 'scaling'],
    };

    const found: string[] = [];
    const lower = contextText.toLowerCase();
    
    Object.entries(keywordMap).forEach(([, words]) => {
      words.forEach(word => {
        if (lower.includes(word.toLowerCase()) && !found.includes(word)) {
          found.push(word);
        }
      });
    });
    
    return found.slice(0, 8);
  }, [contextText]);

  const personaLeads = useMemo(() => {
    if (!selectedPersonaId) return [];
    return leads.filter(l => l.personaId === selectedPersonaId).slice(0, 8);
  }, [leads, selectedPersonaId]);

  const handleEnrich = async (lead: Lead) => {
    setEnrichingLeadId(lead.id);
    setShowEnrichModal(true);
    
    const enriched = await enrichLead(lead.id);
    if (enriched) {
      setEnrichedLead(enriched);
      addToast({ type: 'success', message: `Enriched ${lead.name}'s profile` });
    }
    setEnrichingLeadId(null);
  };

  if (!selectedPersona) {
    return (
      <div className="space-y-4">
        <Card animate={false}>
          <CardHeader>Live Context</CardHeader>
          <CardBody>
            <TextArea
              value={contextText}
              onChange={setContextText}
              rows={8}
              placeholder="Enter campaign context to refine persona matching..."
            />
            {keywords.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Extracted Keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {keywords.map((keyword) => (
                    <span 
                      key={keyword}
                      className="px-2 py-0.5 text-xs bg-primary/20 text-primary rounded-full"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        <Card animate={false} className="text-center py-8">
          <p className="text-gray-400">Select a persona to view lead details</p>
        </Card>
      </div>
    );
  }

  const enrichment = enrichedLead ? getLeadEnrichment(enrichedLead) : null;

  return (
    <div className="space-y-4">
      {/* Persona Detail */}
      <Card animate={false}>
        <CardHeader actions={
          <Badge variant="success">{selectedPersona.confidence}% Confidence</Badge>
        }>
          {selectedPersona.name}
        </CardHeader>
        <CardBody className="space-y-3">
          <p className="text-sm text-gray-400">{selectedPersona.description}</p>
          <div>
            <p className="text-xs text-gray-500 mb-2">Key Signals</p>
            <div className="flex flex-wrap gap-1.5">
              {selectedPersona.signals.map((signal) => (
                <span 
                  key={signal}
                  className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full border border-primary/20"
                >
                  {signal}
                </span>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Sample Leads */}
      <Card animate={false}>
        <CardHeader>Sample Leads</CardHeader>
        <CardBody className="space-y-2">
          {personaLeads.map((lead) => (
            <div 
              key={lead.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-surfaceLight transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-white truncate">{lead.name}</p>
                  {lead.isVip && (
                    <span className="px-1.5 py-0.5 text-[10px] bg-purple-900/50 text-purple-400 rounded">VIP</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate">{lead.title} at {lead.company}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => handleEnrich(lead)}
                loading={enrichingLeadId === lead.id}
              >
                Enrich
              </Button>
            </div>
          ))}
        </CardBody>
      </Card>

      {/* Enrichment Modal */}
      <Modal 
        isOpen={showEnrichModal} 
        onClose={() => {
          setShowEnrichModal(false);
          setEnrichedLead(null);
        }} 
        title="Lead Enrichment"
        size="lg"
      >
        {enrichedLead && enrichment ? (
          <div className="space-y-6">
            {/* LinkedIn Card */}
            <div className="p-4 bg-surfaceLight rounded-lg border border-border">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center text-2xl font-bold text-white">
                  {enrichedLead.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{enrichedLead.name}</h3>
                  <p className="text-sm text-gray-400">{enrichment.linkedIn.headline}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm text-gray-400">
                <span>{enrichment.linkedIn.followers.toLocaleString()} followers</span>
                <span>{enrichment.linkedIn.connections} connections</span>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs text-gray-500 mb-2">Recent Activity</p>
                <p className="text-sm text-gray-300 italic">"{enrichment.linkedIn.recentPosts[0]}"</p>
              </div>
            </div>

            {/* Company Snapshot */}
            <div className="p-4 bg-surfaceLight rounded-lg border border-border">
              <h4 className="font-semibold text-white mb-3">{enrichedLead.company}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Industry</p>
                  <p className="text-sm text-white">{enrichment.company.industry}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Company Size</p>
                  <p className="text-sm text-white">{enrichment.company.size}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Est. Revenue</p>
                  <p className="text-sm text-white">{enrichment.company.revenue}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Tech Stack</p>
                  <p className="text-sm text-white">{enrichment.company.techStack.slice(0, 3).join(', ')}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs text-gray-500 mb-2">Recent News</p>
                <p className="text-sm text-gray-300">{enrichment.company.recentNews[0]}</p>
              </div>
            </div>

            {/* Signals */}
            <div>
              <p className="text-xs text-gray-500 mb-2">Detected Signals</p>
              <div className="flex flex-wrap gap-2">
                {enrichedLead.signals.map((signal) => (
                  <span 
                    key={signal}
                    className="px-3 py-1 text-sm bg-success/10 text-success rounded-full border border-success/20"
                  >
                    {signal}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
              <p className="text-gray-400">Enriching lead data...</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// Main Page
export default function MissionControlPage() {
  return (
    <ThreeColumnLayout
      left={<LeftColumn />}
      center={<CenterColumn />}
      right={<RightColumn />}
    />
  );
}
