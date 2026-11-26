export type ContextAttachmentKind = 'git' | 'file' | 'folder' | 'image';

export interface ContextAttachment {
  id: string;
  label: string;
  kind: ContextAttachmentKind;
  tokensEstimate: number;
}

export interface  AttachmentPreset {
  id: string;
  menuLabel: string;
  attachmentLabel: string;
  kind: ContextAttachmentKind;
  tokensEstimate: number;
}

export type ThinkingLevel = 'High' | 'Medium' | 'Low' | 'Off';

export interface ThinkingOption {
  level: ThinkingLevel;
  description: string;
}

export type ExecutionMode = 'chat' | 'agent';

export type SkillTriggerMode = 'auto' | 'manual';

export interface ModelOption {
  id: string;
  name: string;
  contextWindowK: number;
  meta: string;
}

export interface SkillItem {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: ExecutionMode;
  model: string;
  thinkingLevel: ThinkingLevel;
  thinkingSummary?: string;
  invokedSkills?: string[];
  attachments?: ContextAttachment[];
  stepsCompleted?: number;
}

export const INITIAL_ATTACHMENTS: ContextAttachment[] = [
  {
    id: 'ctx-benefits-api',
    label: 'hrness/benefits-api',
    kind: 'git',
    tokensEstimate: 18400,
  },
  {
    id: 'ctx-comp-bands',
    label: 'q4_comp_bands.csv',
    kind: 'file',
    tokensEstimate: 14200,
  },
];

export const ATTACHMENT_PRESETS: AttachmentPreset[] = [
  {
    id: 'preset-file',
    menuLabel: 'Files',
    attachmentLabel: 'employee_handbook.pdf',
    kind: 'file',
    tokensEstimate: 16500,
  },
  {
    id: 'preset-folder',
    menuLabel: 'Folders',
    attachmentLabel: 'policies/2026-benefits/',
    kind: 'folder',
    tokensEstimate: 22000,
  },
  {
    id: 'preset-image',
    menuLabel: 'Images',
    attachmentLabel: 'org_chart_export.png',
    kind: 'image',
    tokensEstimate: 4800,
  },
  {
    id: 'preset-git',
    menuLabel: 'Git repository',
    attachmentLabel: 'hrness/payroll-core',
    kind: 'git',
    tokensEstimate: 24500,
  },
];

export const THINKING_OPTIONS: ThinkingOption[] = [
  { level: 'High', description: 'deep reasoning' },
  { level: 'Medium', description: 'balanced' },
  { level: 'Low', description: 'light pass' },
  { level: 'Off', description: 'direct output' },
];

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'claude-3-7-sonnet',
    name: 'Claude 3.7 Sonnet',
    contextWindowK: 200,
    meta: '200k ctx · reasoning',
  },
  {
    id: 'claude-3-5-haiku',
    name: 'Claude 3.5 Haiku',
    contextWindowK: 200,
    meta: '200k ctx · fast',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    contextWindowK: 128,
    meta: '128k ctx · multimodal',
  },
  {
    id: 'o3-mini',
    name: 'o3-mini',
    contextWindowK: 200,
    meta: '200k ctx · high think',
  },
];

export const INITIAL_SKILLS: SkillItem[] = [
  {
    id: 'skill-comp-calibration',
    name: 'Comp Band Calibration',
    description: 'Analyze salary percentiles and equity midpoints against comp CSVs.',
    category: 'Compensation',
    enabled: true,
  },
  {
    id: 'skill-benefits-api',
    name: 'Benefits Eligibility Audit',
    description: 'Validate plan rules, waiting periods, and enrollment endpoints.',
    category: 'Benefits',
    enabled: true,
  },
  {
    id: 'skill-policy-compliance',
    name: 'Policy & Compliance Check',
    description: 'Cross-reference handbook clauses against state labor mandates.',
    category: 'Compliance',
    enabled: true,
  },
  {
    id: 'skill-org-span',
    name: 'Org Chart & Headcount',
    description: 'Inspect reporting spans, open requisitions, and department ratios.',
    category: 'Org Design',
    enabled: true,
  },
  {
    id: 'skill-payroll-variance',
    name: 'Payroll Variance Diff',
    description: 'Detect cycle-over-cycle deduction and tax withholding drift.',
    category: 'Payroll',
    enabled: false,
  },
  {
    id: 'skill-offer-drafter',
    name: 'Offer Package Drafter',
    description: 'Generate band-aligned offer letters and total rewards breakdowns.',
    category: 'Recruiting',
    enabled: false,
  },
];
