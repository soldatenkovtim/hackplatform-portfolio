import { COLLABORATION_STEP_CONFIG } from './step-config'
import type { CollaborationDescriptor, CollaborationFieldMeta, CollaborationFieldId, CollaborationOptionsKey } from './types'

export type CollabDescriptorOption = {
  value: CollaborationDescriptor
  label: string
  mobileTitle?: string
  mobileSubtitle?: string
}

export const COLLABORATION_DESCRIPTOR_OPTIONS: CollabDescriptorOption[] = [
  { value: 'algo_quant', label: 'Algo / Quant Trader' },
  { value: 'manual_trader', label: 'Manual Trader' },
  {
    value: 'startup',
    label: 'Startup / Product Team / Accelerator',
    mobileTitle: 'Startup',
    mobileSubtitle: 'Product Team / Accelerator',
  },
  {
    value: 'expert_po',
    label: 'Expert / Product Owner / CPO / PM',
    mobileTitle: 'Expert',
    mobileSubtitle: 'Product Owner / CPO / PM',
  },
  {
    value: 'partner',
    label: 'Partner (Company / Organization)',
    mobileTitle: 'Partner',
    mobileSubtitle: 'Company / Organization',
  },
  { value: 'scout', label: 'Scout' },
]

export const COLLABORATION_SELECT_OPTIONS: Record<
  CollaborationOptionsKey,
  Array<{ value: string; label: string }>
> = {
  holdingPeriod: [
    { value: 'intraday', label: 'Intraday' },
    { value: 'mid', label: 'Medium-term' },
    { value: 'long', label: 'Long-term' },
  ],
  automationMode: [
    { value: 'full_auto', label: 'Fully automated' },
    { value: 'partial_manual', label: 'Partially manual' },
  ],
  startupDemand: [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ],
  expertExperience: [
    { value: '0-1', label: '0-1' },
    { value: '1-3', label: '1-3' },
    { value: '3-5', label: '3-5' },
    { value: '5+', label: '5+' },
  ],
  expertFormats: [
    { value: 'product_lead', label: 'Leading a product direction' },
    { value: 'product_dev', label: 'Growing an existing product (PO / Lead)' },
    { value: 'team_building', label: 'Building and managing a team' },
    { value: 'mentoring', label: 'Mentoring teams / founders' },
    { value: 'accelerator_expert', label: 'Expert in an accelerator / startup selection' },
    { value: 'consulting', label: 'Consulting on strategy / market / product' },
    { value: 'gtm_marketing', label: 'Help with GTM / marketing' },
  ],
  partnerOrgType: [
    { value: 'market_expansion', label: 'Company focused on entering new markets' },
    { value: 'solution_provider', label: 'Solution provider expanding infrastructure' },
    { value: 'university', label: 'University or educational organization' },
    { value: 'institutional_investor', label: 'Institutional investor' },
    { value: 'venture_fund', label: 'Venture fund' },
  ],
  partnerHasFintech: [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ],
}

export const COLLABORATION_FIELD_META: Record<CollaborationFieldId, CollaborationFieldMeta> = {
  tradingExperience: {
    label: 'What is your trading experience?',
    hint: 'Describe your experience in years or achievements',
    required: true,
    type: 'text',
  },
  algoExperience: {
    label: 'Do you have experience in algo trading / strategy development / client asset management?',
    hint: 'You may list relevant cases',
    multiline: true,
    required: true,
    type: 'text',
  },
  fileName: { label: 'File', type: 'text' },
  link: { label: 'Link', type: 'text' },
  markets: { label: 'Which markets / instruments do you work with?', required: true, type: 'text' },
  strategy: {
    label: 'Briefly describe your strategy',
    hint: 'Long Only, Absolute Return, Directional, Market Neutral, Momentum, Mean Reversion, Hybrid, Stat Arbitrage, other.',
    required: true,
    type: 'text',
  },
  automationMode: {
    label: 'Is your strategy fully automated or do you allow manual intervention?',
    required: true,
    type: 'select',
    optionsKey: 'automationMode',
  },
  holdingPeriod: {
    label: 'What is your typical holding period?',
    required: true,
    type: 'select',
    optionsKey: 'holdingPeriod',
  },
  edge: {
    label: 'What do you see as your strategy\'s edge / which market inefficiencies do you exploit?',
    required: true,
    type: 'text',
  },
  riskLevel: { label: 'What risk level do you usually accept per trade / per account?', required: true, type: 'text' },
  maxDrawdown: {
    label: 'What is the maximum drawdown you have experienced on a strategy / account, and how long did it last?',
    required: true,
    type: 'text',
  },
  riskManagement: {
    label: 'Briefly describe your core risk management principles',
    required: true,
    type: 'text',
  },
  researchProcess: {
    label: 'Briefly describe your research process',
    hint: 'What historical data do you use, and how do you backtest ideas?',
    required: true,
    type: 'text',
  },
  apiExperience: {
    label: 'Do you have experience with broker APIs / Python / Jupyter, etc.?',
    hint: 'What information systems do you use beyond your broker terminal?',
    required: true,
    type: 'text',
  },
  competitionsExperience: {
    label: 'Do you have experience in competitions, trading communities, client asset management, etc.?',
    hint: 'You may list relevant cases',
    multiline: true,
    required: true,
    type: 'text',
  },
  dataSources: {
    label: 'What market data and additional information sources do you use?',
    hint: 'News, filings, technical analysis, quote streams, etc.',
    required: true,
    type: 'text',
  },
  infoSystems: {
    label: 'What additional information systems do you use beyond your broker terminal?',
    required: true,
    type: 'text',
  },
  projectName: { label: 'Project name', required: true, type: 'text' },
  idea: { label: 'Briefly describe the idea (1–2 sentences)', required: true, type: 'text' },
  problemSolution: {
    label: 'Problem and solution',
    hint: 'What problem are you solving and for whom (who is the target customer)?',
    multiline: true,
    required: true,
    type: 'text',
  },
  projectStage: {
    label: 'What stage is the project at now?',
    hint: 'Idea / MVP / first users / stable revenue',
    required: true,
    type: 'text',
  },
  hasDemand: {
    label: 'Do you have proof of interest/demand (pilots, first customers, MRR in 1–2 figures)?',
    required: true,
    type: 'select',
    optionsKey: 'startupDemand',
  },
  teamSize: { label: 'How many people are on the team and what are the key roles/experience?', required: true, type: 'text' },
  synergy: {
    label: 'Where do you see synergy with Acme Capital or its infrastructure?',
    multiline: true,
    required: true,
    type: 'text',
  },
  about: { label: 'Briefly about yourself', required: true, type: 'text' },
  expertiseAreas: { label: 'In which areas do you have expertise?', required: true, type: 'text' },
  experienceYears: {
    label: 'How many years of experience do you have in these areas?',
    required: true,
    type: 'select',
    optionsKey: 'expertExperience',
  },
  directions: { label: 'Which directions are you ready to develop within the HackPlatform ecosystem?', required: true, type: 'text' },
  formats: {
    label: 'In what format would you like to get involved?',
    required: true,
    type: 'multi-select',
    optionsKey: 'expertFormats',
  },
  competencies: {
    label: 'What competencies can you bring to developing the direction?',
    required: true,
    type: 'text',
  },
  resources: {
    label: 'Do you have useful contacts / resources / tools?',
    multiline: true,
    required: false,
    type: 'text',
  },
  profileLink: { label: 'LinkedIn / portfolio / profile link', required: true, type: 'text' },
  attachmentLink: { label: 'Attachment link', type: 'text' },
  orgName: { label: 'Organization name', required: true, type: 'text' },
  orgType: {
    label: 'What best describes your organization?',
    required: true,
    type: 'select',
    optionsKey: 'partnerOrgType',
  },
  hasFintechProducts: {
    label: 'Do you have your own fintech products / services?',
    required: true,
    type: 'select',
    optionsKey: 'partnerHasFintech',
  },
  fintechProjects: {
    label: 'Do you have projects in fintech / trading / investing / financial automation?',
    multiline: true,
    required: false,
    type: 'text',
  },
  cases: { label: 'Name 1–2 cases or directions you are especially proud of', required: true, type: 'text' },
  partnershipFormat: {
    label: 'Describe your desired collaboration format and expected outcome with HackPlatform Collab',
    multiline: true,
    required: true,
    type: 'text',
  },
  teamContact: {
    label: 'Do you have a dedicated team or contact for this project?',
    hint: 'If yes, specify the role and contact person',
    multiline: true,
    required: false,
    type: 'text',
  },
  workFormat: {
    label: 'What is your current work format?',
    hint: 'Telegram channel author / community owner / recruiter / event organizer / other',
    multiline: true,
    required: true,
    type: 'text',
  },
  collaborations: {
    label: 'Which companies or initiatives have you already worked with in fintech, trading, IT, or education?',
    multiline: true,
    required: true,
    type: 'text',
  },
  successCases: {
    label: 'Have you found a strong specialist, startup, or team that turned into a successful project or deal?',
    multiline: true,
    required: false,
    type: 'text',
  },
  audience: {
    label: 'Do you have your own audience or network in fintech/trading/IT?',
    multiline: true,
    required: true,
    type: 'text',
  },
  interestFormat: {
    label: 'In what format would you like to engage with HackPlatform Collab?',
    multiline: true,
    required: true,
    type: 'text',
  },
}

export const COLLABORATION_STARTUP_PRESENTATION_SLIDES: string[] = [
  'Slide 1. Title\nProject name.\nBrief idea description (1–2 sentences).',
  'Slide 2. Problem and solution\nWhat problem are you solving and for whom (target customer)?\nHow does your product solve it?\nKey product features (including technical ones).\nDo you have proof of user interest or demand?',
  'Slide 3. Business model and competition\nHow do you earn today or plan to monetize?\nKey unit economics or financial model figures (if available).\nWho are the main competitors in your niche and how is your solution different?',
  'Slide 4. Team and progress\nWhat stage is the project at? (idea / MVP / first users / stable revenue).\nKey milestones: MVP, users, pilots, revenue, etc.\nFounders and key team members — roles and expertise.',
  'Slide 5. Synergy with Acme Capital\nWhere do you see synergy with Acme Capital or its infrastructure?\nWhat growth opportunities do you see in a potential collaboration?',
  'Slide 6. Request\nWhat exactly do you propose we do together?\nWhat resources or collaboration formats do you need from Acme Capital?\nWhat goals and outcomes do you expect in 3, 6, and 12 months?',
]

export const COLLABORATION_STEPS_BY_DESCRIPTOR: Record<CollaborationDescriptor, number> = {
  algo_quant: COLLABORATION_STEP_CONFIG.algo_quant.length,
  manual_trader: COLLABORATION_STEP_CONFIG.manual_trader.length,
  startup: COLLABORATION_STEP_CONFIG.startup.length,
  expert_po: COLLABORATION_STEP_CONFIG.expert_po.length,
  partner: COLLABORATION_STEP_CONFIG.partner.length,
  scout: COLLABORATION_STEP_CONFIG.scout.length,
}

export const ALL_COLLABORATION_FIELD_IDS = Object.keys(COLLABORATION_FIELD_META) as CollaborationFieldId[]
