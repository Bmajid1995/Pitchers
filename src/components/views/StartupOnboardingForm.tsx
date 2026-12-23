import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  Rocket,
  Check,
  Upload,
  X,
  Plus,
  Trash2,
  Globe,
  Bold,
  Italic,
  List,
  Heading2,
  FileText,
  FileSpreadsheet,
  Save,
  RotateCcw,
  Link2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Linkedin,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import { Project, User } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';

const DRAFT_KEY = 'pitchers_startup_form_draft_v1';

interface TeamMemberEntry {
  id: string;
  memberType: 'Co-founder' | 'Key Team Member';
  linkedUserId: string;
  name: string;
  role: string;
  avatar: string;
  linkedin: string;
  bio: string;
}

interface FundingRoundEntry {
  id: string;
  roundName: string;
  amount: string;
  date: string;
  leadInvestor: string;
}

interface UploadedFileMeta {
  name: string;
  size: number;
  type: string;
}

interface StartupFormState {
  // 1. Company Overview
  companyName: string;
  logoPreview: string;
  logoFileName: string;
  coverPreview: string;
  coverFileName: string;
  tagline: string;
  shortDescription: string;
  detailedDescription: string;
  missionStatement: string;
  visionStatement: string;
  foundedYear: string;
  companyStage: string;
  websiteUrl: string;

  // 2. Company Information
  industry: string;
  subIndustry: string;
  companyType: string;
  legalBusinessName: string;
  legalStructure: string;
  registrationNumber: string;
  registrationCountry: string;
  hqStreet: string;
  hqCity: string;
  hqState: string;
  hqCountry: string;
  hqPostalCode: string;
  operatingCountries: string[];
  companySize: string;
  companyEmail: string;
  contactNumber: string;
  linkedinUrl: string;
  twitterUrl: string;
  githubUrl: string;
  instagramUrl: string;
  youtubeUrl: string;

  // 3. Business Model
  businessModels: string[];
  revenueModels: string[];
  productName: string;
  productDescription: string;
  problemSolved: string;
  proposedSolution: string;
  uniqueValueProposition: string;
  targetAudience: string[];
  targetMarket: string[];
  productStage: string;
  productLaunchDate: string;
  productDemoUrl: string;
  competitors: string[];
  competitiveAdvantage: string;
  technologies: string[];
  hasIP: 'yes' | 'no';
  ipDetails: string;
  currentCustomers: string;
  monthlyActiveUsers: string;
  currentRevenue: string;

  // 4. Team
  primaryFounderUserId: string;
  founderName: string;
  founderRole: string;
  founderAvatar: string;
  founderLinkedin: string;
  founderBio: string;
  founderPrevExperience: string;
  totalFounders: string;
  totalEmployees: string;
  teamComposition: string;
  teamExpertise: string[];
  isHiring: 'yes' | 'no';
  lookingForCofounders: 'yes' | 'no';
  lookingForAdvisors: 'yes' | 'no';
  teamMembers: TeamMemberEntry[];

  // 5. Investment
  fundingStatus: string;
  currentFundingStage: string;
  totalFundingRaised: string;
  currency: string;
  lastFundingDate: string;
  previousInvestors: string;
  fundingRounds: FundingRoundEntry[];
  currentlyRaising: 'yes' | 'no';
  targetFundraisingAmount: string;
  companyValuation: string;
  equityOffered: string;
  preferredInvestorTypes: string[];
  investmentPurposes: string[];
  useOfFunds: string;
  investorContactPreference: string;
  fundraisingDeadline: string;
  pitchDeckFile: UploadedFileMeta | null;
  financialProjectionsFile: UploadedFileMeta | null;
  isAuthorized: boolean;
}

const STEPS = [
  { id: 0, key: 'overview', label: 'Overview', title: 'Company Overview', subtitle: 'Core identity, brand assets, and story', icon: Rocket },
  { id: 1, key: 'info', label: 'Company Info', title: 'Company Information', subtitle: 'Classification, legal details, and contact', icon: Building2 },
  { id: 2, key: 'business', label: 'Business Model', title: 'Business Model & Product', subtitle: 'Product value, market, and traction', icon: Briefcase },
  { id: 3, key: 'team', label: 'Team', title: 'Founders & Team', subtitle: 'Leadership, team makeup, and hiring', icon: Users },
  { id: 4, key: 'investment', label: 'Investment', title: 'Funding & Investment', subtitle: 'Capital history, active raise, and deck', icon: TrendingUp },
] as const;

const COMPANY_STAGES = [
  'Idea Stage',
  'Pre-Seed',
  'Seed',
  'Early Stage',
  'Growth Stage',
  'Series A',
  'Series B',
  'Series C+',
  'Profitable / Mature',
  'Acquired',
];

const INDUSTRY_GROUPS: Array<{ group: string; options: string[] }> = [
  { group: 'Software & AI', options: ['SaaS / Enterprise Software', 'Artificial Intelligence & ML', 'Developer Tools', 'Cybersecurity', 'Data & Analytics'] },
  { group: 'Finance & Commerce', options: ['FinTech', 'InsurTech', 'E-Commerce & Retail', 'Marketplaces', 'Web3 & Blockchain'] },
  { group: 'Health & Science', options: ['HealthTech', 'Biotech & Life Sciences', 'Mental Health & Wellness', 'MedTech'] },
  { group: 'Climate & Mobility', options: ['CleanTech & Energy', 'Mobility & Logistics', 'AgriTech', 'PropTech & Construction'] },
  { group: 'Media, Ed & Consumer', options: ['EdTech', 'Creator Economy', 'Gaming & Interactive', 'Travel & Hospitality', 'FoodTech', 'Consumer Social'] },
  { group: 'Other', options: ['Hardware & IoT', 'Robotics & Automation', 'LegalTech', 'HRTech & Future of Work', 'Other'] },
];

const COMPANY_TYPES = [
  'Startup',
  'Private Company',
  'Public Company',
  'Nonprofit',
  'Partnership',
  'Sole Proprietorship',
  'Cooperative',
  'Government',
];

const LEGAL_STRUCTURES = [
  'C-Corp',
  'S-Corp',
  'LLC',
  'Private Limited (Pvt Ltd)',
  'Limited Liability Partnership (LLP)',
  'Partnership',
  'Sole Proprietorship',
  'Public Benefit Corp (PBC)',
  'Foundation / Nonprofit',
  'Not Yet Incorporated',
];

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Pakistan', 'India', 'United Arab Emirates',
  'Saudi Arabia', 'Germany', 'France', 'Netherlands', 'Singapore', 'Australia',
  'Sweden', 'Switzerland', 'Spain', 'Italy', 'Brazil', 'Mexico', 'Japan',
  'South Korea', 'Nigeria', 'Kenya', 'Egypt', 'Turkey', 'Indonesia', 'Malaysia',
];

const COMPANY_SIZES = ['1–10 employees', '11–50 employees', '51–200 employees', '201–500 employees', '501–1,000 employees', '1,001–5,000 employees', '5,000+ employees'];

const BUSINESS_MODEL_OPTIONS = ['B2B', 'B2C', 'B2B2C', 'SaaS', 'Marketplace', 'Platform', 'D2C', 'Enterprise', 'Hardware', 'Open Source'];
const REVENUE_MODEL_OPTIONS = ['Subscription', 'Freemium', 'Transaction Fee', 'Commission', 'Advertising', 'Licensing', 'Enterprise Contracts', 'Usage-Based', 'Hardware Sales', 'Consulting'];
const TARGET_AUDIENCE_OPTIONS = ['Startups', 'SMBs', 'Enterprises', 'Consumers', 'Developers', 'Creators', 'Designers', 'Students', 'Educators', 'Healthcare Providers', 'Financial Institutions', 'Governments'];
const TARGET_MARKET_OPTIONS = ['Local', 'Regional', 'National', 'Global', 'North America', 'Europe', 'South Asia', 'APAC', 'MENA', 'LATAM', 'Africa'];
const PRODUCT_STAGES = ['Concept', 'Research & Discovery', 'Wireframe / Prototype', 'MVP', 'Private Beta', 'Public Beta', 'Launched', 'Scaling'];
const REVENUE_RANGES = ['Pre-revenue', '$1 – $10k MRR', '$10k – $50k MRR', '$50k – $100k MRR', '$100k – $500k ARR', '$500k – $1M ARR', '$1M – $5M ARR', '$5M+ ARR'];

const FOUNDER_ROLES = [
  'Founder & CEO',
  'Co-Founder & CEO',
  'Co-Founder & CTO',
  'Co-Founder & CPO',
  'Co-Founder & COO',
  'Co-Founder & CMO',
  'Founding Partner',
  'Managing Director',
  'Technical Lead',
  'Other',
];

const TEAM_COMPOSITIONS = ['Technical-led', 'Balanced (Tech + Business)', 'Product & Design-led', 'Business & Sales-led', 'Research-led', 'Operations-led'];
const TEAM_EXPERTISE_OPTIONS = ['Software Engineering', 'AI / Machine Learning', 'Product Design', 'Product Management', 'Growth & Marketing', 'Enterprise Sales', 'Finance & Ops', 'Data Science', 'Cybersecurity', 'Hardware', 'Domain Experts'];

const FUNDING_STATUS_OPTIONS = ['Bootstrapped', 'Seeking First Round', 'Pre-Seed Funded', 'Seed Funded', 'Venture Funded', 'Profitable / Self-Sustained', 'Public'];
const FUNDING_STAGE_OPTIONS = ['Not Currently Raising', 'Pre-Seed', 'Seed', 'Bridge / Seed+', 'Series A', 'Series B', 'Series C+', 'Debt / Revenue Financing'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AED', 'PKR', 'INR'];
const INVESTOR_TYPES = ['Angel Investors', 'Venture Capital', 'Micro-VC', 'Syndicate', 'Accelerator / Incubator', 'Strategic / Corporate', 'Family Office', 'Grant / Non-dilutive'];
const INVESTMENT_PURPOSES = ['Product Development', 'Hiring & Team', 'Marketing & Growth', 'Customer Acquisition', 'Operations', 'International Expansion', 'R&D', 'Working Capital'];
const CONTACT_PREFS = ['Pitchers DM', 'Company Email', 'Warm Intro Only', 'Booking Link / Calendar'];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 45 }, (_, i) => String(CURRENT_YEAR - i));

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function createInitialState(currentUser: User): StartupFormState {
  return {
    companyName: '',
    logoPreview: '',
    logoFileName: '',
    coverPreview: '',
    coverFileName: '',
    tagline: '',
    shortDescription: '',
    detailedDescription: '',
    missionStatement: '',
    visionStatement: '',
    foundedYear: String(CURRENT_YEAR),
    companyStage: 'Seed',
    websiteUrl: '',

    industry: '',
    subIndustry: '',
    companyType: 'Startup',
    legalBusinessName: '',
    legalStructure: '',
    registrationNumber: '',
    registrationCountry: 'United States',
    hqStreet: '',
    hqCity: '',
    hqState: '',
    hqCountry: 'United States',
    hqPostalCode: '',
    operatingCountries: [],
    companySize: '1–10 employees',
    companyEmail: currentUser.email && currentUser.email !== '—' ? currentUser.email : '',
    contactNumber: '',
    linkedinUrl: '',
    twitterUrl: '',
    githubUrl: '',
    instagramUrl: '',
    youtubeUrl: '',

    businessModels: [],
    revenueModels: [],
    productName: '',
    productDescription: '',
    problemSolved: '',
    proposedSolution: '',
    uniqueValueProposition: '',
    targetAudience: [],
    targetMarket: [],
    productStage: 'MVP',
    productLaunchDate: '',
    productDemoUrl: '',
    competitors: [],
    competitiveAdvantage: '',
    technologies: [],
    hasIP: 'no',
    ipDetails: '',
    currentCustomers: '',
    monthlyActiveUsers: '',
    currentRevenue: '',

    primaryFounderUserId: currentUser.id,
    founderName: currentUser.name,
    founderRole: 'Founder & CEO',
    founderAvatar: currentUser.avatar,
    founderLinkedin: '',
    founderBio: currentUser.bio || '',
    founderPrevExperience: '',
    totalFounders: '1',
    totalEmployees: '1',
    teamComposition: 'Balanced (Tech + Business)',
    teamExpertise: [],
    isHiring: 'no',
    lookingForCofounders: 'no',
    lookingForAdvisors: 'no',
    teamMembers: [],

    fundingStatus: 'Bootstrapped',
    currentFundingStage: 'Pre-Seed',
    totalFundingRaised: '',
    currency: 'USD',
    lastFundingDate: '',
    previousInvestors: '',
    fundingRounds: [],
    currentlyRaising: 'yes',
    targetFundraisingAmount: '',
    companyValuation: '',
    equityOffered: '',
    preferredInvestorTypes: [],
    investmentPurposes: [],
    useOfFunds: '',
    investorContactPreference: 'Pitchers DM',
    fundraisingDeadline: '',
    pitchDeckFile: null,
    financialProjectionsFile: null,
    isAuthorized: false,
  };
}

// Reusable styling classes
const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/60 focus:border-[#FFC928] transition-all';
const labelCls = 'block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1.5';
const helperCls = 'text-[11px] text-neutral-500 dark:text-neutral-400 mt-1';
const errorCls = 'text-[11px] font-medium text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1';
const cardCls =
  'bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5';

interface TagInputProps {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  suggestions?: string[];
}

const TagInput: React.FC<TagInputProps> = ({ values, onChange, placeholder, suggestions }) => {
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (values.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...values, clean]);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag(draft);
            }
          }}
          placeholder={placeholder}
          className={inputCls}
        />
        <button
          type="button"
          onClick={() => addTag(draft)}
          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 transition-colors shrink-0 cursor-pointer flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FFF6D6] dark:bg-amber-950/40 text-[#8A5B00] dark:text-amber-200 border border-[#F4DC8C] dark:border-amber-800/50"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== item))}
                className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Quick add:</span>
          {suggestions
            .filter((s) => !values.includes(s))
            .slice(0, 6)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addTag(s)}
                className="text-[11px] px-2 py-0.5 rounded-md border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-[#FFC928] hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                + {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

interface MultiChipSelectProps {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  hasError?: boolean;
}

const MultiChipSelect: React.FC<MultiChipSelectProps> = ({ options, selected, onChange, hasError }) => {
  const toggle = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((x) => x !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div
      className={`flex flex-wrap gap-2 p-2.5 rounded-xl border ${
        hasError
          ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10'
          : 'border-slate-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-[#0D1117]/60'
      }`}
    >
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
              active
                ? 'bg-[#FFC928] text-neutral-950 border-[#E5B01B] shadow-2xs'
                : 'bg-white dark:bg-[#161B22] text-neutral-700 dark:text-neutral-300 border-slate-200 dark:border-neutral-700 hover:border-[#FFC928]/70'
            }`}
          >
            {active && <Check className="w-3 h-3 stroke-[3]" />}
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
};

interface YesNoToggleProps {
  value: 'yes' | 'no';
  onChange: (val: 'yes' | 'no') => void;
}

const YesNoToggle: React.FC<YesNoToggleProps> = ({ value, onChange }) => (
  <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-slate-200/80 dark:border-neutral-700/70">
    {(['yes', 'no'] as const).map((opt) => (
      <button
        key={opt}
        type="button"
        onClick={() => onChange(opt)}
        className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
          value === opt
            ? 'bg-[#FFC928] text-neutral-950 shadow-2xs'
            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
        }`}
      >
        {opt}
      </button>
    ))}
  </div>
);

interface StartupOnboardingFormProps {
  currentUser: User;
  onBack: () => void;
  onComplete: (project: Project) => void;
  onToast?: (msg: string) => void;
}

export const StartupOnboardingForm: React.FC<StartupOnboardingFormProps> = ({
  currentUser,
  onBack,
  onComplete,
  onToast,
}) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<StartupFormState>(() => createInitialState(currentUser));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const [isDraggingCover, setIsDraggingCover] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const deckInputRef = useRef<HTMLInputElement>(null);
  const financialsInputRef = useRef<HTMLInputElement>(null);
  const richTextRef = useRef<HTMLTextAreaElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const platformUsers = useMemo(() => {
    const map = new Map<string, User>();
    map.set(currentUser.id, currentUser);
    Object.values(MOCK_USERS).forEach((u) => map.set(u.id, u));
    return Array.from(map.values());
  }, [currentUser]);

  // Restore draft on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StartupFormState>;
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          setForm((prev) => ({ ...prev, ...parsed }));
          setRestoredDraft(true);
        }
      }
    } catch {
      // Ignore corrupt draft
    }
  }, []);

  const update = <K extends keyof StartupFormState>(key: K, value: StartupFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveDraft = () => {
    try {
      const copy: Partial<StartupFormState> = { ...form };
      // Skip storing large base64 strings if they bloat storage
      if (copy.logoPreview && copy.logoPreview.length > 250000) copy.logoPreview = '';
      if (copy.coverPreview && copy.coverPreview.length > 250000) copy.coverPreview = '';
      localStorage.setItem(DRAFT_KEY, JSON.stringify(copy));
      onToast?.('Draft saved! You can safely return anytime.');
    } catch {
      onToast?.('Draft could not be saved (storage full).');
    }
  };

  const handleResetDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore
    }
    setForm(createInitialState(currentUser));
    setErrors({});
    setStep(0);
    setRestoredDraft(false);
    onToast?.('Startup form reset to blank.');
  };

  const readImageFile = (file: File, target: 'logo' | 'cover') => {
    if (!file.type.startsWith('image/')) {
      onToast?.('Please upload a valid PNG, JPG, or SVG image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onToast?.('Image must be smaller than 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (target === 'logo') {
        setForm((prev) => ({ ...prev, logoPreview: result, logoFileName: file.name }));
        setErrors((prev) => {
          const next = { ...prev };
          delete next.logoPreview;
          return next;
        });
      } else {
        setForm((prev) => ({ ...prev, coverPreview: result, coverFileName: file.name }));
      }
    };
    reader.readAsDataURL(file);
  };

  const insertRichFormat = (prefix: string, suffix = '', placeholder = 'text') => {
    const el = richTextRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const value = form.detailedDescription;
    const selected = value.slice(start, end) || placeholder;
    const next = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    update('detailedDescription', next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  // Per-step validation
  const validateStep = (stepIndex: number): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (stepIndex === 0) {
      if (!form.companyName.trim()) errs.companyName = 'Company name is required';
      if (!form.logoPreview) errs.logoPreview = 'Please upload a company logo';
      if (!form.shortDescription.trim()) errs.shortDescription = 'Short description is required';
      if (!form.detailedDescription.trim() || form.detailedDescription.trim().length < 30) {
        errs.detailedDescription = 'Please add a company description (at least 30 characters)';
      }
      if (!form.companyStage) errs.companyStage = 'Select a company stage';
    } else if (stepIndex === 1) {
      if (!form.industry) errs.industry = 'Select a primary industry';
      if (!form.companyType) errs.companyType = 'Select a company type';
      if (form.companyEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.companyEmail.trim())) {
        errs.companyEmail = 'Enter a valid email address';
      }
    } else if (stepIndex === 2) {
      if (form.businessModels.length === 0) errs.businessModels = 'Select at least one business model';
      if (form.revenueModels.length === 0) errs.revenueModels = 'Select at least one revenue model';
      if (!form.productName.trim()) errs.productName = 'Product or service name is required';
      if (!form.productDescription.trim()) errs.productDescription = 'Product description is required';
      if (!form.problemSolved.trim()) errs.problemSolved = 'Describe the problem you are solving';
      if (!form.proposedSolution.trim()) errs.proposedSolution = 'Describe your solution';
      if (form.targetAudience.length === 0) errs.targetAudience = 'Select at least one target audience';
      if (!form.productStage) errs.productStage = 'Select a product development stage';
    } else if (stepIndex === 3) {
      if (!form.founderName.trim()) errs.founderName = 'Founder name is required';
      if (!form.founderRole) errs.founderRole = 'Select a founder role';
    } else if (stepIndex === 4) {
      if (!form.fundingStatus) errs.fundingStatus = 'Select a funding status';
      if (!form.currentFundingStage) errs.currentFundingStage = 'Select a funding stage';
      if (!form.isAuthorized) errs.isAuthorized = 'Please confirm authorization to create this startup page';
    }
    return errs;
  };

  const completedSteps = useMemo(() => {
    const done = new Set<number>();
    STEPS.forEach((s) => {
      if (Object.keys(validateStep(s.id)).length === 0) {
        done.add(s.id);
      }
    });
    return done;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  const handleNext = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      const firstErr = Object.values(stepErrors)[0];
      onToast?.(firstErr);
      return;
    }
    setErrors({});
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      scrollToTop();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
      scrollToTop();
    }
  };

  const handlePrimaryFounderChange = (userId: string) => {
    const found = platformUsers.find((u) => u.id === userId);
    if (!found) {
      update('primaryFounderUserId', '');
      return;
    }
    setForm((prev) => ({
      ...prev,
      primaryFounderUserId: found.id,
      founderName: found.name,
      founderAvatar: found.avatar,
      founderBio: prev.founderBio || found.bio || '',
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.founderName;
      return next;
    });
  };

  const addTeamMember = () => {
    const entry: TeamMemberEntry = {
      id: `tm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      memberType: 'Co-founder',
      linkedUserId: '',
      name: '',
      role: '',
      avatar: '',
      linkedin: '',
      bio: '',
    };
    update('teamMembers', [...form.teamMembers, entry]);
  };

  const updateTeamMember = (id: string, patch: Partial<TeamMemberEntry>) => {
    update(
      'teamMembers',
      form.teamMembers.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const linkMemberUser = (memberId: string, userId: string) => {
    if (!userId) {
      updateTeamMember(memberId, { linkedUserId: '', avatar: '' });
      return;
    }
    const found = platformUsers.find((u) => u.id === userId);
    if (!found) return;
    updateTeamMember(memberId, {
      linkedUserId: found.id,
      name: found.name,
      role: found.role || '',
      avatar: found.avatar,
      bio: found.bio || '',
    });
  };

  const removeTeamMember = (id: string) => {
    update('teamMembers', form.teamMembers.filter((m) => m.id !== id));
  };

  const addFundingRound = () => {
    const entry: FundingRoundEntry = {
      id: `fr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      roundName: 'Seed',
      amount: '',
      date: '',
      leadInvestor: '',
    };
    update('fundingRounds', [...form.fundingRounds, entry]);
  };

  const updateFundingRound = (id: string, patch: Partial<FundingRoundEntry>) => {
    update(
      'fundingRounds',
      form.fundingRounds.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const removeFundingRound = (id: string) => {
    update('fundingRounds', form.fundingRounds.filter((r) => r.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (let i = 0; i < STEPS.length; i++) {
      const errs = validateStep(i);
      if (Object.keys(errs).length > 0) {
        setStep(i);
        setErrors(errs);
        onToast?.(`Step ${i + 1} (${STEPS[i].label}): ${Object.values(errs)[0]}`);
        scrollToTop();
        return;
      }
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const slug = form.companyName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `startup-${Date.now()}`;

      const websiteNormalized = form.websiteUrl.trim()
        ? form.websiteUrl.trim().startsWith('http')
          ? form.websiteUrl.trim()
          : `https://${form.websiteUrl.trim()}`
        : undefined;

      const project: Project = {
        id: `proj_${Date.now()}`,
        title: form.companyName.trim(),
        tagline: form.tagline.trim() || form.shortDescription.trim().slice(0, 120),
        description: form.detailedDescription.trim() || form.shortDescription.trim(),
        category: form.industry || 'Startup',
        creator: currentUser,
        starsCount: 1,
        stage: form.companyStage || form.currentFundingStage || 'Seed',
        tags: [
          'Startup',
          form.industry || 'Technology',
          ...form.businessModels.slice(0, 2),
          form.companyStage,
        ].filter(Boolean),
        link: websiteNormalized,
        ventureType: 'startup',
        logo: form.logoPreview || undefined,
        coverImage: form.coverPreview || undefined,
        companyEmail: form.companyEmail.trim() || currentUser.email,
        slug,
        orgSize: form.companySize || undefined,
        orgType: form.companyType || undefined,
        industry: form.industry || undefined,
        employeesCount: form.totalEmployees || form.companySize || undefined,
        services: form.productName ? [form.productName.trim()] : undefined,
        startupProfile: { ...form },
      };

      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }

      setIsSubmitting(false);
      onComplete(project);
      onToast?.(`"${project.title}" startup page has been created!`);
    }, 450);
  };

  const progressPercent = ((step + 1) / STEPS.length) * 100;
  const activeStepMeta = STEPS[step];
  const ActiveIcon = activeStepMeta.icon;

  // IDs already picked in primary founder + team members (to prevent duplicate linking)
  const usedUserIds = useMemo(() => {
    const set = new Set<string>();
    if (form.primaryFounderUserId) set.add(form.primaryFounderUserId);
    form.teamMembers.forEach((m) => {
      if (m.linkedUserId) set.add(m.linkedUserId);
    });
    return set;
  }, [form.primaryFounderUserId, form.teamMembers]);

  return (
    <div ref={topRef} className="max-w-[900px] mx-auto pb-28 space-y-6 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to venture types</span>
        </button>

        <div className="flex items-center gap-2">
          {restoredDraft && (
            <button
              type="button"
              onClick={handleResetDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 border border-slate-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Draft</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 hover:border-[#FFC928] transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
            <span>Save Draft</span>
          </button>
        </div>
      </div>

      {/* Heading */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white tracking-tight">
            Create your startup page
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF6D6] dark:bg-amber-950/40 text-[#8A5B00] dark:text-amber-200 border border-[#F4DC8C] dark:border-amber-800/60">
            <Rocket className="w-3.5 h-3.5" />
            Startup
          </span>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Complete all 5 sections so investors, co-founders, and talent can evaluate your startup clearly. Fields marked <span className="text-rose-500 font-semibold">*</span> are required.
        </p>
      </div>

      {/* 5-Step Progress Navigation */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-neutral-900 dark:text-white tabular-nums">
            Step {step + 1} of {STEPS.length} — {activeStepMeta.title}
          </span>
          <span className="text-neutral-500 dark:text-neutral-400 font-medium tabular-nums">
            {completedSteps.size}/{STEPS.length} complete
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#FFC928] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Clickable Steps */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isCurrent = step === s.id;
            const isDone = completedSteps.has(s.id);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setStep(s.id);
                  scrollToTop();
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#FFF6D6] dark:bg-amber-950/35 border-[#E8B823] dark:border-amber-600/70 text-neutral-950 dark:text-white'
                    : isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-200 hover:border-emerald-400'
                    : 'bg-neutral-50/70 dark:bg-[#0D1117]/70 border-slate-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-[11px] font-bold ${
                    isCurrent
                      ? 'bg-[#FFC928] text-neutral-950'
                      : isDone
                      ? 'bg-emerald-500 text-white'
                      : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {isDone && !isCurrent ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Icon className="w-3.5 h-3.5" />}
                </div>
                <span className="text-xs font-semibold truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Step Section Title */}
        <div className="flex items-center gap-3 pt-1">
          <div className="w-10 h-10 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 border border-[#F4DC8C] dark:border-amber-800/50 flex items-center justify-center shrink-0">
            <ActiveIcon className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white leading-tight">{activeStepMeta.title}</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{activeStepMeta.subtitle}</p>
          </div>
        </div>

        {/* ================================================================
            STEP 1: COMPANY OVERVIEW
        ================================================================ */}
        {step === 0 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Brand & Identity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => update('companyName', e.target.value)}
                    placeholder="Enter your company name"
                    className={`${inputCls} ${errors.companyName ? 'border-rose-400' : ''}`}
                  />
                  {errors.companyName && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.companyName}</p>
                  )}
                </div>

                {/* Company Logo Upload */}
                <div>
                  <label className={labelCls}>
                    Company Logo <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readImageFile(f, 'logo');
                    }}
                  />
                  <div
                    onClick={() => logoInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingLogo(true);
                    }}
                    onDragLeave={() => setIsDraggingLogo(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingLogo(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) readImageFile(f, 'logo');
                    }}
                    className={`rounded-xl border-2 border-dashed p-4 flex items-center gap-3.5 cursor-pointer transition-all ${
                      errors.logoPreview
                        ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10'
                        : isDraggingLogo
                        ? 'border-[#FFC928] bg-[#FFF6D6]/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] bg-neutral-50/60 dark:bg-[#0D1117]/60'
                    }`}
                  >
                    {form.logoPreview ? (
                      <img
                        src={form.logoPreview}
                        alt="Company logo preview"
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-neutral-700 shrink-0 bg-white"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.logoFileName || 'Upload company logo'}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        PNG, JPG, SVG · Recommended: 512 × 512 px
                      </p>
                    </div>
                    {form.logoPreview && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setForm((p) => ({ ...p, logoPreview: '', logoFileName: '' }));
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-500 cursor-pointer"
                        aria-label="Remove logo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {errors.logoPreview && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.logoPreview}</p>
                  )}
                </div>

                {/* Cover Image Upload */}
                <div>
                  <label className={labelCls}>Company Cover Image</label>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readImageFile(f, 'cover');
                    }}
                  />
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(true);
                    }}
                    onDragLeave={() => setIsDraggingCover(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) readImageFile(f, 'cover');
                    }}
                    className={`rounded-xl border-2 border-dashed p-4 flex items-center gap-3.5 cursor-pointer transition-all ${
                      isDraggingCover
                        ? 'border-[#FFC928] bg-[#FFF6D6]/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] bg-neutral-50/60 dark:bg-[#0D1117]/60'
                    }`}
                  >
                    {form.coverPreview ? (
                      <img
                        src={form.coverPreview}
                        alt="Cover preview"
                        className="w-20 h-14 rounded-xl object-cover border border-slate-200 dark:border-neutral-700 shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-14 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.coverFileName || 'Upload banner cover'}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        Optional · Recommended: 1500 × 500 px
                      </p>
                    </div>
                    {form.coverPreview && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setForm((p) => ({ ...p, coverPreview: '', coverFileName: '' }));
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-500 cursor-pointer"
                        aria-label="Remove cover"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Tagline</label>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) => update('tagline', e.target.value)}
                    placeholder="Your company in one sentence"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Story, Mission & Vision
              </h3>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Short Description <span className="text-rose-500">*</span>
                  </label>
                  <span
                    className={`text-[11px] tabular-nums font-medium ${
                      form.shortDescription.length >= 150 && form.shortDescription.length <= 250
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-neutral-400'
                    }`}
                  >
                    {form.shortDescription.length}/250
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={320}
                  value={form.shortDescription}
                  onChange={(e) => update('shortDescription', e.target.value)}
                  placeholder="Briefly describe what your company does..."
                  className={`${inputCls} resize-none ${errors.shortDescription ? 'border-rose-400' : ''}`}
                />
                <p className={helperCls}>Recommended: 150–250 characters</p>
                {errors.shortDescription && (
                  <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.shortDescription}</p>
                )}
              </div>

              {/* Detailed Description with Rich Text Toolbar */}
              <div>
                <label className={labelCls}>
                  Company Description (Detailed) <span className="text-rose-500">*</span>
                </label>
                <div
                  className={`rounded-xl border overflow-hidden transition-all ${
                    errors.detailedDescription
                      ? 'border-rose-400'
                      : 'border-slate-200 dark:border-neutral-800 focus-within:ring-2 focus-within:ring-[#FFC928]/60 focus-within:border-[#FFC928]'
                  }`}
                >
                  <div className="flex items-center gap-1 px-2.5 py-2 bg-neutral-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => insertRichFormat('**', '**', 'bold text')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Bold"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertRichFormat('*', '*', 'italic text')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Italic"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertRichFormat('\n## ', '', 'Section heading')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Heading"
                    >
                      <Heading2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertRichFormat('\n- ', '', 'Bullet point')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">
                      {form.detailedDescription.length} chars
                    </span>
                  </div>
                  <textarea
                    ref={richTextRef}
                    rows={5}
                    value={form.detailedDescription}
                    onChange={(e) => update('detailedDescription', e.target.value)}
                    placeholder="Tell us about your startup, product thesis, traction, vision, and mission..."
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y"
                  />
                </div>
                {errors.detailedDescription && (
                  <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.detailedDescription}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Mission Statement</label>
                  <textarea
                    rows={2}
                    value={form.missionStatement}
                    onChange={(e) => update('missionStatement', e.target.value)}
                    placeholder="Why does your company exist?"
                    className={`${inputCls} resize-none`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Vision Statement</label>
                  <textarea
                    rows={2}
                    value={form.visionStatement}
                    onChange={(e) => update('visionStatement', e.target.value)}
                    placeholder="What future are you building?"
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Stage & Online Presence
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Founded Year</label>
                  <select
                    value={form.foundedYear}
                    onChange={(e) => update('foundedYear', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>
                    Company Stage <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.companyStage}
                    onChange={(e) => update('companyStage', e.target.value)}
                    className={`${inputCls} ${errors.companyStage ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select stage</option>
                    {COMPANY_STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  {errors.companyStage && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.companyStage}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Company Website</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={form.websiteUrl}
                      onChange={(e) => update('websiteUrl', e.target.value)}
                      placeholder="https://www.example.com"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 2: COMPANY INFORMATION
        ================================================================ */}
        {step === 1 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Industry & Classification
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>
                    Industry <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.industry}
                    onChange={(e) => update('industry', e.target.value)}
                    className={`${inputCls} ${errors.industry ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select primary industry</option>
                    {INDUSTRY_GROUPS.map((g) => (
                      <optgroup key={g.group} label={g.group}>
                        {g.options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {errors.industry && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.industry}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Sub-industry</label>
                  <input
                    type="text"
                    value={form.subIndustry}
                    onChange={(e) => update('subIndustry', e.target.value)}
                    placeholder="e.g. Payment Technology"
                    list="subindustry-suggestions"
                    className={inputCls}
                  />
                  <datalist id="subindustry-suggestions">
                    <option value="Payment Technology" />
                    <option value="Generative AI Agents" />
                    <option value="B2B Workflow Automation" />
                    <option value="Digital Banking" />
                    <option value="Remote Health Monitoring" />
                    <option value="Supply Chain Visibility" />
                    <option value="Design Systems & DevTools" />
                  </datalist>
                </div>

                <div>
                  <label className={labelCls}>
                    Company Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.companyType}
                    onChange={(e) => update('companyType', e.target.value)}
                    className={`${inputCls} ${errors.companyType ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select company type</option>
                    {COMPANY_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.companyType && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.companyType}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Company Size</label>
                  <select
                    value={form.companySize}
                    onChange={(e) => update('companySize', e.target.value)}
                    className={inputCls}
                  >
                    {COMPANY_SIZES.map((sz) => (
                      <option key={sz} value={sz}>{sz}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Legal & Registration
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Legal Business Name</label>
                  <input
                    type="text"
                    value={form.legalBusinessName}
                    onChange={(e) => update('legalBusinessName', e.target.value)}
                    placeholder="Registered company name"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Legal Structure</label>
                  <select
                    value={form.legalStructure}
                    onChange={(e) => update('legalStructure', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select legal structure</option>
                    {LEGAL_STRUCTURES.map((ls) => (
                      <option key={ls} value={ls}>{ls}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Registration Number</label>
                  <input
                    type="text"
                    value={form.registrationNumber}
                    onChange={(e) => update('registrationNumber', e.target.value)}
                    placeholder="e.g. EIN / CRN / SECP number"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Registration Country</label>
                  <select
                    value={form.registrationCountry}
                    onChange={(e) => update('registrationCountry', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928]" />
                Headquarters & Operating Markets
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Street Address</label>
                  <input
                    type="text"
                    value={form.hqStreet}
                    onChange={(e) => update('hqStreet', e.target.value)}
                    placeholder="Street address, suite or floor"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>City</label>
                  <input
                    type="text"
                    value={form.hqCity}
                    onChange={(e) => update('hqCity', e.target.value)}
                    placeholder="San Francisco"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>State / Province</label>
                  <input
                    type="text"
                    value={form.hqState}
                    onChange={(e) => update('hqState', e.target.value)}
                    placeholder="California"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Country</label>
                  <select
                    value={form.hqCountry}
                    onChange={(e) => update('hqCountry', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Postal Code</label>
                  <input
                    type="text"
                    value={form.hqPostalCode}
                    onChange={(e) => update('hqPostalCode', e.target.value)}
                    placeholder="94107"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Operating Countries</label>
                  <TagInput
                    values={form.operatingCountries}
                    onChange={(v) => update('operatingCountries', v)}
                    placeholder="Type a country and press Enter"
                    suggestions={['United States', 'United Kingdom', 'Pakistan', 'UAE', 'Canada', 'Germany']}
                  />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Contact & Social Links
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Company Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={form.companyEmail}
                      onChange={(e) => update('companyEmail', e.target.value)}
                      placeholder="contact@company.com"
                      className={`${inputCls} pl-9 ${errors.companyEmail ? 'border-rose-400' : ''}`}
                    />
                  </div>
                  {errors.companyEmail && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.companyEmail}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Contact Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={form.contactNumber}
                      onChange={(e) => update('contactNumber', e.target.value)}
                      placeholder="+1 000 000 0000"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>LinkedIn URL</label>
                  <div className="relative">
                    <Linkedin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={form.linkedinUrl}
                      onChange={(e) => update('linkedinUrl', e.target.value)}
                      placeholder="https://linkedin.com/company/..."
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>X / Twitter URL</label>
                  <input
                    type="url"
                    value={form.twitterUrl}
                    onChange={(e) => update('twitterUrl', e.target.value)}
                    placeholder="https://x.com/..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>GitHub URL</label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => update('githubUrl', e.target.value)}
                    placeholder="https://github.com/..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Instagram / YouTube URL</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="url"
                      value={form.instagramUrl}
                      onChange={(e) => update('instagramUrl', e.target.value)}
                      placeholder="Instagram"
                      className={inputCls}
                    />
                    <input
                      type="url"
                      value={form.youtubeUrl}
                      onChange={(e) => update('youtubeUrl', e.target.value)}
                      placeholder="YouTube"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 3: BUSINESS MODEL
        ================================================================ */}
        {step === 2 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Model & Revenue Mechanics
              </h3>

              <div>
                <label className={labelCls}>
                  Business Model <span className="text-rose-500">*</span>
                </label>
                <MultiChipSelect
                  options={BUSINESS_MODEL_OPTIONS}
                  selected={form.businessModels}
                  onChange={(v) => update('businessModels', v)}
                  hasError={Boolean(errors.businessModels)}
                />
                {errors.businessModels && (
                  <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.businessModels}</p>
                )}
              </div>

              <div>
                <label className={labelCls}>
                  Revenue Model <span className="text-rose-500">*</span>
                </label>
                <MultiChipSelect
                  options={REVENUE_MODEL_OPTIONS}
                  selected={form.revenueModels}
                  onChange={(v) => update('revenueModels', v)}
                  hasError={Boolean(errors.revenueModels)}
                />
                {errors.revenueModels && (
                  <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.revenueModels}</p>
                )}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Product, Problem & Solution
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>
                    Product / Service Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.productName}
                    onChange={(e) => update('productName', e.target.value)}
                    placeholder="Enter your main product or service"
                    className={`${inputCls} ${errors.productName ? 'border-rose-400' : ''}`}
                  />
                  {errors.productName && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.productName}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>
                    Product Description <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={form.productDescription}
                    onChange={(e) => update('productDescription', e.target.value)}
                    placeholder="Describe your product or service..."
                    className={`${inputCls} resize-none ${errors.productDescription ? 'border-rose-400' : ''}`}
                  />
                  {errors.productDescription && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.productDescription}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Problem Being Solved <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={form.problemSolved}
                    onChange={(e) => update('problemSolved', e.target.value)}
                    placeholder="What problem are you solving?"
                    className={`${inputCls} resize-none ${errors.problemSolved ? 'border-rose-400' : ''}`}
                  />
                  {errors.problemSolved && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.problemSolved}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Your Solution <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={form.proposedSolution}
                    onChange={(e) => update('proposedSolution', e.target.value)}
                    placeholder="How does your company solve this problem?"
                    className={`${inputCls} resize-none ${errors.proposedSolution ? 'border-rose-400' : ''}`}
                  />
                  {errors.proposedSolution && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.proposedSolution}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Unique Value Proposition</label>
                  <textarea
                    rows={2}
                    value={form.uniqueValueProposition}
                    onChange={(e) => update('uniqueValueProposition', e.target.value)}
                    placeholder="What makes your company different from alternatives?"
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Market & Stage
              </h3>

              <div>
                <label className={labelCls}>
                  Target Audience <span className="text-rose-500">*</span>
                </label>
                <MultiChipSelect
                  options={TARGET_AUDIENCE_OPTIONS}
                  selected={form.targetAudience}
                  onChange={(v) => update('targetAudience', v)}
                  hasError={Boolean(errors.targetAudience)}
                />
                {errors.targetAudience && (
                  <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.targetAudience}</p>
                )}
              </div>

              <div>
                <label className={labelCls}>Target Market</label>
                <MultiChipSelect
                  options={TARGET_MARKET_OPTIONS}
                  selected={form.targetMarket}
                  onChange={(v) => update('targetMarket', v)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>
                    Product Development Stage <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.productStage}
                    onChange={(e) => update('productStage', e.target.value)}
                    className={`${inputCls} ${errors.productStage ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select stage</option>
                    {PRODUCT_STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  {errors.productStage && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.productStage}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Product Launch Date</label>
                  <input
                    type="date"
                    value={form.productLaunchDate}
                    onChange={(e) => update('productLaunchDate', e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Product Demo URL</label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={form.productDemoUrl}
                      onChange={(e) => update('productDemoUrl', e.target.value)}
                      placeholder="https://demo.example.com"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Competition, Tech & Traction
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Competitors</label>
                  <TagInput
                    values={form.competitors}
                    onChange={(v) => update('competitors', v)}
                    placeholder="Add a competitor and press Enter"
                  />
                </div>

                <div>
                  <label className={labelCls}>Technology Used</label>
                  <TagInput
                    values={form.technologies}
                    onChange={(v) => update('technologies', v)}
                    placeholder="e.g. React, Python, LLM"
                    suggestions={['TypeScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'AI / ML']}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Competitive Advantage</label>
                  <textarea
                    rows={2}
                    value={form.competitiveAdvantage}
                    onChange={(e) => update('competitiveAdvantage', e.target.value)}
                    placeholder="Proprietary data, distribution, speed, network effects..."
                    className={`${inputCls} resize-none`}
                  />
                </div>

                <div className="sm:col-span-2 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                        Intellectual Property / Patents
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Do you hold any registered patents, trademarks, or proprietary IP?
                      </p>
                    </div>
                    <YesNoToggle value={form.hasIP} onChange={(v) => update('hasIP', v)} />
                  </div>
                  {form.hasIP === 'yes' && (
                    <textarea
                      rows={2}
                      value={form.ipDetails}
                      onChange={(e) => update('ipDetails', e.target.value)}
                      placeholder="Describe pending or granted patents, trademarks, or IP assets..."
                      className={`${inputCls} resize-none`}
                    />
                  )}
                </div>

                <div>
                  <label className={labelCls}>Current Customer Base</label>
                  <input
                    type="number"
                    min={0}
                    value={form.currentCustomers}
                    onChange={(e) => update('currentCustomers', e.target.value)}
                    placeholder="e.g. 250"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>

                <div>
                  <label className={labelCls}>Monthly Active Users (MAU)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.monthlyActiveUsers}
                    onChange={(e) => update('monthlyActiveUsers', e.target.value)}
                    placeholder="e.g. 4200"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Current Revenue</label>
                  <select
                    value={form.currentRevenue}
                    onChange={(e) => update('currentRevenue', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select revenue range</option>
                    {REVENUE_RANGES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 4: TEAM
        ================================================================ */}
        {step === 3 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Primary Founder Information
              </h3>

              {/* Platform Profile Linker */}
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center gap-3">
                <Avatar src={form.founderAvatar || currentUser.avatar} name={form.founderName || currentUser.name} size="lg" />
                <div className="flex-1 min-w-0">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 block mb-1">
                    Connect Platform User Profile
                  </label>
                  <select
                    value={form.primaryFounderUserId}
                    onChange={(e) => handlePrimaryFounderChange(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Custom (not linked to a profile)</option>
                    {platformUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} (@{u.handle}) — {u.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>
                    Founder Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.founderName}
                    onChange={(e) => update('founderName', e.target.value)}
                    placeholder="Full name"
                    className={`${inputCls} ${errors.founderName ? 'border-rose-400' : ''}`}
                  />
                  {errors.founderName && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.founderName}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Founder Role <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.founderRole}
                    onChange={(e) => update('founderRole', e.target.value)}
                    className={`${inputCls} ${errors.founderRole ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select role</option>
                    {FOUNDER_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  {errors.founderRole && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.founderRole}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Founder LinkedIn Profile</label>
                  <div className="relative">
                    <Linkedin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={form.founderLinkedin}
                      onChange={(e) => update('founderLinkedin', e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Professional Background / Bio</label>
                  <textarea
                    rows={3}
                    value={form.founderBio}
                    onChange={(e) => update('founderBio', e.target.value)}
                    placeholder="Experience, domain expertise, and previous achievements..."
                    className={`${inputCls} resize-none`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Previous Experience & Notable Exits</label>
                  <textarea
                    rows={2}
                    value={form.founderPrevExperience}
                    onChange={(e) => update('founderPrevExperience', e.target.value)}
                    placeholder="Prior companies, startups built, awards, or research..."
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Team Composition & Hiring
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Total Founders</label>
                  <input
                    type="number"
                    min={1}
                    value={form.totalFounders}
                    onChange={(e) => update('totalFounders', e.target.value)}
                    placeholder="e.g. 2"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Total Employees</label>
                  <input
                    type="number"
                    min={0}
                    value={form.totalEmployees}
                    onChange={(e) => update('totalEmployees', e.target.value)}
                    placeholder="e.g. 12"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Team Composition</label>
                  <select
                    value={form.teamComposition}
                    onChange={(e) => update('teamComposition', e.target.value)}
                    className={inputCls}
                  >
                    {TEAM_COMPOSITIONS.map((tc) => (
                      <option key={tc} value={tc}>{tc}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Team Expertise</label>
                <MultiChipSelect
                  options={TEAM_EXPERTISE_OPTIONS}
                  selected={form.teamExpertise}
                  onChange={(v) => update('teamExpertise', v)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-2.5">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Currently hiring?</p>
                  <YesNoToggle value={form.isHiring} onChange={(v) => update('isHiring', v)} />
                </div>
                <div className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-2.5">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Looking for Co-founders?</p>
                  <YesNoToggle value={form.lookingForCofounders} onChange={(v) => update('lookingForCofounders', v)} />
                </div>
                <div className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-2.5">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Looking for Advisors?</p>
                  <YesNoToggle value={form.lookingForAdvisors} onChange={(v) => update('lookingForAdvisors', v)} />
                </div>
              </div>
            </div>

            {/* Repeatable Key Team Members / Co-founders */}
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    Co-founders & Key Team Members
                  </h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Link existing Pitchers profiles or add custom member details. Already linked users are prevented from duplicates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addTeamMember}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Add Team Member
                </button>
              </div>

              {form.teamMembers.length === 0 ? (
                <div className="py-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-[#0D1117]/40">
                  <Users className="w-7 h-7 text-neutral-300 dark:text-neutral-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                    No additional co-founders or team members added yet.
                  </p>
                  <button
                    type="button"
                    onClick={addTeamMember}
                    className="mt-2.5 text-xs font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                  >
                    + Add your first team member
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {form.teamMembers.map((member, idx) => (
                    <div
                      key={member.id}
                      className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={member.avatar || undefined} name={member.name || `M${idx + 1}`} size="sm" />
                          <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                            {member.name || `Team Member #${idx + 1}`}
                          </span>
                          <select
                            value={member.memberType}
                            onChange={(e) =>
                              updateTeamMember(member.id, {
                                memberType: e.target.value as 'Co-founder' | 'Key Team Member',
                              })
                            }
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
                          >
                            <option value="Co-founder">Co-founder</option>
                            <option value="Key Team Member">Key Team Member</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeTeamMember(member.id)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          aria-label="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">
                            Link Pitchers Profile (optional)
                          </label>
                          <select
                            value={member.linkedUserId}
                            onChange={(e) => linkMemberUser(member.id, e.target.value)}
                            className={inputCls}
                          >
                            <option value="">Enter manually (no linked profile)</option>
                            {platformUsers.map((u) => {
                              const takenElsewhere = usedUserIds.has(u.id) && member.linkedUserId !== u.id;
                              return (
                                <option key={u.id} value={u.id} disabled={takenElsewhere}>
                                  {u.name} (@{u.handle}){takenElsewhere ? ' — already added' : ''}
                                </option>
                              );
                            })}
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Full Name</label>
                          <input
                            type="text"
                            value={member.name}
                            onChange={(e) => updateTeamMember(member.id, { name: e.target.value })}
                            placeholder="Full name"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Role / Title</label>
                          <input
                            type="text"
                            value={member.role}
                            onChange={(e) => updateTeamMember(member.id, { role: e.target.value })}
                            placeholder="e.g. CTO, Head of Growth"
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">LinkedIn URL</label>
                          <input
                            type="url"
                            value={member.linkedin}
                            onChange={(e) => updateTeamMember(member.id, { linkedin: e.target.value })}
                            placeholder="https://linkedin.com/in/..."
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Short Bio</label>
                          <textarea
                            rows={2}
                            value={member.bio}
                            onChange={(e) => updateTeamMember(member.id, { bio: e.target.value })}
                            placeholder="Key strengths and relevant experience..."
                            className={`${inputCls} resize-none`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 5: INVESTMENT
        ================================================================ */}
        {step === 4 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Funding Status & History
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>
                    Funding Status <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.fundingStatus}
                    onChange={(e) => update('fundingStatus', e.target.value)}
                    className={`${inputCls} ${errors.fundingStatus ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select funding status</option>
                    {FUNDING_STATUS_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  {errors.fundingStatus && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.fundingStatus}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Current Funding Stage <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.currentFundingStage}
                    onChange={(e) => update('currentFundingStage', e.target.value)}
                    className={`${inputCls} ${errors.currentFundingStage ? 'border-rose-400' : ''}`}
                  >
                    <option value="">Select stage</option>
                    {FUNDING_STAGE_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  {errors.currentFundingStage && (
                    <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.currentFundingStage}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Total Funding Raised</label>
                  <div className="flex gap-2">
                    <select
                      value={form.currency}
                      onChange={(e) => update('currency', e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-neutral-800 text-sm font-semibold text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/60"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={form.totalFundingRaised}
                      onChange={(e) => update('totalFundingRaised', e.target.value)}
                      placeholder="e.g. 500,000"
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Last Funding Date</label>
                  <input
                    type="date"
                    value={form.lastFundingDate}
                    onChange={(e) => update('lastFundingDate', e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Previous Investors</label>
                  <input
                    type="text"
                    value={form.previousInvestors}
                    onChange={(e) => update('previousInvestors', e.target.value)}
                    placeholder="e.g. Angel syndicates, Y Combinator, Sequoia Arc"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Repeatable Previous Funding Rounds */}
              <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white">Previous Funding Rounds</p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Optional breakdown of past rounds raised</p>
                  </div>
                  <button
                    type="button"
                    onClick={addFundingRound}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Funding Round
                  </button>
                </div>

                {form.fundingRounds.length > 0 && (
                  <div className="space-y-3">
                    {form.fundingRounds.map((round) => (
                      <div
                        key={round.id}
                        className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                      >
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">Round</label>
                          <select
                            value={round.roundName}
                            onChange={(e) => updateFundingRound(round.id, { roundName: e.target.value })}
                            className={inputCls}
                          >
                            {['Friends & Family', 'Pre-Seed', 'Seed', 'Bridge', 'Series A', 'Series B', 'Series C+', 'Grant'].map((rn) => (
                              <option key={rn} value={rn}>{rn}</option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">Amount ({form.currency})</label>
                          <input
                            type="text"
                            value={round.amount}
                            onChange={(e) => updateFundingRound(round.id, { amount: e.target.value })}
                            placeholder="e.g. 250,000"
                            className={`${inputCls} tabular-nums`}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">Date</label>
                          <input
                            type="date"
                            value={round.date}
                            onChange={(e) => updateFundingRound(round.id, { date: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">Lead Investor</label>
                          <input
                            type="text"
                            value={round.leadInvestor}
                            onChange={(e) => updateFundingRound(round.id, { leadInvestor: e.target.value })}
                            placeholder="Firm / Angel"
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeFundingRound(round.id)}
                            className="p-2.5 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                            aria-label="Remove round"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Active Fundraising Details</h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Are you currently raising capital?</p>
                </div>
                <YesNoToggle value={form.currentlyRaising} onChange={(v) => update('currentlyRaising', v)} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Target Amount ({form.currency})</label>
                  <input
                    type="text"
                    value={form.targetFundraisingAmount}
                    onChange={(e) => update('targetFundraisingAmount', e.target.value)}
                    placeholder="e.g. 1,500,000"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Company Valuation ({form.currency})</label>
                  <input
                    type="text"
                    value={form.companyValuation}
                    onChange={(e) => update('companyValuation', e.target.value)}
                    placeholder="e.g. 8,000,000"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Equity Offered (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={form.equityOffered}
                    onChange={(e) => update('equityOffered', e.target.value)}
                    placeholder="e.g. 15"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Preferred Investor Type</label>
                <MultiChipSelect
                  options={INVESTOR_TYPES}
                  selected={form.preferredInvestorTypes}
                  onChange={(v) => update('preferredInvestorTypes', v)}
                />
              </div>

              <div>
                <label className={labelCls}>Investment Purpose</label>
                <MultiChipSelect
                  options={INVESTMENT_PURPOSES}
                  selected={form.investmentPurposes}
                  onChange={(v) => update('investmentPurposes', v)}
                />
              </div>

              <div>
                <label className={labelCls}>Use of Funds</label>
                <textarea
                  rows={3}
                  value={form.useOfFunds}
                  onChange={(e) => update('useOfFunds', e.target.value)}
                  placeholder="Share how capital will be allocated across product, engineering, growth, and runway..."
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Investor Contact Preference</label>
                  <select
                    value={form.investorContactPreference}
                    onChange={(e) => update('investorContactPreference', e.target.value)}
                    className={inputCls}
                  >
                    {CONTACT_PREFS.map((cp) => (
                      <option key={cp} value={cp}>{cp}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Fundraising Deadline</label>
                  <input
                    type="date"
                    value={form.fundraisingDeadline}
                    onChange={(e) => update('fundraisingDeadline', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Investor Documents */}
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Investor Documents
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Pitch Deck */}
                <div>
                  <label className={labelCls}>Pitch Deck</label>
                  <input
                    ref={deckInputRef}
                    type="file"
                    accept=".pdf,.ppt,.pptx,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) update('pitchDeckFile', { name: f.name, size: f.size, type: f.type });
                    }}
                  />
                  <div
                    onClick={() => deckInputRef.current?.click()}
                    className="rounded-xl border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-4 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.pitchDeckFile ? form.pitchDeckFile.name : 'Upload Pitch Deck'}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {form.pitchDeckFile ? formatFileSize(form.pitchDeckFile.size) : 'PDF, PPT, PPTX'}
                      </p>
                    </div>
                    {form.pitchDeckFile && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          update('pitchDeckFile', null);
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-500 cursor-pointer"
                        aria-label="Remove pitch deck"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Financial Projections */}
                <div>
                  <label className={labelCls}>Financial Projections</label>
                  <input
                    ref={financialsInputRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.csv,.ppt,.pptx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) update('financialProjectionsFile', { name: f.name, size: f.size, type: f.type });
                    }}
                  />
                  <div
                    onClick={() => financialsInputRef.current?.click()}
                    className="rounded-xl border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-4 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.financialProjectionsFile ? form.financialProjectionsFile.name : 'Upload Financial Model'}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {form.financialProjectionsFile ? formatFileSize(form.financialProjectionsFile.size) : 'PDF, XLSX, CSV, PPT'}
                      </p>
                    </div>
                    {form.financialProjectionsFile && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          update('financialProjectionsFile', null);
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-500 cursor-pointer"
                        aria-label="Remove financial model"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Authorization */}
            <div
              className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                errors.isAuthorized
                  ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10'
                  : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D]'
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAuthorized}
                  onChange={(e) => update('isAuthorized', e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#FFC928] focus:ring-[#FFC928] cursor-pointer accent-[#FFC928]"
                />
                <div className="space-y-0.5">
                  <span className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Authorization & Accuracy Confirmation
                  </span>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    I verify that I am an authorized representative of this startup and that the information provided above is accurate and ready to publish on Pitchers.
                  </p>
                </div>
              </label>
              {errors.isAuthorized && (
                <p className={`${errorCls} ml-7`}><AlertCircle className="w-3 h-3" />{errors.isAuthorized}</p>
              )}
            </div>
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="sticky bottom-3 z-20 bg-white/95 dark:bg-[#12161D]/95 backdrop-blur-md border border-slate-200 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            {completedSteps.has(step) ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Step {step + 1} ready
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
                Complete required fields marked *
              </span>
            )}
          </div>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 transition-colors shadow-xs cursor-pointer"
            >
              <span>Next: {STEPS[step + 1].label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#FFC928] hover:bg-[#F0BC1F] disabled:opacity-60 text-neutral-950 transition-colors shadow-xs cursor-pointer"
            >
              <Rocket className="w-4 h-4" />
              <span>{isSubmitting ? 'Creating Startup...' : 'Create Startup Page'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
