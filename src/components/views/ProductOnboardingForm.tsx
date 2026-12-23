import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Lightbulb,
  Layers,
  Image as ImageIcon,
  DollarSign,
  Globe2,
  Link2,
  Compass,
  Check,
  Upload,
  X,
  Plus,
  Trash2,
  Bold,
  Italic,
  List,
  Heading2,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Star,
  ChevronLeft,
  ChevronRight,
  Video,
  FileText,
  Mail,
  Phone,
  Linkedin,
  Instagram,
  Youtube,
  Eye,
  Users,
  Lock,
  Sparkles,
  Package,
} from 'lucide-react';
import { Project, User } from '../../types';

const DRAFT_KEY = 'pitchers_product_form_draft_v1';

interface UploadedFileMeta {
  name: string;
  size: number;
  type: string;
}

interface ProductFeatureEntry {
  id: string;
  name: string;
  description: string;
  imagePreview: string;
  imageName: string;
  availability: string;
  videoUrl: string;
}

interface GalleryImageEntry {
  id: string;
  src: string;
  name: string;
  caption: string;
  featureGroup: string;
}

interface PricingPlanEntry {
  id: string;
  name: string;
  price: string;
  billingFrequency: string;
  description: string;
  includedFeatures: string[];
  usageLimitations: string;
  isPopular: boolean;
  hasFreeTrial: boolean;
  ctaLabel: string;
  purchaseUrl: string;
}

interface SocialLinkEntry {
  id: string;
  platform: string;
  url: string;
}

interface ProductFormState {
  // 1. Product Overview
  productName: string;
  logoPreview: string;
  logoFileName: string;
  tagline: string;
  shortDescription: string;
  detailedDescription: string;
  category: string;
  subcategory: string;
  productType: string;
  productStatus: string;
  launchDate: string;
  productVersion: string;
  supportedLanguages: string[];
  coverPreview: string;
  coverFileName: string;

  // 2. Product Information
  problemStatement: string;
  proposedSolution: string;
  keyBenefits: string[];
  usp: string;
  developmentStage: string;
  targetCustomerTypes: string[];
  primaryUseCases: string[];
  mainCompetitors: string[];
  competitiveAdvantages: string;
  productDifferentiation: string;
  customerPainPoints: string[];

  // 3. Features & Specifications
  features: ProductFeatureEntry[];
  technicalSpecs: string;
  technologyStack: string[];
  supportedPlatforms: string[];
  supportedDevices: string[];
  integrations: string[];
  apiAvailable: 'yes' | 'no';
  documentationUrl: string;
  securityFeatures: string;
  accessibilityFeatures: string;
  // Physical product conditional specs
  physicalDimensionsWeight: string;
  physicalMaterialColor: string;
  physicalModelNumber: string;
  physicalWarranty: string;
  physicalPowerRequirements: string;
  physicalManufacturingSpecs: string;
  physicalCertifications: string;

  // 4. Media & Demonstration
  mainProductImage: string;
  mainProductImageName: string;
  galleryImages: GalleryImageEntry[];
  demoVideoUrl: string;
  walkthroughVideoUrl: string;
  screenshots: Array<{ id: string; src: string; name: string }>;
  interactiveDemoUrl: string;
  infographicFile: UploadedFileMeta | null;
  brochureFile: UploadedFileMeta | null;
  catalogueFile: UploadedFileMeta | null;
  caseStudyFile: UploadedFileMeta | null;

  // 5. Pricing & Availability
  pricingModel: string;
  startingPrice: string;
  currency: string;
  billingFrequency: string;
  hasFreeTrial: 'yes' | 'no';
  trialDurationValue: string;
  trialDurationUnit: string;
  discountOffers: string;
  pricingPlans: PricingPlanEntry[];
  productAvailability: string;
  stockQuantity: string;
  preOrderAvailable: 'yes' | 'no';
  purchaseUrl: string;
  downloadUrl: string;
  signupTrialUrl: string;
  refundPolicy: string;
  warrantyInfo: string;

  // 6. Target Market & Business Details
  targetAudience: string[];
  targetIndustries: string[];
  geographicalAvailability: string;
  availableCountries: string[];
  primaryMarket: string;
  customerSupportAvailability: string;
  productAccessibility: string;
  ageRestrictions: string;
  accessibilityCompliance: string[];
  industryCertifications: string[];
  certificationFile: UploadedFileMeta | null;

  // 7. Links & Contact Information
  officialWebsite: string;
  landingPageUrl: string;
  appStoreUrl: string;
  googlePlayUrl: string;
  apiDocsUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  otherSocialLinks: SocialLinkEntry[];
  contactEmail: string;
  contactNumber: string;
  supportUrl: string;

  // 8. Discovery & Engagement Settings
  productTags: string[];
  featuredProduct: 'yes' | 'no';
  allowReviews: 'yes' | 'no';
  allowQA: 'yes' | 'no';
  allowDirectInquiries: 'yes' | 'no';
  visibility: 'public' | 'followers' | 'private';
  isAuthorized: boolean;
}

const STEPS = [
  { id: 0, key: 'overview', label: 'Overview', title: 'Product Overview', subtitle: 'Basic product identity, type, and visual branding', icon: Boxes },
  { id: 1, key: 'info', label: 'Product Info', title: 'Product Information', subtitle: 'Problem, solution, benefits, and use cases', icon: Lightbulb },
  { id: 2, key: 'features', label: 'Features', title: 'Features & Specifications', subtitle: 'Core capabilities, stack, and technical specs', icon: Layers },
  { id: 3, key: 'media', label: 'Media', title: 'Media & Demonstration', subtitle: 'Gallery, demo videos, screenshots, and files', icon: ImageIcon },
  { id: 4, key: 'pricing', label: 'Pricing', title: 'Pricing & Availability', subtitle: 'Pricing model, plans, trial, and purchase links', icon: DollarSign },
  { id: 5, key: 'market', label: 'Market', title: 'Target Market & Details', subtitle: 'Audience, regions, support, and compliance', icon: Globe2 },
  { id: 6, key: 'links', label: 'Links', title: 'Links & Contact', subtitle: 'Website, app stores, socials, and support', icon: Link2 },
  { id: 7, key: 'discovery', label: 'Discovery', title: 'Discovery & Engagement', subtitle: 'Tags, reviews, Q&A, and visibility controls', icon: Compass },
] as const;

const PRODUCT_TYPES = [
  'Physical Product',
  'Digital Product',
  'SaaS / Software',
  'Mobile Application',
  'Service',
  'Other',
];

const PRODUCT_CATEGORIES = [
  'Productivity & Workflow',
  'AI & Automation',
  'Design & Creative Tools',
  'Developer Tools',
  'FinTech & Payments',
  'Marketing & Growth',
  'Analytics & Data',
  'E-Commerce & Retail',
  'Health & Wellness',
  'Education & Learning',
  'Communication & Social',
  'Hardware & Consumer Electronics',
  'Security & Privacy',
  'Gaming & Entertainment',
  'Other',
];

const SUBCATEGORIES_BY_CAT: Record<string, string[]> = {
  'AI & Automation': ['AI Assistants', 'Workflow Automation', 'Generative Media', 'Code Generation', 'Data Extraction'],
  'Productivity & Workflow': ['Project Management', 'Note-Taking', 'Time Tracking', 'Docs & Collaboration', 'Scheduling'],
  'Design & Creative Tools': ['UI/UX Design', 'Video Editing', '3D & Motion', 'Prototyping', 'Brand Assets'],
  'Developer Tools': ['APIs & SDKs', 'CI/CD & DevOps', 'Monitoring', 'Databases', 'Testing'],
  'Hardware & Consumer Electronics': ['Wearables', 'Smart Home', 'Audio', 'Accessories', 'IoT Devices'],
};

const LAUNCH_STATUSES = ['Live / Launched', 'Public Beta', 'Private Beta', 'Early Access', 'Coming Soon', 'Pre-order', 'In Development'];
const DEVELOPMENT_STAGES = ['Concept', 'Prototype', 'MVP', 'Private Beta', 'Public Beta', 'General Availability', 'Scaling / Mature'];
const FEATURE_AVAILABILITY = ['Included in All Plans', 'Pro / Paid Plans', 'Enterprise Only', 'Add-on', 'Beta / Preview', 'Coming Soon'];
const PLATFORMS = ['Web', 'iOS', 'Android', 'Windows', 'macOS', 'Linux', 'Chrome Extension', 'Figma Plugin'];
const DEVICES = ['Desktop', 'Laptop', 'Tablet', 'Smartphone', 'Smartwatch / Wearable', 'Smart TV', 'IoT Hardware'];
const CUSTOMER_TYPES = ['Consumers (B2C)', 'Startups', 'SMBs', 'Enterprises', 'Developers', 'Designers', 'Creators', 'Students', 'Educators', 'Agencies', 'Governments'];
const INDUSTRIES = ['SaaS & Technology', 'Healthcare', 'Finance & Banking', 'Education', 'E-Commerce', 'Media & Entertainment', 'Real Estate', 'Manufacturing', 'Logistics', 'Hospitality', 'Legal', 'Nonprofit'];
const LANGUAGES = ['English', 'Urdu', 'Arabic', 'Spanish', 'French', 'German', 'Hindi', 'Mandarin', 'Portuguese', 'Japanese'];
const PRICING_MODELS = ['Free', 'Freemium', 'Subscription', 'One-Time Purchase', 'Usage-Based', 'Custom / Enterprise', 'Free Trial + Paid'];
const BILLING_FREQUENCIES = ['Monthly', 'Quarterly', 'Yearly', 'One-Time', 'Per Usage', 'Custom'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AED', 'PKR', 'INR'];
const AVAILABILITY_OPTIONS = ['Available Now', 'Pre-order', 'Waitlist / Invite Only', 'Coming Soon', 'Limited Stock', 'Out of Stock', 'Discontinued'];
const GEO_AVAILABILITY = ['Global (Worldwide)', 'Selected Regions', 'Selected Countries', 'Single Country / Local'];
const SUPPORT_AVAILABILITY = ['24/7 Live Support', 'Business Hours (Mon–Fri)', 'Email & Ticket Only', 'Community Forum', 'Dedicated Account Manager'];
const ACCESSIBILITY_OPTIONS = ['Publicly Accessible', 'Account Required', 'Invite / Approval Required', 'Enterprise License Required', 'Region Restricted'];
const AGE_RESTRICTIONS = ['All Ages', '13+', '16+', '18+', '21+'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function createInitialState(currentUser: User): ProductFormState {
  return {
    productName: '',
    logoPreview: '',
    logoFileName: '',
    tagline: '',
    shortDescription: '',
    detailedDescription: '',
    category: '',
    subcategory: '',
    productType: 'SaaS / Software',
    productStatus: 'Live / Launched',
    launchDate: '',
    productVersion: '1.0',
    supportedLanguages: ['English'],
    coverPreview: '',
    coverFileName: '',

    problemStatement: '',
    proposedSolution: '',
    keyBenefits: [],
    usp: '',
    developmentStage: 'MVP',
    targetCustomerTypes: [],
    primaryUseCases: [''],
    mainCompetitors: [],
    competitiveAdvantages: '',
    productDifferentiation: '',
    customerPainPoints: [],

    features: [
      {
        id: makeId('feat'),
        name: '',
        description: '',
        imagePreview: '',
        imageName: '',
        availability: 'Included in All Plans',
        videoUrl: '',
      },
    ],
    technicalSpecs: '',
    technologyStack: [],
    supportedPlatforms: ['Web'],
    supportedDevices: ['Desktop', 'Smartphone'],
    integrations: [],
    apiAvailable: 'no',
    documentationUrl: '',
    securityFeatures: '',
    accessibilityFeatures: '',
    physicalDimensionsWeight: '',
    physicalMaterialColor: '',
    physicalModelNumber: '',
    physicalWarranty: '',
    physicalPowerRequirements: '',
    physicalManufacturingSpecs: '',
    physicalCertifications: '',

    mainProductImage: '',
    mainProductImageName: '',
    galleryImages: [],
    demoVideoUrl: '',
    walkthroughVideoUrl: '',
    screenshots: [],
    interactiveDemoUrl: '',
    infographicFile: null,
    brochureFile: null,
    catalogueFile: null,
    caseStudyFile: null,

    pricingModel: 'Freemium',
    startingPrice: '',
    currency: 'USD',
    billingFrequency: 'Monthly',
    hasFreeTrial: 'yes',
    trialDurationValue: '14',
    trialDurationUnit: 'days',
    discountOffers: '',
    pricingPlans: [],
    productAvailability: 'Available Now',
    stockQuantity: '',
    preOrderAvailable: 'no',
    purchaseUrl: '',
    downloadUrl: '',
    signupTrialUrl: '',
    refundPolicy: '',
    warrantyInfo: '',

    targetAudience: [],
    targetIndustries: [],
    geographicalAvailability: 'Global (Worldwide)',
    availableCountries: [],
    primaryMarket: '',
    customerSupportAvailability: 'Business Hours (Mon–Fri)',
    productAccessibility: 'Publicly Accessible',
    ageRestrictions: 'All Ages',
    accessibilityCompliance: [],
    industryCertifications: [],
    certificationFile: null,

    officialWebsite: '',
    landingPageUrl: '',
    appStoreUrl: '',
    googlePlayUrl: '',
    apiDocsUrl: '',
    linkedinUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
    otherSocialLinks: [],
    contactEmail: currentUser.email && currentUser.email !== '—' ? currentUser.email : '',
    contactNumber: '',
    supportUrl: '',

    productTags: [],
    featuredProduct: 'no',
    allowReviews: 'yes',
    allowQA: 'yes',
    allowDirectInquiries: 'yes',
    visibility: 'public',
    isAuthorized: false,
  };
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/60 focus:border-[#FFC928] transition-all';
const labelCls = 'block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1.5';
const helperCls = 'text-[11px] text-neutral-500 dark:text-neutral-400 mt-1';
const errorCls = 'text-[11px] font-medium text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1';
const cardCls =
  'bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5';

const TagInput: React.FC<{
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  suggestions?: string[];
  hasError?: boolean;
}> = ({ values, onChange, placeholder, suggestions, hasError }) => {
  const [draft, setDraft] = useState('');
  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!values.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      onChange([...values, clean]);
    }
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
          className={`${inputCls} ${hasError ? 'border-rose-400' : ''}`}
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

const MultiChipSelect: React.FC<{
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  hasError?: boolean;
}> = ({ options, selected, onChange, hasError }) => (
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
          onClick={() => onChange(active ? selected.filter((x) => x !== opt) : [...selected, opt])}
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

const YesNoToggle: React.FC<{
  value: 'yes' | 'no';
  onChange: (val: 'yes' | 'no') => void;
}> = ({ value, onChange }) => (
  <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-slate-200/80 dark:border-neutral-700/70 shrink-0">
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

interface ProductOnboardingFormProps {
  currentUser: User;
  onBack: () => void;
  onComplete: (project: Project) => void;
  onToast?: (msg: string) => void;
}

export const ProductOnboardingForm: React.FC<ProductOnboardingFormProps> = ({
  currentUser,
  onBack,
  onComplete,
  onToast,
}) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ProductFormState>(() => createInitialState(currentUser));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [planFeatureDraft, setPlanFeatureDraft] = useState<Record<string, string>>({});

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const mainImgRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const screenshotsRef = useRef<HTMLInputElement>(null);
  const richTextRef = useRef<HTMLTextAreaElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProductFormState>;
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          setForm((prev) => ({ ...prev, ...parsed }));
          setRestoredDraft(true);
        }
      }
    } catch {
      // Ignore corrupt draft
    }
  }, []);

  const update = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => {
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
      const copy: Partial<ProductFormState> = { ...form };
      if (copy.logoPreview && copy.logoPreview.length > 200000) copy.logoPreview = '';
      if (copy.coverPreview && copy.coverPreview.length > 200000) copy.coverPreview = '';
      if (copy.mainProductImage && copy.mainProductImage.length > 200000) copy.mainProductImage = '';
      copy.galleryImages = [];
      copy.screenshots = [];
      localStorage.setItem(DRAFT_KEY, JSON.stringify(copy));
      onToast?.('Product draft saved! (Large gallery images are not stored in browser drafts.)');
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
    onToast?.('Product form reset.');
  };

  const readSingleImage = (file: File, cb: (src: string, name: string) => void) => {
    if (!file.type.startsWith('image/')) {
      onToast?.('Please upload a valid image file (PNG, JPG, SVG, WEBP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      onToast?.('Image must be under 6 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result, file.name);
    };
    reader.readAsDataURL(file);
  };

  const insertRichFormat = (prefix: string, suffix = '', placeholder = 'text') => {
    const el = richTextRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = form.detailedDescription;
    const selected = val.slice(start, end) || placeholder;
    update('detailedDescription', val.slice(0, start) + prefix + selected + suffix + val.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const isPhysical = form.productType === 'Physical Product';
  const isMobileApp = form.productType === 'Mobile Application';
  const isFree = form.pricingModel === 'Free';
  const isSubscriptionLike =
    form.pricingModel === 'Subscription' ||
    form.pricingModel === 'Freemium' ||
    form.pricingModel === 'Usage-Based' ||
    form.pricingModel === 'Free Trial + Paid';

  const validateStep = (idx: number): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (idx === 0) {
      if (!form.productName.trim()) errs.productName = 'Product name is required';
      if (!form.logoPreview) errs.logoPreview = 'Please upload a product logo or icon';
      if (!form.tagline.trim()) errs.tagline = 'Product tagline is required';
      if (!form.shortDescription.trim()) errs.shortDescription = 'Short description is required';
      if (!form.detailedDescription.trim() || form.detailedDescription.trim().length < 25) {
        errs.detailedDescription = 'Detailed description is required (min 25 chars)';
      }
      if (!form.category) errs.category = 'Select a product category';
      if (!form.productType) errs.productType = 'Select a product type';
      if (!form.productStatus) errs.productStatus = 'Select a launch status';
    } else if (idx === 1) {
      if (!form.problemStatement.trim()) errs.problemStatement = 'Describe the problem your product solves';
      if (!form.proposedSolution.trim()) errs.proposedSolution = 'Explain how your product solves it';
      if (form.keyBenefits.length === 0) errs.keyBenefits = 'Add at least one key benefit';
      if (!form.developmentStage) errs.developmentStage = 'Select a development stage';
      if (form.targetCustomerTypes.length === 0) errs.targetCustomerTypes = 'Select at least one target customer type';
    } else if (idx === 2) {
      const validFeatures = form.features.filter((f) => f.name.trim() && f.description.trim());
      if (validFeatures.length === 0) {
        errs.features = 'Add at least one feature with a name and description';
      }
    } else if (idx === 3) {
      if (!form.mainProductImage && form.galleryImages.length === 0) {
        errs.mainProductImage = 'Upload a main product image (or add an image to the gallery)';
      }
    } else if (idx === 4) {
      if (!form.pricingModel) errs.pricingModel = 'Select a pricing model';
      if (!isFree && form.pricingModel !== 'Custom / Enterprise' && !form.startingPrice.trim()) {
        errs.startingPrice = 'Enter a starting price for paid products';
      }
      if (!form.productAvailability) errs.productAvailability = 'Select product availability';
    } else if (idx === 5) {
      if (form.targetAudience.length === 0) errs.targetAudience = 'Select at least one target audience';
      if (!form.geographicalAvailability) errs.geographicalAvailability = 'Select geographical availability';
    } else if (idx === 6) {
      if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
        errs.contactEmail = 'Enter a valid email address';
      }
    } else if (idx === 7) {
      if (!form.isAuthorized) errs.isAuthorized = 'Please confirm authorization before publishing';
    }
    return errs;
  };

  const completedSteps = useMemo(() => {
    const set = new Set<number>();
    STEPS.forEach((s) => {
      if (Object.keys(validateStep(s.id)).length === 0) set.add(s.id);
    });
    return set;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  const handleNext = () => {
    const stepErrs = validateStep(step);
    if (Object.keys(stepErrs).length > 0) {
      setErrors(stepErrs);
      onToast?.(Object.values(stepErrs)[0]);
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

  // Gallery helpers (reorder + promote to primary)
  const moveGalleryItem = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= form.galleryImages.length) return;
    const copy = [...form.galleryImages];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    update('galleryImages', copy);
  };

  const addGalleryFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      readSingleImage(file, (src, name) => {
        setForm((prev) => ({
          ...prev,
          mainProductImage: prev.mainProductImage || src,
          mainProductImageName: prev.mainProductImage ? prev.mainProductImageName : name,
          galleryImages: [
            ...prev.galleryImages,
            { id: makeId('gal'), src, name, caption: '', featureGroup: 'General' },
          ],
        }));
      });
    });
  };

  // Feature helpers
  const addFeature = () => {
    update('features', [
      ...form.features,
      {
        id: makeId('feat'),
        name: '',
        description: '',
        imagePreview: '',
        imageName: '',
        availability: 'Included in All Plans',
        videoUrl: '',
      },
    ]);
  };

  const updateFeature = (id: string, patch: Partial<ProductFeatureEntry>) => {
    update('features', form.features.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    if (errors.features) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.features;
        return next;
      });
    }
  };

  const removeFeature = (id: string) => {
    if (form.features.length <= 1) {
      onToast?.('At least one product feature is required.');
      return;
    }
    update('features', form.features.filter((f) => f.id !== id));
  };

  // Pricing plan helpers
  const addPricingPlan = (presetPro = false) => {
    const newPlan: PricingPlanEntry = presetPro
      ? {
          id: makeId('plan'),
          name: 'Pro Plan',
          price: '29',
          billingFrequency: 'Monthly',
          description: 'Everything growing teams need to ship faster.',
          includedFeatures: ['Unlimited projects', 'Advanced analytics', 'Priority support', 'Team collaboration'],
          usageLimitations: 'Up to 10 team seats',
          isPopular: true,
          hasFreeTrial: true,
          ctaLabel: 'Start Free Trial',
          purchaseUrl: form.purchaseUrl || '',
        }
      : {
          id: makeId('plan'),
          name: '',
          price: '',
          billingFrequency: form.billingFrequency || 'Monthly',
          description: '',
          includedFeatures: [],
          usageLimitations: '',
          isPopular: false,
          hasFreeTrial: false,
          ctaLabel: 'Get Started',
          purchaseUrl: '',
        };
    update('pricingPlans', [...form.pricingPlans, newPlan]);
  };

  const updatePricingPlan = (id: string, patch: Partial<PricingPlanEntry>) => {
    update('pricingPlans', form.pricingPlans.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removePricingPlan = (id: string) => {
    update('pricingPlans', form.pricingPlans.filter((p) => p.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (let i = 0; i < STEPS.length; i++) {
      const stepErrs = validateStep(i);
      if (Object.keys(stepErrs).length > 0) {
        setStep(i);
        setErrors(stepErrs);
        onToast?.(`Step ${i + 1} (${STEPS[i].label}): ${Object.values(stepErrs)[0]}`);
        scrollToTop();
        return;
      }
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const slug =
        form.productName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `product-${Date.now()}`;

      const rawLink = form.officialWebsite.trim() || form.landingPageUrl.trim() || form.purchaseUrl.trim();
      const link = rawLink ? (rawLink.startsWith('http') ? rawLink : `https://${rawLink}`) : undefined;

      const project: Project = {
        id: `proj_${Date.now()}`,
        title: form.productName.trim(),
        tagline: form.tagline.trim(),
        description: form.detailedDescription.trim() || form.shortDescription.trim(),
        category: form.category || 'Product',
        creator: currentUser,
        starsCount: 1,
        stage: form.productStatus || form.developmentStage || 'Live',
        tags: [
          form.productType,
          form.category,
          ...form.productTags.slice(0, 3),
        ].filter(Boolean),
        link,
        ventureType: 'product',
        logo: form.logoPreview || undefined,
        coverImage: form.coverPreview || form.mainProductImage || undefined,
        companyEmail: form.contactEmail.trim() || currentUser.email,
        slug,
        orgType: form.productType,
        industry: form.category,
        services: form.features.map((f) => f.name.trim()).filter(Boolean),
        productProfile: { ...form },
      };

      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }

      setIsSubmitting(false);
      onComplete(project);
      onToast?.(`"${project.title}" product page has been created!`);
    }, 450);
  };

  const activeMeta = STEPS[step];
  const ActiveIcon = activeMeta.icon;
  const progressPct = ((step + 1) / STEPS.length) * 100;
  const subcatSuggestions = SUBCATEGORIES_BY_CAT[form.category] || [];
  const featureGroupOptions = ['General', ...form.features.map((f) => f.name.trim()).filter(Boolean)];

  return (
    <div ref={topRef} className="max-w-[940px] mx-auto pb-28 space-y-6 animate-in fade-in duration-200">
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
              Reset Draft
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 hover:border-[#FFC928] transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
            Save Draft
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white tracking-tight">
            Create your product page
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
            <Boxes className="w-3.5 h-3.5" />
            {form.productType || 'Product'}
          </span>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Showcase your product across 8 structured sections — specs and pricing fields adapt automatically to your product type.
        </p>
      </div>

      {/* 8-Step Progress Bar */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-neutral-900 dark:text-white tabular-nums">
            Step {step + 1} of {STEPS.length} — {activeMeta.title}
          </span>
          <span className="text-neutral-500 dark:text-neutral-400 font-medium tabular-nums">
            {completedSteps.size}/{STEPS.length} complete
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
          <div className="h-full rounded-full bg-[#FFC928] transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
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
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#FFF6D6] dark:bg-amber-950/35 border-[#E8B823] dark:border-amber-600/70 text-neutral-950 dark:text-white'
                    : isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-200'
                    : 'bg-neutral-50/70 dark:bg-[#0D1117]/70 border-slate-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-[#FFC928] text-neutral-950'
                      : isDone
                      ? 'bg-emerald-500 text-white'
                      : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {isDone && !isCurrent ? <Check className="w-3 h-3 stroke-[3]" /> : <Icon className="w-3 h-3" />}
                </div>
                <span className="text-[11px] font-semibold truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-3 pt-1">
          <div className="w-10 h-10 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 border border-[#F4DC8C] dark:border-amber-800/50 flex items-center justify-center shrink-0">
            <ActiveIcon className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white leading-tight">{activeMeta.title}</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{activeMeta.subtitle}</p>
          </div>
        </div>

        {/* ============================================================
            STEP 1: PRODUCT OVERVIEW
        ============================================================ */}
        {step === 0 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Basic Product Identity
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Product Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={form.productName}
                    onChange={(e) => update('productName', e.target.value)}
                    placeholder="Enter product name"
                    className={`${inputCls} ${errors.productName ? 'border-rose-400' : ''}`}
                  />
                  {errors.productName && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.productName}</p>}
                </div>

                {/* Product Logo */}
                <div>
                  <label className={labelCls}>Product Logo / Icon <span className="text-rose-500">*</span></label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readSingleImage(f, (src, name) => {
                        setForm((p) => ({ ...p, logoPreview: src, logoFileName: name }));
                        setErrors((p) => { const n = { ...p }; delete n.logoPreview; return n; });
                      });
                    }}
                  />
                  <div
                    onClick={() => logoInputRef.current?.click()}
                    className={`rounded-xl border-2 border-dashed p-4 flex items-center gap-3 cursor-pointer transition-all ${
                      errors.logoPreview
                        ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10'
                        : 'border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] bg-neutral-50/60 dark:bg-[#0D1117]/60'
                    }`}
                  >
                    {form.logoPreview ? (
                      <img src={form.logoPreview} alt="Logo" className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-neutral-700 bg-white shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.logoFileName || 'Upload product logo or icon'}
                      </p>
                      <p className="text-[11px] text-neutral-500">PNG, JPG, SVG · 512 × 512 px</p>
                    </div>
                    {form.logoPreview && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setForm((p) => ({ ...p, logoPreview: '', logoFileName: '' }));
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-500 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {errors.logoPreview && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.logoPreview}</p>}
                </div>

                {/* Product Cover Image */}
                <div>
                  <label className={labelCls}>Product Cover Image</label>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readSingleImage(f, (src, name) => setForm((p) => ({ ...p, coverPreview: src, coverFileName: name })));
                    }}
                  />
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    className="rounded-xl border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-4 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60 transition-all"
                  >
                    {form.coverPreview ? (
                      <img src={form.coverPreview} alt="Cover" className="w-20 h-14 rounded-xl object-cover border border-slate-200 dark:border-neutral-700 shrink-0" />
                    ) : (
                      <div className="w-20 h-14 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.coverFileName || 'Upload cover image'}
                      </p>
                      <p className="text-[11px] text-neutral-500">Recommended: 1600 × 900 px</p>
                    </div>
                    {form.coverPreview && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setForm((p) => ({ ...p, coverPreview: '', coverFileName: '' }));
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-500 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Product Tagline <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) => update('tagline', e.target.value)}
                    placeholder="Describe your product in one catchy sentence"
                    className={`${inputCls} ${errors.tagline ? 'border-rose-400' : ''}`}
                  />
                  {errors.tagline && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.tagline}</p>}
                </div>

                <div className="sm:col-span-2">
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
                    placeholder="Briefly explain what your product does..."
                    className={`${inputCls} resize-none ${errors.shortDescription ? 'border-rose-400' : ''}`}
                  />
                  <p className={helperCls}>Recommended: 150–250 characters</p>
                  {errors.shortDescription && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.shortDescription}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Detailed Product Description <span className="text-rose-500">*</span></label>
                  <div
                    className={`rounded-xl border overflow-hidden ${
                      errors.detailedDescription
                        ? 'border-rose-400'
                        : 'border-slate-200 dark:border-neutral-800 focus-within:ring-2 focus-within:ring-[#FFC928]/60 focus-within:border-[#FFC928]'
                    }`}
                  >
                    <div className="flex items-center gap-1 px-2.5 py-2 bg-neutral-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
                      <button type="button" onClick={() => insertRichFormat('**', '**', 'bold')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><Bold className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => insertRichFormat('*', '*', 'italic')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><Italic className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => insertRichFormat('\n## ', '', 'Heading')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><Heading2 className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => insertRichFormat('\n- ', '', 'Key point')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><List className="w-3.5 h-3.5" /></button>
                      <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">{form.detailedDescription.length} chars</span>
                    </div>
                    <textarea
                      ref={richTextRef}
                      rows={5}
                      value={form.detailedDescription}
                      onChange={(e) => update('detailedDescription', e.target.value)}
                      placeholder="Explain your product, its purpose, benefits, and how it works..."
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y"
                    />
                  </div>
                  {errors.detailedDescription && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.detailedDescription}</p>}
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Classification & Launch Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Product Category <span className="text-rose-500">*</span></label>
                  <select value={form.category} onChange={(e) => update('category', e.target.value)} className={`${inputCls} ${errors.category ? 'border-rose-400' : ''}`}>
                    <option value="">Select category</option>
                    {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.category && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.category}</p>}
                </div>
                <div>
                  <label className={labelCls}>Product Subcategory</label>
                  <input
                    type="text"
                    value={form.subcategory}
                    onChange={(e) => update('subcategory', e.target.value)}
                    list="prod-subcat-list"
                    placeholder="Optional subcategory"
                    className={inputCls}
                  />
                  <datalist id="prod-subcat-list">
                    {subcatSuggestions.map((sc) => <option key={sc} value={sc} />)}
                  </datalist>
                </div>
                <div>
                  <label className={labelCls}>Product Type <span className="text-rose-500">*</span></label>
                  <select value={form.productType} onChange={(e) => update('productType', e.target.value)} className={`${inputCls} ${errors.productType ? 'border-rose-400' : ''}`}>
                    {PRODUCT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {isPhysical && <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1 font-medium">Hardware/physical specs enabled in Step 3.</p>}
                </div>
                <div>
                  <label className={labelCls}>Launch / Product Status <span className="text-rose-500">*</span></label>
                  <select value={form.productStatus} onChange={(e) => update('productStatus', e.target.value)} className={inputCls}>
                    {LAUNCH_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Launch Date</label>
                  <input type="date" value={form.launchDate} onChange={(e) => update('launchDate', e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Product Version</label>
                  <input type="text" value={form.productVersion} onChange={(e) => update('productVersion', e.target.value)} placeholder="e.g. v2.4" className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Supported Languages</label>
                <MultiChipSelect options={LANGUAGES} selected={form.supportedLanguages} onChange={(v) => update('supportedLanguages', v)} />
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: PRODUCT INFORMATION
        ============================================================ */}
        {step === 1 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Problem, Solution & Value Proposition
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>What problem does your product solve? <span className="text-rose-500">*</span></label>
                  <textarea
                    rows={4}
                    value={form.problemStatement}
                    onChange={(e) => update('problemStatement', e.target.value)}
                    placeholder="Describe the main problem your product addresses..."
                    className={`${inputCls} resize-none ${errors.problemStatement ? 'border-rose-400' : ''}`}
                  />
                  {errors.problemStatement && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.problemStatement}</p>}
                </div>
                <div>
                  <label className={labelCls}>How does your product solve this problem? <span className="text-rose-500">*</span></label>
                  <textarea
                    rows={4}
                    value={form.proposedSolution}
                    onChange={(e) => update('proposedSolution', e.target.value)}
                    placeholder="Explain how your product provides a solution..."
                    className={`${inputCls} resize-none ${errors.proposedSolution ? 'border-rose-400' : ''}`}
                  />
                  {errors.proposedSolution && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.proposedSolution}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Key Benefits <span className="text-rose-500">*</span></label>
                  <TagInput
                    values={form.keyBenefits}
                    onChange={(v) => update('keyBenefits', v)}
                    placeholder="Add a key benefit and press Enter (e.g. Saves 10 hrs/week)"
                    suggestions={['Saves time', 'Reduces costs', 'Automates workflows', 'Real-time insights', 'Easy setup']}
                    hasError={Boolean(errors.keyBenefits)}
                  />
                  {errors.keyBenefits && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.keyBenefits}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Unique Selling Proposition (USP)</label>
                  <textarea
                    rows={2}
                    value={form.usp}
                    onChange={(e) => update('usp', e.target.value)}
                    placeholder="What makes your product different from alternatives?"
                    className={`${inputCls} resize-none`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Product Development Stage <span className="text-rose-500">*</span></label>
                  <select value={form.developmentStage} onChange={(e) => update('developmentStage', e.target.value)} className={inputCls}>
                    {DEVELOPMENT_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Main Competitors</label>
                  <TagInput values={form.mainCompetitors} onChange={(v) => update('mainCompetitors', v)} placeholder="Add competitor and press Enter" />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Who is this product for? (Target Customer Type) <span className="text-rose-500">*</span></label>
                  <MultiChipSelect
                    options={CUSTOMER_TYPES}
                    selected={form.targetCustomerTypes}
                    onChange={(v) => update('targetCustomerTypes', v)}
                    hasError={Boolean(errors.targetCustomerTypes)}
                  />
                  {errors.targetCustomerTypes && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.targetCustomerTypes}</p>}
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Primary Use Cases</h3>
                  <p className="text-[11px] text-neutral-500">Add repeatable situations showing how customers use your product</p>
                </div>
                <button
                  type="button"
                  onClick={() => update('primaryUseCases', [...form.primaryUseCases, ''])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Use Case
                </button>
              </div>
              <div className="space-y-2.5">
                {form.primaryUseCases.map((uc, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={uc}
                      onChange={(e) => {
                        const copy = [...form.primaryUseCases];
                        copy[idx] = e.target.value;
                        update('primaryUseCases', copy);
                      }}
                      placeholder={`Use case #${idx + 1} (e.g. Onboarding new enterprise clients in minutes)`}
                      className={inputCls}
                    />
                    {form.primaryUseCases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => update('primaryUseCases', form.primaryUseCases.filter((_, i) => i !== idx))}
                        className="p-2.5 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Positioning & Pain Points
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Competitive Advantages</label>
                  <textarea rows={2} value={form.competitiveAdvantages} onChange={(e) => update('competitiveAdvantages', e.target.value)} placeholder="Speed, cost, exclusive data, UX..." className={`${inputCls} resize-none`} />
                </div>
                <div>
                  <label className={labelCls}>Product Differentiation</label>
                  <textarea rows={2} value={form.productDifferentiation} onChange={(e) => update('productDifferentiation', e.target.value)} placeholder="How is your approach fundamentally different?" className={`${inputCls} resize-none`} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Customer Pain Points</label>
                  <TagInput values={form.customerPainPoints} onChange={(v) => update('customerPainPoints', v)} placeholder="Add pain point and press Enter" suggestions={['Manual spreadsheets', 'High software cost', 'Slow turnaround', 'Fragmented tools']} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: FEATURES & SPECIFICATIONS
        ============================================================ */}
        {step === 2 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Product Features <span className="text-rose-500">*</span></h3>
                  <p className="text-[11px] text-neutral-500">Add multiple product features dynamically with screenshots and availability</p>
                </div>
                <button
                  type="button"
                  onClick={addFeature}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Feature
                </button>
              </div>
              {errors.features && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.features}</p>}

              <div className="space-y-4">
                {form.features.map((feat, idx) => (
                  <div key={feat.id} className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                        Feature #{idx + 1}{feat.name ? ` — ${feat.name}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFeature(feat.id)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        aria-label="Remove feature"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Feature Name *</label>
                        <input
                          type="text"
                          value={feat.name}
                          onChange={(e) => updateFeature(feat.id, { name: e.target.value })}
                          placeholder="e.g. AI-powered analytics"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Feature Availability</label>
                        <select
                          value={feat.availability}
                          onChange={(e) => updateFeature(feat.id, { availability: e.target.value })}
                          className={inputCls}
                        >
                          {FEATURE_AVAILABILITY.map((fa) => <option key={fa} value={fa}>{fa}</option>)}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Feature Description *</label>
                        <textarea
                          rows={2}
                          value={feat.description}
                          onChange={(e) => updateFeature(feat.id, { description: e.target.value })}
                          placeholder="Explain what this feature does..."
                          className={`${inputCls} resize-none`}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Feature Video URL (optional)</label>
                        <input
                          type="url"
                          value={feat.videoUrl}
                          onChange={(e) => updateFeature(feat.id, { videoUrl: e.target.value })}
                          placeholder="https://youtube.com/watch?v=..."
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Feature Screenshot (optional)</label>
                        <label className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-neutral-700 bg-white dark:bg-[#12161D] cursor-pointer hover:border-[#FFC928] text-xs text-neutral-600 dark:text-neutral-300">
                          {feat.imagePreview ? (
                            <img src={feat.imagePreview} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                          ) : (
                            <Upload className="w-4 h-4 text-neutral-400 shrink-0" />
                          )}
                          <span className="truncate flex-1">{feat.imageName || 'Upload image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) readSingleImage(f, (src, name) => updateFeature(feat.id, { imagePreview: src, imageName: name }));
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Physical Product Specs */}
            {isPhysical && (
              <div className={`${cardCls} border-amber-300/80 dark:border-amber-700/60 bg-amber-50/30 dark:bg-amber-950/10`}>
                <div className="flex items-center gap-2 border-b border-amber-200/70 dark:border-amber-800/50 pb-3">
                  <Package className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928]" />
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Physical Product Specifications</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Dimensions & Weight</label>
                    <input type="text" value={form.physicalDimensionsWeight} onChange={(e) => update('physicalDimensionsWeight', e.target.value)} placeholder="e.g. 12 × 8 × 3 cm · 420 g" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Material & Color</label>
                    <input type="text" value={form.physicalMaterialColor} onChange={(e) => update('physicalMaterialColor', e.target.value)} placeholder="e.g. Anodized aluminum · Matte Black" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Model Number / SKU</label>
                    <input type="text" value={form.physicalModelNumber} onChange={(e) => update('physicalModelNumber', e.target.value)} placeholder="e.g. PX-2026-BLK" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Warranty Information</label>
                    <input type="text" value={form.physicalWarranty} onChange={(e) => update('physicalWarranty', e.target.value)} placeholder="e.g. 2-year limited manufacturer warranty" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Power Requirements</label>
                    <input type="text" value={form.physicalPowerRequirements} onChange={(e) => update('physicalPowerRequirements', e.target.value)} placeholder="e.g. USB-C 5V/2A, 4000mAh battery" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Certifications & Compliance</label>
                    <input type="text" value={form.physicalCertifications} onChange={(e) => update('physicalCertifications', e.target.value)} placeholder="e.g. CE, FCC, RoHS, ISO 9001" className={inputCls} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Manufacturing Specifications</label>
                    <textarea rows={2} value={form.physicalManufacturingSpecs} onChange={(e) => update('physicalManufacturingSpecs', e.target.value)} placeholder="Assembly origin, tolerances, packaging specs..." className={`${inputCls} resize-none`} />
                  </div>
                </div>
              </div>
            )}

            {/* Technical Specs */}
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Technical Specifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Technology Stack</label>
                  <TagInput values={form.technologyStack} onChange={(v) => update('technologyStack', v)} placeholder="e.g. React, Python, AWS" suggestions={['React', 'TypeScript', 'Python', 'AWS', 'PostgreSQL', 'OpenAI']} />
                </div>
                <div>
                  <label className={labelCls}>Integrations</label>
                  <TagInput values={form.integrations} onChange={(v) => update('integrations', v)} placeholder="e.g. Stripe, Slack, Google" suggestions={['Stripe', 'Slack', 'Zapier', 'Google Workspace', 'GitHub', 'HubSpot']} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Supported Platforms</label>
                  <MultiChipSelect options={PLATFORMS} selected={form.supportedPlatforms} onChange={(v) => update('supportedPlatforms', v)} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Supported Devices</label>
                  <MultiChipSelect options={DEVICES} selected={form.supportedDevices} onChange={(v) => update('supportedDevices', v)} />
                </div>
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800">
                  <div>
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">API Availability</p>
                    <p className="text-[11px] text-neutral-500">REST, GraphQL, or SDK access?</p>
                  </div>
                  <YesNoToggle value={form.apiAvailable} onChange={(v) => update('apiAvailable', v)} />
                </div>
                <div>
                  <label className={labelCls}>Documentation URL</label>
                  <input type="url" value={form.documentationUrl} onChange={(e) => update('documentationUrl', e.target.value)} placeholder="https://docs.example.com" className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Additional Technical Specifications</label>
                  <textarea rows={2} value={form.technicalSpecs} onChange={(e) => update('technicalSpecs', e.target.value)} placeholder="Architecture, latency, offline support, SLA..." className={`${inputCls} resize-none`} />
                </div>
                <div>
                  <label className={labelCls}>Security Features</label>
                  <textarea rows={2} value={form.securityFeatures} onChange={(e) => update('securityFeatures', e.target.value)} placeholder="SOC 2, E2EE, SSO/SAML, GDPR..." className={`${inputCls} resize-none`} />
                </div>
                <div>
                  <label className={labelCls}>Accessibility Features</label>
                  <textarea rows={2} value={form.accessibilityFeatures} onChange={(e) => update('accessibilityFeatures', e.target.value)} placeholder="Keyboard navigation, screen reader, high contrast..." className={`${inputCls} resize-none`} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 4: MEDIA & DEMONSTRATION
        ============================================================ */}
        {step === 3 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Main Image & Reorderable Gallery
              </h3>

              {/* Main Product Image */}
              <div>
                <label className={labelCls}>Main Product Image <span className="text-rose-500">*</span></label>
                <input
                  ref={mainImgRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) readSingleImage(f, (src, name) => {
                      setForm((p) => ({ ...p, mainProductImage: src, mainProductImageName: name }));
                      setErrors((p) => { const n = { ...p }; delete n.mainProductImage; return n; });
                    });
                  }}
                />
                <div
                  onClick={() => mainImgRef.current?.click()}
                  className={`rounded-xl border-2 border-dashed p-4 flex items-center gap-4 cursor-pointer transition-all ${
                    errors.mainProductImage
                      ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10'
                      : 'border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] bg-neutral-50/60 dark:bg-[#0D1117]/60'
                  }`}
                >
                  {form.mainProductImage ? (
                    <img src={form.mainProductImage} alt="Main product" className="w-28 h-20 rounded-xl object-cover border border-slate-200 dark:border-neutral-700 shrink-0" />
                  ) : (
                    <div className="w-28 h-20 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-6 h-6 text-neutral-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                      {form.mainProductImageName || 'Upload primary hero image'}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">JPG, PNG, WEBP · Shown first across Pitchers discovery</p>
                  </div>
                </div>
                {errors.mainProductImage && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.mainProductImage}</p>}
              </div>

              {/* Multi-image gallery with reorder, primary picker, captions & feature grouping */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Product Image Gallery</p>
                    <p className="text-[11px] text-neutral-500">Recommended 5–10 images · Reorder, set primary, add captions & group by feature</p>
                  </div>
                  <input ref={galleryRef} type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => addGalleryFiles(e.target.files)} />
                  <button
                    type="button"
                    onClick={() => galleryRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Add Images
                  </button>
                </div>

                {form.galleryImages.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {form.galleryImages.map((img, i) => {
                      const isPrimary = form.mainProductImage === img.src;
                      return (
                        <div key={img.id} className="p-3 rounded-xl border border-slate-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-[#0D1117]/60 space-y-2.5">
                          <div className="relative rounded-lg overflow-hidden aspect-video bg-neutral-200 dark:bg-neutral-900">
                            <img src={img.src} alt={img.caption || img.name} className="w-full h-full object-cover" />
                            {isPrimary && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FFC928] text-neutral-950 flex items-center gap-1">
                                <Star className="w-2.5 h-2.5 fill-current" /> Primary
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => moveGalleryItem(i, -1)} disabled={i === 0} className="p-1 rounded-md border border-slate-200 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer" title="Move left"><ChevronLeft className="w-3.5 h-3.5" /></button>
                              <button type="button" onClick={() => moveGalleryItem(i, 1)} disabled={i === form.galleryImages.length - 1} className="p-1 rounded-md border border-slate-200 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer" title="Move right"><ChevronRight className="w-3.5 h-3.5" /></button>
                              {!isPrimary && (
                                <button
                                  type="button"
                                  onClick={() => setForm((p) => ({ ...p, mainProductImage: img.src, mainProductImageName: img.name }))}
                                  className="px-2 py-1 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] cursor-pointer"
                                >
                                  Set Primary
                                </button>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => update('galleryImages', form.galleryImages.filter((g) => g.id !== img.id))}
                              className="p-1 rounded-md text-neutral-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={img.caption}
                            onChange={(e) => update('galleryImages', form.galleryImages.map((g) => (g.id === img.id ? { ...g, caption: e.target.value } : g)))}
                            placeholder="Add image caption..."
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                          />
                          <select
                            value={img.featureGroup}
                            onChange={(e) => update('galleryImages', form.galleryImages.map((g) => (g.id === img.id ? { ...g, featureGroup: e.target.value } : g)))}
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800"
                          >
                            {featureGroupOptions.map((opt) => <option key={opt} value={opt}>Gallery: {opt}</option>)}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928]" /> Videos, Demo & Screenshots
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Product Demo Video URL</label>
                  <input type="url" value={form.demoVideoUrl} onChange={(e) => update('demoVideoUrl', e.target.value)} placeholder="Paste YouTube / Vimeo / video URL" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Product Walkthrough URL</label>
                  <input type="url" value={form.walkthroughVideoUrl} onChange={(e) => update('walkthroughVideoUrl', e.target.value)} placeholder="Paste walkthrough video URL" className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Interactive Demo / Preview URL</label>
                  <input type="url" value={form.interactiveDemoUrl} onChange={(e) => update('interactiveDemoUrl', e.target.value)} placeholder="https://demo.example.com" className={inputCls} />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Product Screenshots ({form.screenshots.length})</label>
                  <input
                    ref={screenshotsRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const files = e.target.files;
                      if (!files) return;
                      Array.from(files).forEach((f) =>
                        readSingleImage(f, (src, name) =>
                          setForm((p) => ({ ...p, screenshots: [...p.screenshots, { id: makeId('ss'), src, name }] }))
                        )
                      );
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => screenshotsRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] cursor-pointer"
                  >
                    + Upload Screenshots
                  </button>
                </div>
                {form.screenshots.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {form.screenshots.map((ss) => (
                      <div key={ss.id} className="relative rounded-lg overflow-hidden aspect-video border border-slate-200 dark:border-neutral-800 group">
                        <img src={ss.src} alt={ss.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => update('screenshots', form.screenshots.filter((x) => x.id !== ss.id))}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Additional Media & Documents
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(
                  [
                    { key: 'infographicFile', label: 'Product Infographic', accept: 'image/*,.pdf', hint: 'PNG, JPG, PDF' },
                    { key: 'brochureFile', label: 'Product Brochure', accept: '.pdf', hint: 'PDF' },
                    { key: 'catalogueFile', label: 'Product Catalogue', accept: '.pdf', hint: 'PDF' },
                    { key: 'caseStudyFile', label: 'Product Case Study', accept: '.pdf,.doc,.docx', hint: 'PDF, DOC' },
                  ] as const
                ).map((item) => {
                  const meta = form[item.key];
                  return (
                    <label key={item.key} className="rounded-xl border border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-3.5 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60">
                      <FileText className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">{meta ? meta.name : item.label}</p>
                        <p className="text-[11px] text-neutral-500">{meta ? formatFileSize(meta.size) : item.hint}</p>
                      </div>
                      <input
                        type="file"
                        accept={item.accept}
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) update(item.key, { name: f.name, size: f.size, type: f.type });
                        }}
                      />
                      {meta && (
                        <button type="button" onClick={(e) => { e.preventDefault(); update(item.key, null); }} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 5: PRICING & AVAILABILITY
        ============================================================ */}
        {step === 4 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Pricing Model
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Pricing Model <span className="text-rose-500">*</span></label>
                  <select value={form.pricingModel} onChange={(e) => update('pricingModel', e.target.value)} className={inputCls}>
                    {PRICING_MODELS.map((pm) => <option key={pm} value={pm}>{pm}</option>)}
                  </select>
                </div>

                {!isFree && form.pricingModel !== 'Custom / Enterprise' && (
                  <>
                    <div>
                      <label className={labelCls}>Starting Price <span className="text-rose-500">*</span></label>
                      <div className="flex gap-1.5">
                        <select value={form.currency} onChange={(e) => update('currency', e.target.value)} className="px-2 py-2.5 rounded-xl bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-neutral-800 text-xs font-bold">
                          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input type="text" value={form.startingPrice} onChange={(e) => update('startingPrice', e.target.value)} placeholder="0.00" className={`${inputCls} tabular-nums ${errors.startingPrice ? 'border-rose-400' : ''}`} />
                      </div>
                      {errors.startingPrice && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.startingPrice}</p>}
                    </div>

                    <div>
                      <label className={labelCls}>Billing Frequency</label>
                      <select value={form.billingFrequency} onChange={(e) => update('billingFrequency', e.target.value)} className={inputCls}>
                        {BILLING_FREQUENCIES.map((bf) => <option key={bf} value={bf}>{bf}</option>)}
                      </select>
                    </div>
                  </>
                )}
              </div>

              {!isFree && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Free Trial Available?</p>
                      <YesNoToggle value={form.hasFreeTrial} onChange={(v) => update('hasFreeTrial', v)} />
                    </div>
                    {form.hasFreeTrial === 'yes' && (
                      <div className="flex gap-2">
                        <input type="number" min={1} value={form.trialDurationValue} onChange={(e) => update('trialDurationValue', e.target.value)} placeholder="14" className={`${inputCls} tabular-nums`} />
                        <select value={form.trialDurationUnit} onChange={(e) => update('trialDurationUnit', e.target.value)} className="px-3 py-2 rounded-xl bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-xs font-semibold">
                          <option value="days">Days</option>
                          <option value="weeks">Weeks</option>
                          <option value="months">Months</option>
                        </select>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className={labelCls}>Discount / Launch Offer</label>
                    <input type="text" value={form.discountOffers} onChange={(e) => update('discountOffers', e.target.value)} placeholder="e.g. 20% off annual plans / Early bird deal" className={inputCls} />
                  </div>
                </div>
              )}
            </div>

            {/* Repeatable Pricing Plans */}
            {isSubscriptionLike && (
              <div className={cardCls}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-neutral-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Pricing Plans (Repeatable Cards)</h3>
                    <p className="text-[11px] text-neutral-500">Add tiers like Starter, Pro, or Enterprise</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {form.pricingPlans.length === 0 && (
                      <button type="button" onClick={() => addPricingPlan(true)} className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] cursor-pointer">
                        + Insert Example Pro Plan
                      </button>
                    )}
                    <button type="button" onClick={() => addPricingPlan(false)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> Add Plan
                    </button>
                  </div>
                </div>

                {form.pricingPlans.length > 0 && (
                  <div className="space-y-4">
                    {form.pricingPlans.map((plan) => (
                      <div key={plan.id} className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer">
                            <input type="checkbox" checked={plan.isPopular} onChange={(e) => updatePricingPlan(plan.id, { isPopular: e.target.checked })} className="accent-[#FFC928]" />
                            Mark as Popular
                          </label>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer">
                              <input type="checkbox" checked={plan.hasFreeTrial} onChange={(e) => updatePricingPlan(plan.id, { hasFreeTrial: e.target.checked })} className="accent-[#FFC928]" />
                              Free trial
                            </label>
                            <button type="button" onClick={() => removePricingPlan(plan.id)} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input type="text" value={plan.name} onChange={(e) => updatePricingPlan(plan.id, { name: e.target.value })} placeholder="Plan name (e.g. Pro Plan)" className={inputCls} />
                          <input type="text" value={plan.price} onChange={(e) => updatePricingPlan(plan.id, { price: e.target.value })} placeholder={`Price (${form.currency}) e.g. 29`} className={`${inputCls} tabular-nums`} />
                          <select value={plan.billingFrequency} onChange={(e) => updatePricingPlan(plan.id, { billingFrequency: e.target.value })} className={inputCls}>
                            {BILLING_FREQUENCIES.map((bf) => <option key={bf} value={bf}>{bf}</option>)}
                          </select>
                        </div>
                        <input type="text" value={plan.description} onChange={(e) => updatePricingPlan(plan.id, { description: e.target.value })} placeholder="Plan description..." className={inputCls} />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={planFeatureDraft[plan.id] || ''}
                            onChange={(e) => setPlanFeatureDraft((p) => ({ ...p, [plan.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const v = (planFeatureDraft[plan.id] || '').trim();
                                if (v) {
                                  updatePricingPlan(plan.id, { includedFeatures: [...plan.includedFeatures, v] });
                                  setPlanFeatureDraft((p) => ({ ...p, [plan.id]: '' }));
                                }
                              }
                            }}
                            placeholder="Add included feature & press Enter"
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const v = (planFeatureDraft[plan.id] || '').trim();
                              if (v) {
                                updatePricingPlan(plan.id, { includedFeatures: [...plan.includedFeatures, v] });
                                setPlanFeatureDraft((p) => ({ ...p, [plan.id]: '' }));
                              }
                            }}
                            className="px-3 rounded-xl text-xs font-bold bg-neutral-200 dark:bg-neutral-800 cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                        {plan.includedFeatures.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {plan.includedFeatures.map((pf, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
                                <Check className="w-3 h-3" /> {pf}
                                <button type="button" onClick={() => updatePricingPlan(plan.id, { includedFeatures: plan.includedFeatures.filter((_, i) => i !== idx) })} className="ml-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input type="text" value={plan.usageLimitations} onChange={(e) => updatePricingPlan(plan.id, { usageLimitations: e.target.value })} placeholder="Usage limits (optional)" className={inputCls} />
                          <input type="text" value={plan.ctaLabel} onChange={(e) => updatePricingPlan(plan.id, { ctaLabel: e.target.value })} placeholder="CTA label (e.g. Subscribe)" className={inputCls} />
                          <input type="url" value={plan.purchaseUrl} onChange={(e) => updatePricingPlan(plan.id, { purchaseUrl: e.target.value })} placeholder="Purchase URL" className={inputCls} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Availability & Purchase Options
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Product Availability <span className="text-rose-500">*</span></label>
                  <select value={form.productAvailability} onChange={(e) => update('productAvailability', e.target.value)} className={inputCls}>
                    {AVAILABILITY_OPTIONS.map((ao) => <option key={ao} value={ao}>{ao}</option>)}
                  </select>
                </div>
                {isPhysical && (
                  <div>
                    <label className={labelCls}>Stock Quantity</label>
                    <input type="number" min={0} value={form.stockQuantity} onChange={(e) => update('stockQuantity', e.target.value)} placeholder="e.g. 500" className={`${inputCls} tabular-nums`} />
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Pre-order Availability</p>
                  <YesNoToggle value={form.preOrderAvailable} onChange={(v) => update('preOrderAvailable', v)} />
                </div>
                <div>
                  <label className={labelCls}>Purchase / Checkout URL</label>
                  <input type="url" value={form.purchaseUrl} onChange={(e) => update('purchaseUrl', e.target.value)} placeholder="https://example.com/buy" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Download URL</label>
                  <input type="url" value={form.downloadUrl} onChange={(e) => update('downloadUrl', e.target.value)} placeholder="https://example.com/download" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Free Trial / Signup URL</label>
                  <input type="url" value={form.signupTrialUrl} onChange={(e) => update('signupTrialUrl', e.target.value)} placeholder="https://example.com/signup" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Refund Policy (text or URL)</label>
                  <input type="text" value={form.refundPolicy} onChange={(e) => update('refundPolicy', e.target.value)} placeholder="e.g. 30-day money-back guarantee" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Warranty Information</label>
                  <input type="text" value={form.warrantyInfo} onChange={(e) => update('warrantyInfo', e.target.value)} placeholder="e.g. 1-year warranty / SLA" className={inputCls} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 6: TARGET MARKET & BUSINESS DETAILS
        ============================================================ */}
        {step === 5 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Audience & Geography
              </h3>
              <div>
                <label className={labelCls}>Target Audience <span className="text-rose-500">*</span></label>
                <MultiChipSelect options={CUSTOMER_TYPES} selected={form.targetAudience} onChange={(v) => update('targetAudience', v)} hasError={Boolean(errors.targetAudience)} />
                {errors.targetAudience && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.targetAudience}</p>}
              </div>
              <div>
                <label className={labelCls}>Target Industries</label>
                <MultiChipSelect options={INDUSTRIES} selected={form.targetIndustries} onChange={(v) => update('targetIndustries', v)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Geographical Availability <span className="text-rose-500">*</span></label>
                  <select value={form.geographicalAvailability} onChange={(e) => update('geographicalAvailability', e.target.value)} className={inputCls}>
                    {GEO_AVAILABILITY.map((ga) => <option key={ga} value={ga}>{ga}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Primary Market</label>
                  <input type="text" value={form.primaryMarket} onChange={(e) => update('primaryMarket', e.target.value)} placeholder="e.g. North America, Europe, South Asia" className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Available Countries</label>
                  <TagInput values={form.availableCountries} onChange={(v) => update('availableCountries', v)} placeholder="Add country and press Enter" suggestions={['United States', 'United Kingdom', 'Pakistan', 'Canada', 'UAE', 'Germany']} />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Support, Access & Compliance
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Customer Support Availability</label>
                  <select value={form.customerSupportAvailability} onChange={(e) => update('customerSupportAvailability', e.target.value)} className={inputCls}>
                    {SUPPORT_AVAILABILITY.map((sa) => <option key={sa} value={sa}>{sa}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Product Accessibility</label>
                  <select value={form.productAccessibility} onChange={(e) => update('productAccessibility', e.target.value)} className={inputCls}>
                    {ACCESSIBILITY_OPTIONS.map((ao) => <option key={ao} value={ao}>{ao}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Age Restrictions</label>
                  <select value={form.ageRestrictions} onChange={(e) => update('ageRestrictions', e.target.value)} className={inputCls}>
                    {AGE_RESTRICTIONS.map((ar) => <option key={ar} value={ar}>{ar}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Accessibility Compliance</label>
                  <TagInput values={form.accessibilityCompliance} onChange={(v) => update('accessibilityCompliance', v)} placeholder="e.g. WCAG 2.1 AA, ADA" suggestions={['WCAG 2.1 AA', 'ADA', 'Section 508']} />
                </div>
                <div>
                  <label className={labelCls}>Industry Certifications</label>
                  <TagInput values={form.industryCertifications} onChange={(v) => update('industryCertifications', v)} placeholder="e.g. SOC 2, ISO 27001, HIPAA" suggestions={['SOC 2', 'ISO 27001', 'GDPR', 'HIPAA', 'PCI-DSS']} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 7: LINKS & CONTACT INFORMATION
        ============================================================ */}
        {step === 6 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Product & Store Links
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Official Product Website</label>
                  <input type="url" value={form.officialWebsite} onChange={(e) => update('officialWebsite', e.target.value)} placeholder="https://www.example.com" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Product Landing Page</label>
                  <input type="url" value={form.landingPageUrl} onChange={(e) => update('landingPageUrl', e.target.value)} placeholder="https://www.example.com/product" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>
                    Apple App Store URL {isMobileApp && <span className="text-[10px] font-bold text-[#B87A00] dark:text-[#FFC928] ml-1">(Mobile)</span>}
                  </label>
                  <input type="url" value={form.appStoreUrl} onChange={(e) => update('appStoreUrl', e.target.value)} placeholder="https://apps.apple.com/..." className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>
                    Google Play Store URL {isMobileApp && <span className="text-[10px] font-bold text-[#B87A00] dark:text-[#FFC928] ml-1">(Mobile)</span>}
                  </label>
                  <input type="url" value={form.googlePlayUrl} onChange={(e) => update('googlePlayUrl', e.target.value)} placeholder="https://play.google.com/store/apps/..." className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Documentation URL</label>
                  <input type="url" value={form.documentationUrl} onChange={(e) => update('documentationUrl', e.target.value)} placeholder="https://docs.example.com" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>API Documentation URL</label>
                  <input type="url" value={form.apiDocsUrl} onChange={(e) => update('apiDocsUrl', e.target.value)} placeholder="https://api.example.com/docs" className={inputCls} />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Social Media Links</h3>
                <button
                  type="button"
                  onClick={() => update('otherSocialLinks', [...form.otherSocialLinks, { id: makeId('soc'), platform: 'X / Twitter', url: '' }])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Social Link
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>LinkedIn</label>
                  <div className="relative">
                    <Linkedin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="url" value={form.linkedinUrl} onChange={(e) => update('linkedinUrl', e.target.value)} placeholder="LinkedIn URL" className={`${inputCls} pl-9`} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Instagram</label>
                  <div className="relative">
                    <Instagram className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="url" value={form.instagramUrl} onChange={(e) => update('instagramUrl', e.target.value)} placeholder="Instagram URL" className={`${inputCls} pl-9`} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>YouTube</label>
                  <div className="relative">
                    <Youtube className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="url" value={form.youtubeUrl} onChange={(e) => update('youtubeUrl', e.target.value)} placeholder="YouTube URL" className={`${inputCls} pl-9`} />
                  </div>
                </div>
              </div>
              {form.otherSocialLinks.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  {form.otherSocialLinks.map((soc) => (
                    <div key={soc.id} className="flex gap-2">
                      <input type="text" value={soc.platform} onChange={(e) => update('otherSocialLinks', form.otherSocialLinks.map((x) => (x.id === soc.id ? { ...x, platform: e.target.value } : x)))} placeholder="Platform" className="w-36 px-3 py-2 rounded-xl bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-neutral-800 text-xs font-semibold" />
                      <input type="url" value={soc.url} onChange={(e) => update('otherSocialLinks', form.otherSocialLinks.map((x) => (x.id === soc.id ? { ...x, url: e.target.value } : x)))} placeholder="https://..." className={inputCls} />
                      <button type="button" onClick={() => update('otherSocialLinks', form.otherSocialLinks.filter((x) => x.id !== soc.id))} className="p-2 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Contact Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="email" value={form.contactEmail} onChange={(e) => update('contactEmail', e.target.value)} placeholder="support@example.com" className={`${inputCls} pl-9 ${errors.contactEmail ? 'border-rose-400' : ''}`} />
                  </div>
                  {errors.contactEmail && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.contactEmail}</p>}
                </div>
                <div>
                  <label className={labelCls}>Contact Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="tel" value={form.contactNumber} onChange={(e) => update('contactNumber', e.target.value)} placeholder="+1 000 000 0000" className={`${inputCls} pl-9`} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Support URL</label>
                  <input type="url" value={form.supportUrl} onChange={(e) => update('supportUrl', e.target.value)} placeholder="https://example.com/support" className={inputCls} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 8: DISCOVERY & ENGAGEMENT SETTINGS
        ============================================================ */}
        {step === 7 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Discovery & Searchability
              </h3>
              <div>
                <label className={labelCls}>Product Tags</label>
                <TagInput
                  values={form.productTags}
                  onChange={(v) => update('productTags', v)}
                  placeholder="e.g. AI, productivity, automation, SaaS"
                  suggestions={['AI', 'productivity', 'automation', 'SaaS', 'design', 'no-code']}
                />
                <p className={helperCls}>Add multiple searchable tags to boost product discovery on Pitchers.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {(
                  [
                    { key: 'featuredProduct', label: 'Featured Product', desc: 'Highlight this product on your company showcase.' },
                    { key: 'allowReviews', label: 'Allow Public Reviews', desc: 'Let users rate and review this product.' },
                    { key: 'allowQA', label: 'Allow Questions & Answers', desc: 'Enable a community Q&A section.' },
                    { key: 'allowDirectInquiries', label: 'Allow Direct Inquiries', desc: 'Let interested customers message your team.' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-neutral-900 dark:text-white">{item.label}</p>
                      <p className="text-[11px] text-neutral-500 mt-0.5">{item.desc}</p>
                    </div>
                    <YesNoToggle value={form[item.key]} onChange={(v) => update(item.key, v)} />
                  </div>
                ))}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Product Visibility
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'public', label: 'Public', desc: 'Everyone can view', icon: Eye },
                    { id: 'followers', label: 'Followers Only', desc: 'Followers & connections only', icon: Users },
                    { id: 'private', label: 'Private', desc: 'Only company members', icon: Lock },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = form.visibility === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => update('visibility', opt.id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        active
                          ? 'bg-[#FFF6D6] dark:bg-amber-950/35 border-[#E8B823] dark:border-amber-600'
                          : 'bg-neutral-50/60 dark:bg-[#0D1117]/60 border-slate-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-[#FFC928] text-neutral-950' : 'bg-white dark:bg-neutral-800 text-neutral-500'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-neutral-900 dark:text-white">{opt.label}</p>
                        <p className="text-[11px] text-neutral-500 mt-0.5">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Authorization */}
            <div className={`rounded-2xl border p-4 sm:p-5 ${errors.isAuthorized ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10' : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D]'}`}>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAuthorized}
                  onChange={(e) => update('isAuthorized', e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#FFC928] cursor-pointer"
                />
                <div className="space-y-0.5">
                  <span className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Authorization & Publishing Terms
                  </span>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    I confirm I have permission to list this product and that all details, media, and pricing information are accurate.
                  </p>
                </div>
              </label>
              {errors.isAuthorized && <p className={`${errorCls} ml-7`}><AlertCircle className="w-3 h-3" />{errors.isAuthorized}</p>}
            </div>
          </div>
        )}

        {/* Sticky Footer Controls */}
        <div className="sticky bottom-3 z-20 bg-white/95 dark:bg-[#12161D]/95 backdrop-blur-md border border-slate-200 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
          {step > 0 ? (
            <button type="button" onClick={handlePrev} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
          ) : (
            <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
              Cancel
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            {completedSteps.has(step) ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Step {step + 1} ready
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" /> Complete required fields marked *
              </span>
            )}
          </div>

          {step < STEPS.length - 1 ? (
            <button type="button" onClick={handleNext} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs cursor-pointer">
              <span>Next: {STEPS[step + 1].label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#FFC928] hover:bg-[#F0BC1F] disabled:opacity-60 text-neutral-950 shadow-xs cursor-pointer">
              <Boxes className="w-4 h-4" />
              <span>{isSubmitting ? 'Publishing Product...' : 'Create Product Page'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
