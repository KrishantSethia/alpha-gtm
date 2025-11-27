## 1. High-level product spec (for the AI IDE)
GTM ALPHA is a multi-page B2B SaaS web app for SaaS founders and GTM leaders that demonstrates a “glass-box” AI growth engine with variable autonomy (Auto-Pilot vs Control Tower) across the full flow: ingestion → segmentation → strategy → A/B planning → execution → forensics. The entire app should be implemented in React + TypeScript, ideally using Next.js App Router, with a modern component library (e.g., Tailwind + Headless UI / Radix + Framer Motion for animations) and fully functional client-side state; no real backend is required.

The AI IDE must generate all pages, navigation, components, mock data, and “mock APIs” from this PRD alone, so avoid TODOs and assume everything is static or simulated with local async functions returning pre-defined JSON. All dynamic behaviors (loaders, progress transitions, status changes, sorting, filters) should work using in-memory data, with small randomized variations where noted to keep the demo feeling “live” without exposing that it’s a mock.[5][6][7]

Key UX principles:

Everything is clickable (no dead UI); every button does something visible.
Every AI action is explainable via tooltips or side panels (“Why this persona?”, “Why Path B won?”).
Glass-box visuals: progress bars, badges, stepper, status chips, skeleton loaders, and micro-animations for state changes.
*** ## 2. Application structure, routing, and global shell
The app should use a top-level shell layout with persistent navigation and integration ribbon, and nested routed pages for each module, so the demo feels like a real production GTM platform.[8][9]

Global top bar (fixed):

Left: logo icon + “GTM ALPHA” + small tag “ALPHA” in a pill.
Center: module tabs as router links: Mission Control, GTM Lab, Forensic Agent.
Right: bell icon (notifications), question-mark icon (Help → opens modal with short “How GTM ALPHA works” explainer), circular avatar with dropdown (Profile, Settings, Sign out – non-functional except closing).
Integration Ribbon (fixed under top bar, full-width):

Horizontal list of 4 connectors: LinkedIn, X/Twitter, Salesforce, News Feeds.
Each connector has icon, label, and status pill: Not Connected (gray), Connecting… (spinner), Live Sync (green), Error (red).
Clicking toggles through states: Not Connected → Connecting (1.5s) → Live Sync. Optional error state via a “Simulate Error” hidden toggle in code.
Main content area:

Uses a 3-column responsive grid: Left (filters / lists), Center (primary workspace), Right (context / inspector).
All three modules reuse this structure with different components, to reduce complexity for the IDE.
Global state & routing assumptions:

Use a global CampaignContext (React context) storing currentCampaignId, personas, leads, strategies, abConfig, executionResults.
Routes:
/mission-control (default)
/gtm-lab
/forensic-agent
optional /lead/:id modal route.
Module tabs preserve current campaign selection and persona selection across routes.
Visual style baseline (for generation):

Dark-ish SaaS dashboard: #050816 background, cards on slightly lighter surfaces (#0B1020), accent color in cyan/blue gradient.
Font: Inter or system UI.
Rounded corners (12px), soft shadows, thin subtle borders (rgba(255,255,255,0.06)).
Framer Motion-style animations: fade-in + slight upward translate on cards, row highlight animation on status changes, loading skeletons.
*** ## 3. Detailed flows, steps, and dummy data
The flows below assume rich, realistic dummy data baked into the frontend: multiple campaigns, personas, leads, strategies, A/B configs, and analytics. Lead enrichment and action execution should look like how real GTM/lead tools behave (LinkedIn/company lookups, asset personalization, reply metrics), using static data behind async calls.[6][3][4]

### 3.1 Core entities (TypeScript interfaces with seeded data)
Define and seed the following interfaces in a single mockData.ts file:

Campaign { id; name; description; product; objective; totalLeads; createdAt; }

Example campaigns:
“Enterprise Compliance” (primary).
“Usage-Based Billing Upgrade”.
Lead { id; name; title; company; domain; linkedInUrl; source; signals: string[]; personaId?: string; path?: "A"|"B"; confidenceScore: number; isVip: boolean; status: "new"|"enriched"|"in_engine"|"queued"|"sending"|"sent"|"manual_review"|"sent_manual"; lastActionAt?: string; estimatedARR?: number; notes?: string; }

Seed ~200 leads across 3–4 personas, with realistic B2B SaaS titles (CFO, VP Finance, Head of Compliance), and signals like “Mentioned auditors”, “Budget cuts”, “SOC2 renewal”.
Persona { id; name; description; leadCount; confidence: number; signals: string[]; exampleLeadIds: string[]; }

Example: “Audit Risk CFO”, “Growth CFO”, “Security-First CIO”.
Strategy { id; name; description; tags: string[]; recommendedPersonaIds: string[]; defaultPlanSteps: PlanStep[] }

PlanStep { id; order; type: "linkedin_connect"|"email"|"offer"|"asset"|"meeting"; label; autoMode: "auto"|"manual"; }.
ABTestConfig { variable: "asset_type"; pathA: { label; assetTemplateId }; pathB: { label; assetTemplateId }; split: number; }.

AssetTemplate { id; name; type: "risk_assessment"|"checklist"; previewTitle; previewBody; }.

Action { id; leadId; campaignId; type; channel; description; payloadPreview; status; createdAt; executedAt?; path?: "A"|"B"; }.

ExecutionResult { campaignId; personaId; pathAReplyRate; pathBReplyRate; pathAMeetingRate; pathBMeetingRate; totalLeads; totalActions; rootCauses: string[]; winPatterns: string[]; }.

Randomize a few numeric fields within ranges on each “run” to prevent the demo feeling static.

### 3.2 Mission Control – Journey 1 (ingestion + segmentation)
Left column:

CampaignSelector dropdown listing seeded campaigns; selecting “Enterprise Compliance” loads pre-baked persona and lead aggregates.
Card: “Lead Summary” with counts: New, Enriched, In Engine, Completed (computed from Lead.status).
Center:

Pre-scan state: hero card “Digital Imprint Scanner” with CTA button “Scan Digital Imprints”.
On click: show modal with animated scanner progress (0–100%), phrases like “Scanning LinkedIn content…”, “Reading finance news…”.
After 1.5–2 seconds, modal closes and center becomes a grid of Persona cards from Persona[] for that campaign.
Persona card contents (per card):

Title, description, leadCount, confidence as radial or horizontal bar, chips for top 3 signals.
Hover animation: card lifts slightly, glow border.
Click: select persona, highlight card, and open right sidebar details.
Right sidebar (Live Context):

Multiline textarea pre-filled with a realistic sample context for Enterprise Compliance.
As user types, show extracted keywords as chips (e.g., “audits”, “regulators”, “SOC2”) computed from a static mapping.
When context changes, persona cards briefly animate reordering by match score (just sort by a synthetic “matchScore” value).
Lead enrichment entry-point:

From persona detail (sidebar), show a list of 5–10 sample leads with “Enrich” buttons.
Clicking “Enrich” opens a modal showing a fake LinkedIn card (profile photo placeholder, current role, follower count) and company snapshot (size, industry, tech stack), all pulled from Lead + extended enrichment dummy object.
These enrichment patterns mirror modern enrichment tools pulling from LinkedIn and company sites.[7][3][4]
### 3.3 GTM Lab – Journey 2 & 3 (strategy, A/B, execution, variable autonomy)
Top context banner:

Shows current campaign, selected persona, and number of leads (e.g., “Campaign: Enterprise Compliance · Persona: Audit Risk CFO · 200 leads”).
Left: Strategy Library:

List of 3–4 strategies seeded in Strategy[] with tags like “High risk aversion”, “Cost-sensitive”.
Clicking a strategy:
Updates selected styling.
Populates center ActionPlanTimeline from defaultPlanSteps.
Center: Action Plan Builder:

Render steps horizontally or as vertical timeline: LinkedIn Connect → Email + Asset → Follow-up Call.
Toggle “Enable Due Diligence (A/B test)” above steps.
When toggled ON:
Show ABTestConfig modal with pre-filled variable “asset_type”, Path A and B labels and templates.
On Save, split Email step into 2 branches (2A, 2B) with connecting arrows and Path labels.
Right: Smart Asset Manager:

List of AssetTemplate cards with static preview text using placeholders [Company], [Industry], [Audit Date].
Button “Generate Assets for 200 Leads”:
On click, show progress bar and update textual indicator “Generated 200/200 personalized assets”.
Below, show sample expanded preview for 2–3 leads (replace placeholders with specific lead data).
Execution & variable autonomy (below timeline):

ConfidenceThresholdSlider (0–100, default 90) with helper text: “Leads ≥ threshold will run on Auto-Pilot. VIPs always go to Control Tower.”
LeadsExecutionTable listing leads for current persona: columns: Name, Company, Persona, Path (A/B), Confidence, VIP badge, Status.
Button “Launch Campaign” (primary CTA):
Opens confirmation modal summarizing counts (e.g., “180 Auto-Pilot · 20 VIP Control Tower”).
On confirm:
Simulate async executeCampaign call (1.5–3 seconds).
Animate status updates row-by-row: “queued” → “sending” → “sent” with green highlight; VIPs go to “manual_review” with amber highlight.
Trigger toast notifications (“180 leads executed via Auto-Pilot”, etc.).
Control Tower (manual review for VIP):

Clicking a VIP row opens slide-out ControlTowerDrawer:
Show lead summary, applied strategy, path, and AI confidence.
Show drafted email body and subject using persona + enrichment info.
Allow inline editing of text in a textarea.
RLHF 5-star rating component with tooltip text when rated low or high.
Buttons:
“Approve & Send” → update row status to sent_manual, animate amber → normal; log Action in Action[].
“Regenerate Draft” → swap draft body with alternate sample from a static list, show small spinner and “Draft regenerated based on feedback”.
### 3.4 Forensic Agent – Journey 4 (analytics & optimization)
Top filters: dropdowns for Campaign, Persona, Date Range (static).

Row 1: KPI cards:

4 cards: Path A Reply Rate, Path B Reply Rate, Meetings Booked, Auto vs Manual split; values from ExecutionResult.
Each card animates number counting up on load.
Row 2: Bar chart:

Simple Path A vs Path B bar chart using mock numeric values; can use a simple SVG or chart library.
Hover shows tooltip “Reply rate X% for Path A/B”.
Row 3: Verdict & RCA:

Left card “Due Diligence Verdict”:
Text describing that Path B outperformed Path A by factor (from mock data).
Button “Promote Path B as Default for Audit Risk CFO”, which when clicked:
Sets a promoted flag in global state.
Shows success toast.
Updates a badge in GTM Lab timeline (“Default asset: Compliance Checklist”).
Right card “Root Cause Analysis”:
Bullet-style explanation texts pulled from ExecutionResult.rootCauses like spam triggers or mismatch with budget signals, inspired by how GTM teams analyze underperformance.[2][10][11]
Row 4: Win-Pattern Decoder:

Cards listing winPatterns such as “Leads mentioning ‘auditor visit’ + checklist tone had 40% reply rate.”
Button “Create Suggested Workflow from Win Pattern” opens modal summarizing a new strategy (“Audit Rescue Play”) and adds it to Strategy[] (left panel in GTM Lab) with a “New” tag.
*** ## 4. Visual design, animations, and component behaviors
To make the front-end feel premium and non-obviously fake, the IDE should use consistent motion, micro-interactions, and polished components, similar to modern GTM intelligence platforms and RevOps dashboards.[12][13][1]

Animations & states:

Initial page load: fade-in + slight translate for major sections.
CTA buttons: subtle scale-up on hover, ripple or glow on click.
Status changes (e.g., lead sending → sent): temporary row highlight (green for Auto-Pilot, amber for Manual) with smooth fade.
Modals and drawers: slide + fade transitions; background dim overlay.
Skeleton loaders: for persona cards, tables, charts before mock API resolves.
Reusable components (code should define them in /components):

Badge (for status, VIP, Auto-Pilot).
Card (shadowed, clickable, with header/body/footer).
Stepper or side step-list for engine step indication (even if steps are on different sub-sections).
Table with zebra rows, hover highlight, and sticky header.
Toast system with a hook (useToast) and queue.
ProgressBar and RadialProgress.
PillToggle for channel / filter selections.
Theming:

Provide a central theme.ts with color tokens: primary, primarySoft, success, warning, danger, background, surface, border, etc.
Ensure dark mode is default; optional light mode toggle can simply invert primary background/surface tokens.
Copy tone & microcopy:

Use realistic B2B SaaS language, similar to GTM and RevOps tools (e.g., “Pipeline health”, “Due diligence”, “Win patterns”), as seen in GTM performance dashboards and lead-gen tools.[14][9][5]
Include helpful explanations under complex controls: e.g., under confidence slider, a one-line explanation of what Auto-Pilot will do.
*** ## 5. Mock APIs, state management, and generation hints
To enable a one-shot generation where everything “just works,” explicitly specify how data and “APIs” behave without any external dependencies; this matches how real GTM stacks enrich leads, run sequences, and show dashboards, but entirely in-browser.[3][4][9][6]

Mock API functions (in /lib/mockApi.ts): each returns Promise with setTimeout.

scanDigitalImprints(campaignId, contextText, connectedSources) → Promise<Persona[]>
Returns pre-seeded Persona[], possibly re-ordered or with slightly varied confidence.
generateAssets(campaignId, personaId, abConfig) → Promise<{ pathAAssets: any[]; pathBAssets: any[]; }>
Returns structures referencing AssetTemplate and Lead IDs, used for previews.
executeCampaign(campaignId, personaId, leads, threshold, abConfig) → Promise<{ updatedLeads: Lead[]; actions: Action[] }>
Uses logic: leads with confidenceScore >= threshold && !isVip become auto-executed; VIP leads set to manual_review.
getAnalytics(campaignId, personaId) → Promise<ExecutionResult>
Returns a single ExecutionResult with realistic metrics.
State management:

Use React context + hooks; no Redux needed.
Provide useCampaignState() hook with actions like setCurrentCampaign, setSelectedPersona, updateLead, applyABPromotion.
Realism tricks:

Add random ±2–5% noise to reply rates and meeting rates when getAnalytics is called, so repeated viewing feels dynamic.
When running enrichment or scanning, vary progress messages by picking from a list of strings.
Pre-fill timestamps on Action entities relative to Date.now() - randomOffset to make the timeline look organically populated.
If the IDE follows this PRD, it should be able to scaffold a fully navigable, animated, data-rich GTM ALPHA demo that looks and behaves like a real GTM intelligence product, even though all AI, enrichment, and delivery is simulated on the frontend.