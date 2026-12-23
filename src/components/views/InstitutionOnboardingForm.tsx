import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  MapPin,
  Building2,
  CalendarRange,
  Users,
  Sparkles,
  Image as ImageIcon,
  Mail,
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
  FileText,
  Phone,
  Globe,
  Linkedin,
  Instagram,
  Youtube,
  Video,
  Award,
  UserPlus,
  Layers,
  Archive,
} from 'lucide-react';
import { Project, User } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';

const DRAFT_KEY = 'pitchers_institution_form_draft_v1';

interface UploadedFileMeta {
  name: string;
  size: number;
  type: string;
}

interface CampusLocation {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
}

interface ProgramEntry {
  id: string;
  name: string;
  type: string;
  description: string;
  bannerPreview: string;
  bannerName: string;
  startDate: string;
  endDate: string;
  duration: string;
  eligibility: string;
  deadline: string;
  mode: 'Online' | 'Offline' | 'Hybrid';
  seats: string;
  benefits: string[];
  grantsAvailable: string;
  applicationUrl: string;
  status: 'Published' | 'Draft' | 'Archived';
}

interface MemberEntry {
  id: string;
  memberGroup: string;
  linkedUserId: string;
  name: string;
  designation: string;
  avatar: string;
  linkedin: string;
  bio: string;
  expertise: string[];
}

interface GalleryItem {
  id: string;
  src: string;
  name: string;
  category: 'Campus' | 'Events' | 'Labs & Offices' | 'General';
}

interface InstitutionFormState {
  // 1. Institution Overview
  institutionType: string;
  institutionName: string;
  logoPreview: string;
  logoFileName: string;
  coverPreview: string;
  coverFileName: string;
  tagline: string;
  shortDescription: string;
  detailedAbout: string;
  yearEstablished: string;
  institutionStatus: string;
  accreditationStatus: string;
  officialWebsite: string;
  missionStatement: string;
  visionStatement: string;
  coreValues: string[];

  // 2. Institution Information & Location
  institutionCategory: string;
  legalName: string;
  registrationNumber: string;
  accreditationBody: string;
  accreditationCertificate: UploadedFileMeta | null;
  hqStreet: string;
  hqCity: string;
  hqState: string;
  hqCountry: string;
  hqPostalCode: string;
  otherLocations: CampusLocation[];
  institutionEmail: string;
  contactNumber: string;
  operatingHours: string;
  linkedinUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  otherSocialUrl: string;

  // 3. Profile & Capabilities (Dynamic)
  // University / College / Research
  universityType: string;
  studentPopulation: string;
  facultyPopulation: string;
  departmentCount: string;
  academicPrograms: string[];
  academicDisciplines: string[];
  researchAreas: string[];
  researchCenters: string[];
  campusFacilities: string[];
  internationalPartnerships: string;
  entrepreneurshipSupport: 'yes' | 'no';
  startupClubs: string[];
  // Incubator / Accelerator / Innovation Hub
  incubatorType: string;
  focusIndustries: string[];
  totalStartupsIncubated: string;
  activeStartups: string;
  graduatedStartups: string;
  totalCohorts: string;
  incubationDuration: string;
  mentorshipSupport: 'yes' | 'no';
  fundingSupport: 'yes' | 'no';
  workspaceAvailability: 'yes' | 'no';
  legalAccountingSupport: 'yes' | 'no';
  investorConnections: 'yes' | 'no';
  takesEquity: 'yes' | 'no' | 'depends';
  equityDetails: string;
  applicationStatus: string;
  incubatorApplicationUrl: string;

  // 4. Programs & Opportunities
  programs: ProgramEntry[];

  // 5. Mentors, Faculty & Leadership
  headUserId: string;
  headName: string;
  headDesignation: string;
  headAvatar: string;
  headBio: string;
  headLinkedin: string;
  headExpertise: string[];
  members: MemberEntry[];

  // 6. Startup & Innovation Ecosystem
  associatedStartups: string[];
  totalStartupsSupported: string;
  studentEntrepreneurs: string;
  researchProjectsCount: string;
  startupSuccessStories: string;
  alumniEntrepreneurs: string[];
  innovationLabs: string[];
  hasMakerSpace: 'yes' | 'no';
  makerSpaceDetails: string;
  industryPartners: string[];
  corporatePartners: string[];
  achievements: string[];
  awards: string[];
  patentsCount: string;
  publicationsLink: string;

  // 7. Gallery, Media & Resources
  galleryImages: GalleryItem[];
  introVideoUrl: string;
  virtualTourUrl: string;
  brochureFile: UploadedFileMeta | null;
  prospectusFile: UploadedFileMeta | null;
  annualReportFile: UploadedFileMeta | null;
  researchPubFile: UploadedFileMeta | null;
  otherResources: Array<{ id: string; title: string; url: string }>;

  // 8. Contact, Admissions & Registration
  primaryContactName: string;
  primaryContactDesignation: string;
  publicContactEmail: string;
  admissionsEmail: string;
  publicContactNumber: string;
  admissionsUrl: string;
  programApplicationUrl: string;
  contactFormUrl: string;
  allowDirectMessages: 'yes' | 'no';
  allowPartnershipEnquiries: 'yes' | 'no';
  allowStartupApplications: 'yes' | 'no';
  preferredContactMethod: string;
  isAuthorized: boolean;
}

const STEPS = [
  { id: 0, key: 'overview', label: 'Overview', title: 'Institution Overview', subtitle: 'Public identity, logo, story, and values', icon: GraduationCap },
  { id: 1, key: 'location', label: 'Location', title: 'Information & Location', subtitle: 'Legal details, campuses, and socials', icon: MapPin },
  { id: 2, key: 'capabilities', label: 'Capabilities', title: 'Profile & Capabilities', subtitle: 'Dynamic profile tailored to institution type', icon: Building2 },
  { id: 3, key: 'programs', label: 'Programs', title: 'Programs & Opportunities', subtitle: 'Cohorts, degrees, fellowships, and launchpads', icon: CalendarRange },
  { id: 4, key: 'people', label: 'People', title: 'Mentors, Faculty & Leadership', subtitle: 'Directors, professors, advisors, and mentors', icon: Users },
  { id: 5, key: 'ecosystem', label: 'Ecosystem', title: 'Startup & Innovation Ecosystem', subtitle: 'Associated startups, labs, partners, and awards', icon: Award },
  { id: 6, key: 'media', label: 'Media', title: 'Gallery, Media & Resources', subtitle: 'Campus photos, virtual tour, and reports', icon: ImageIcon },
  { id: 7, key: 'contact', label: 'Contact', title: 'Contact & Admissions', subtitle: 'Public enquiries, admissions, and toggles', icon: Mail },
] as const;

const INSTITUTION_TYPES = [
  'University / College',
  'Incubator',
  'Startup Accelerator',
  'Research Institution',
  'Innovation Hub',
  'Other Institution',
];

const INSTITUTION_STATUSES = ['Active & Operating', 'Accepting Applications', 'Under Accreditation', 'New / Expanding', 'Upcoming Launch'];
const ACCREDITATION_STATUSES = ['Fully Accredited', 'Internationally Recognized', 'Provisional Accreditation', 'Pending Review', 'Not Applicable'];
const INSTITUTION_CATEGORIES = ['Public / Government', 'Private', 'Non-Profit', 'Semi-Government', 'Corporate-Backed', 'International Consortium'];
const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Pakistan', 'India', 'United Arab Emirates',
  'Saudi Arabia', 'Germany', 'France', 'Netherlands', 'Singapore', 'Australia',
  'Sweden', 'Switzerland', 'Spain', 'Japan', 'South Korea', 'Malaysia', 'Turkey', 'Egypt',
];

const UNIVERSITY_TYPES = ['Public Research University', 'Private University', 'Liberal Arts College', 'Technical / STEM Institute', 'Community College', 'Coding Bootcamp / Academy', 'Vocational Institute'];
const ACADEMIC_PROGRAMS = ['Undergraduate (Bachelor’s)', 'Graduate (Master’s)', 'Doctoral (PhD)', 'Diplomas & Certificates', 'Executive Education', 'Bootcamps & Short Courses', 'Online Degrees', 'Post-Doctoral Fellowships'];
const CAMPUS_FACILITIES = ['Research Laboratories', 'Digital Library', 'Startup Incubator / Hub', 'Maker Space / Fab Lab', 'Auditorium & Events Hall', 'Co-working Spaces', 'Student Housing', 'Sports Complex', 'Health Center', 'Innovation Studios'];

const INCUBATOR_TYPES = ['University-Backed Incubator', 'Corporate Accelerator', 'Independent Venture Studio', 'Government Innovation Hub', 'Seed Accelerator', 'Non-Profit Incubator', 'Hybrid Incubator & Fund'];
const FOCUS_INDUSTRIES = ['AI & Machine Learning', 'FinTech', 'HealthTech', 'Climate Tech', 'EdTech', 'SaaS & Enterprise', 'E-Commerce', 'AgriTech', 'Biotech', 'Web3 & Blockchain', 'Hardware & IoT', 'Sector-Agnostic'];
const INCUBATION_DURATIONS = ['4–8 weeks', '10–12 weeks', '3–6 months', '6–12 months', '12+ months', 'Flexible / Rolling'];
const APPLICATION_STATUSES = ['Open — Accepting Applications', 'Rolling Admissions', 'Opening Soon', 'Closed for Current Cohort', 'Invite Only'];

const PROGRAM_TYPES = ['Startup Incubator Cohort', 'Accelerator Program', 'Degree / Academic Program', 'Fellowship', 'Hackathon / Challenge', 'Research Grant', 'Bootcamp / Workshop', 'Mentorship Track'];
const MEMBER_GROUPS = ['Leadership Team', 'Faculty Member', 'Professor', 'Program Director', 'Incubation Manager', 'Startup Mentor', 'Industry Expert', 'Advisor', 'Board Member', 'Administrator'];
const CONTACT_METHODS = ['Pitchers Direct Message', 'Public Email', 'Admissions Email', 'Phone Call', 'Online Contact Form'];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 160 }, (_, i) => String(CURRENT_YEAR - i));

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function createInitialState(currentUser: User): InstitutionFormState {
  const email = currentUser.email && currentUser.email !== '—' ? currentUser.email : '';
  return {
    institutionType: 'University / College',
    institutionName: '',
    logoPreview: '',
    logoFileName: '',
    coverPreview: '',
    coverFileName: '',
    tagline: '',
    shortDescription: '',
    detailedAbout: '',
    yearEstablished: '2000',
    institutionStatus: 'Active & Operating',
    accreditationStatus: 'Fully Accredited',
    officialWebsite: '',
    missionStatement: '',
    visionStatement: '',
    coreValues: [],

    institutionCategory: 'Private',
    legalName: '',
    registrationNumber: '',
    accreditationBody: '',
    accreditationCertificate: null,
    hqStreet: '',
    hqCity: '',
    hqState: '',
    hqCountry: 'United States',
    hqPostalCode: '',
    otherLocations: [],
    institutionEmail: email,
    contactNumber: '',
    operatingHours: 'Monday–Friday, 9:00 AM–5:00 PM',
    linkedinUrl: '',
    instagramUrl: '',
    facebookUrl: '',
    youtubeUrl: '',
    otherSocialUrl: '',

    universityType: 'Private University',
    studentPopulation: '',
    facultyPopulation: '',
    departmentCount: '',
    academicPrograms: [],
    academicDisciplines: [],
    researchAreas: [],
    researchCenters: [],
    campusFacilities: [],
    internationalPartnerships: '',
    entrepreneurshipSupport: 'yes',
    startupClubs: [],

    incubatorType: 'University-Backed Incubator',
    focusIndustries: [],
    totalStartupsIncubated: '',
    activeStartups: '',
    graduatedStartups: '',
    totalCohorts: '',
    incubationDuration: '3–6 months',
    mentorshipSupport: 'yes',
    fundingSupport: 'no',
    workspaceAvailability: 'yes',
    legalAccountingSupport: 'no',
    investorConnections: 'yes',
    takesEquity: 'no',
    equityDetails: '',
    applicationStatus: 'Open — Accepting Applications',
    incubatorApplicationUrl: '',

    programs: [],

    headUserId: currentUser.id,
    headName: currentUser.name,
    headDesignation: 'Director / Vice Chancellor',
    headAvatar: currentUser.avatar,
    headBio: currentUser.bio || '',
    headLinkedin: '',
    headExpertise: [],
    members: [],

    associatedStartups: [],
    totalStartupsSupported: '',
    studentEntrepreneurs: '',
    researchProjectsCount: '',
    startupSuccessStories: '',
    alumniEntrepreneurs: [],
    innovationLabs: [],
    hasMakerSpace: 'no',
    makerSpaceDetails: '',
    industryPartners: [],
    corporatePartners: [],
    achievements: [],
    awards: [],
    patentsCount: '',
    publicationsLink: '',

    galleryImages: [],
    introVideoUrl: '',
    virtualTourUrl: '',
    brochureFile: null,
    prospectusFile: null,
    annualReportFile: null,
    researchPubFile: null,
    otherResources: [],

    primaryContactName: currentUser.name,
    primaryContactDesignation: 'Admissions & Partnerships Lead',
    publicContactEmail: email,
    admissionsEmail: '',
    publicContactNumber: '',
    admissionsUrl: '',
    programApplicationUrl: '',
    contactFormUrl: '',
    allowDirectMessages: 'yes',
    allowPartnershipEnquiries: 'yes',
    allowStartupApplications: 'yes',
    preferredContactMethod: 'Public Email',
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
          <Plus className="w-3.5 h-3.5" /> Add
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
              <button type="button" onClick={() => onChange(values.filter((v) => v !== item))} className="hover:text-neutral-950 dark:hover:text-white cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Quick add:</span>
          {suggestions.filter((s) => !values.includes(s)).slice(0, 6).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="text-[11px] px-2 py-0.5 rounded-md border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-[#FFC928] hover:text-neutral-900 dark:hover:text-white cursor-pointer"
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
          value === opt ? 'bg-[#FFC928] text-neutral-950 shadow-2xs' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
        }`}
      >
        {opt}
      </button>
    ))}
  </div>
);

interface InstitutionOnboardingFormProps {
  currentUser: User;
  allProjects?: Project[];
  onBack: () => void;
  onComplete: (project: Project) => void;
  onToast?: (msg: string) => void;
}

export const InstitutionOnboardingForm: React.FC<InstitutionOnboardingFormProps> = ({
  currentUser,
  allProjects = [],
  onBack,
  onComplete,
  onToast,
}) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<InstitutionFormState>(() => createInitialState(currentUser));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [galleryCategory, setGalleryCategory] = useState<GalleryItem['category']>('Campus');

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const richAboutRef = useRef<HTMLTextAreaElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const platformUsers = useMemo(() => {
    const map = new Map<string, User>();
    map.set(currentUser.id, currentUser);
    Object.values(MOCK_USERS).forEach((u) => map.set(u.id, u));
    return Array.from(map.values());
  }, [currentUser]);

  const startupSuggestions = useMemo(
    () => allProjects.filter((p) => p.ventureType === 'startup' || !p.ventureType).map((p) => p.title),
    [allProjects]
  );

  const isIncubatorMode =
    form.institutionType === 'Incubator' ||
    form.institutionType === 'Startup Accelerator' ||
    form.institutionType === 'Innovation Hub';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<InstitutionFormState>;
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          setForm((prev) => ({ ...prev, ...parsed }));
          setRestoredDraft(true);
        }
      }
    } catch {
      // Ignore corrupt draft
    }
  }, []);

  const update = <K extends keyof InstitutionFormState>(key: K, value: InstitutionFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const scrollToTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleSaveDraft = () => {
    try {
      const copy: Partial<InstitutionFormState> = { ...form };
      if (copy.logoPreview && copy.logoPreview.length > 200000) copy.logoPreview = '';
      if (copy.coverPreview && copy.coverPreview.length > 200000) copy.coverPreview = '';
      copy.galleryImages = [];
      localStorage.setItem(DRAFT_KEY, JSON.stringify(copy));
      onToast?.('Institution draft saved!');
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
    onToast?.('Institution form reset.');
  };

  const readImage = (file: File, cb: (src: string, name: string) => void) => {
    if (!file.type.startsWith('image/')) {
      onToast?.('Please upload a valid PNG, JPG, SVG, or WEBP image.');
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
    const el = richAboutRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = form.detailedAbout;
    const selected = val.slice(start, end) || placeholder;
    update('detailedAbout', val.slice(0, start) + prefix + selected + suffix + val.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const validateStep = (idx: number): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (idx === 0) {
      if (!form.institutionType) errs.institutionType = 'Select an institution type';
      if (!form.institutionName.trim()) errs.institutionName = 'Institution name is required';
      if (!form.logoPreview) errs.logoPreview = 'Please upload an institution logo';
      if (!form.shortDescription.trim()) errs.shortDescription = 'Short description is required';
      if (!form.detailedAbout.trim() || form.detailedAbout.trim().length < 25) {
        errs.detailedAbout = 'Detailed About section is required (min 25 chars)';
      }
      if (!form.yearEstablished) errs.yearEstablished = 'Select the year established';
    } else if (idx === 1) {
      if (!form.institutionCategory) errs.institutionCategory = 'Select an institution category';
      if (!form.hqCity.trim()) errs.hqCity = 'Headquarters city is required';
      if (!form.hqCountry) errs.hqCountry = 'Headquarters country is required';
      if (!form.institutionEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.institutionEmail.trim())) {
        errs.institutionEmail = 'Enter a valid institution email';
      }
      if (!form.contactNumber.trim()) errs.contactNumber = 'Contact number is required';
    } else if (idx === 2) {
      if (isIncubatorMode) {
        if (!form.incubatorType) errs.incubatorType = 'Select an incubator/accelerator type';
        if (form.focusIndustries.length === 0) errs.focusIndustries = 'Select at least one focus industry';
        if (!form.applicationStatus) errs.applicationStatus = 'Select application status';
      } else {
        if (!form.universityType) errs.universityType = 'Select a university/institution type';
        if (form.academicPrograms.length === 0) errs.academicPrograms = 'Select at least one academic program';
        if (form.academicDisciplines.length === 0) errs.academicDisciplines = 'Add at least one major discipline';
      }
    } else if (idx === 4) {
      if (!form.headName.trim()) errs.headName = 'Institution head / director name is required';
      if (!form.headDesignation.trim()) errs.headDesignation = 'Designation is required';
    } else if (idx === 7) {
      if (!form.primaryContactName.trim()) errs.primaryContactName = 'Primary contact person is required';
      if (!form.publicContactEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.publicContactEmail.trim())) {
        errs.publicContactEmail = 'Enter a valid public contact email';
      }
      if (!form.isAuthorized) errs.isAuthorized = 'Please confirm authorization before creating this page';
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

  const usedUserIds = useMemo(() => {
    const set = new Set<string>();
    if (form.headUserId) set.add(form.headUserId);
    form.members.forEach((m) => {
      if (m.linkedUserId) set.add(m.linkedUserId);
    });
    return set;
  }, [form.headUserId, form.members]);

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

  const addProgram = () => {
    update('programs', [
      ...form.programs,
      {
        id: makeId('prog'),
        name: '',
        type: isIncubatorMode ? 'Startup Incubator Cohort' : 'Degree / Academic Program',
        description: '',
        bannerPreview: '',
        bannerName: '',
        startDate: '',
        endDate: '',
        duration: isIncubatorMode ? '12 weeks' : '4 years',
        eligibility: '',
        deadline: '',
        mode: 'Hybrid',
        seats: '',
        benefits: [],
        grantsAvailable: '',
        applicationUrl: '',
        status: 'Published',
      },
    ]);
  };

  const updateProgram = (id: string, patch: Partial<ProgramEntry>) => {
    update('programs', form.programs.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const addMember = () => {
    update('members', [
      ...form.members,
      {
        id: makeId('mem'),
        memberGroup: isIncubatorMode ? 'Startup Mentor' : 'Faculty Member',
        linkedUserId: '',
        name: '',
        designation: '',
        avatar: '',
        linkedin: '',
        bio: '',
        expertise: [],
      },
    ]);
  };

  const updateMember = (id: string, patch: Partial<MemberEntry>) => {
    update('members', form.members.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const linkMemberUser = (memberId: string, userId: string) => {
    if (!userId) {
      updateMember(memberId, { linkedUserId: '', avatar: '' });
      return;
    }
    const found = platformUsers.find((u) => u.id === userId);
    if (!found) return;
    updateMember(memberId, {
      linkedUserId: found.id,
      name: found.name,
      designation: found.role || '',
      avatar: found.avatar,
      bio: found.bio || '',
    });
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
        form.institutionName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `institution-${Date.now()}`;

      const link = form.officialWebsite.trim()
        ? form.officialWebsite.trim().startsWith('http')
          ? form.officialWebsite.trim()
          : `https://${form.officialWebsite.trim()}`
        : undefined;

      const project: Project = {
        id: `proj_${Date.now()}`,
        title: form.institutionName.trim(),
        tagline: form.tagline.trim() || form.shortDescription.trim().slice(0, 120),
        description: form.detailedAbout.trim() || form.shortDescription.trim(),
        category: form.institutionType,
        creator: currentUser,
        starsCount: 1,
        stage: form.institutionStatus || 'Active',
        tags: [
          form.institutionType,
          form.institutionCategory,
          form.hqCity,
        ].filter(Boolean),
        link,
        ventureType: 'institution',
        logo: form.logoPreview || undefined,
        coverImage: form.coverPreview || undefined,
        companyEmail: form.publicContactEmail.trim() || form.institutionEmail.trim() || currentUser.email,
        slug,
        orgType: form.institutionType,
        industry: isIncubatorMode ? (form.focusIndustries[0] || 'Incubation') : 'Education & Research',
        services: form.programs.map((p) => p.name.trim()).filter(Boolean),
        institutionProfile: { ...form },
      };

      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }

      setIsSubmitting(false);
      onComplete(project);
      onToast?.(`"${project.title}" institution page has been created!`);
    }, 450);
  };

  const activeMeta = STEPS[step];
  const ActiveIcon = activeMeta.icon;
  const progressPct = ((step + 1) / STEPS.length) * 100;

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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 border border-slate-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Draft
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 hover:border-[#FFC928] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" /> Save Draft
          </button>
        </div>
      </div>

      {/* Heading */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white tracking-tight">
            Create your institution page
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
            <GraduationCap className="w-3.5 h-3.5" />
            {form.institutionType}
          </span>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Set up your university, incubator, accelerator, or research hub across 8 structured sections. Capabilities adapt automatically to your institution type.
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
                    isCurrent ? 'bg-[#FFC928] text-neutral-950' : isDone ? 'bg-emerald-500 text-white' : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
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
            STEP 1: INSTITUTION OVERVIEW
        ============================================================ */}
        {step === 0 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Public Identity
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Institution Type <span className="text-rose-500">*</span></label>
                  <select value={form.institutionType} onChange={(e) => update('institutionType', e.target.value)} className={inputCls}>
                    {INSTITUTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <p className={helperCls}>
                    {isIncubatorMode ? 'Step 3 will show Incubator & Accelerator metrics.' : 'Step 3 will show University & Research fields.'}
                  </p>
                </div>
                <div>
                  <label className={labelCls}>Institution Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={form.institutionName}
                    onChange={(e) => update('institutionName', e.target.value)}
                    placeholder="Enter official institution name"
                    className={`${inputCls} ${errors.institutionName ? 'border-rose-400' : ''}`}
                  />
                  {errors.institutionName && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.institutionName}</p>}
                </div>

                {/* Logo */}
                <div>
                  <label className={labelCls}>Institution Logo <span className="text-rose-500">*</span></label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readImage(f, (src, name) => {
                        setForm((p) => ({ ...p, logoPreview: src, logoFileName: name }));
                        setErrors((p) => { const n = { ...p }; delete n.logoPreview; return n; });
                      });
                    }}
                  />
                  <div
                    onClick={() => logoInputRef.current?.click()}
                    className={`rounded-xl border-2 border-dashed p-4 flex items-center gap-3 cursor-pointer ${
                      errors.logoPreview ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10' : 'border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] bg-neutral-50/60 dark:bg-[#0D1117]/60'
                    }`}
                  >
                    {form.logoPreview ? (
                      <img src={form.logoPreview} alt="Logo" className="w-14 h-14 rounded-xl object-cover border bg-white shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">{form.logoFileName || 'Upload institution logo'}</p>
                      <p className="text-[11px] text-neutral-500">PNG, JPG, SVG · 512 × 512 px</p>
                    </div>
                    {form.logoPreview && (
                      <button type="button" onClick={(e) => { e.stopPropagation(); setForm((p) => ({ ...p, logoPreview: '', logoFileName: '' })); }} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"><X className="w-4 h-4" /></button>
                    )}
                  </div>
                  {errors.logoPreview && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.logoPreview}</p>}
                </div>

                {/* Cover */}
                <div>
                  <label className={labelCls}>Cover Image / Banner</label>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readImage(f, (src, name) => setForm((p) => ({ ...p, coverPreview: src, coverFileName: name })));
                    }}
                  />
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    className="rounded-xl border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-4 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60"
                  >
                    {form.coverPreview ? (
                      <img src={form.coverPreview} alt="Cover" className="w-20 h-14 rounded-xl object-cover border shrink-0" />
                    ) : (
                      <div className="w-20 h-14 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">{form.coverFileName || 'Upload cover banner'}</p>
                      <p className="text-[11px] text-neutral-500">Recommended 1600 × 500 px</p>
                    </div>
                    {form.coverPreview && (
                      <button type="button" onClick={(e) => { e.stopPropagation(); setForm((p) => ({ ...p, coverPreview: '', coverFileName: '' })); }} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"><X className="w-4 h-4" /></button>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Tagline</label>
                  <input type="text" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} placeholder="A short statement about your institution" className={inputCls} />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Short Description <span className="text-rose-500">*</span></label>
                  <textarea rows={2} value={form.shortDescription} onChange={(e) => update('shortDescription', e.target.value)} placeholder="Briefly introduce your institution..." className={`${inputCls} resize-none ${errors.shortDescription ? 'border-rose-400' : ''}`} />
                  {errors.shortDescription && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.shortDescription}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Detailed About Section <span className="text-rose-500">*</span></label>
                  <div className={`rounded-xl border overflow-hidden ${errors.detailedAbout ? 'border-rose-400' : 'border-slate-200 dark:border-neutral-800 focus-within:ring-2 focus-within:ring-[#FFC928]/60'}`}>
                    <div className="flex items-center gap-1 px-2.5 py-2 bg-neutral-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
                      <button type="button" onClick={() => insertRichFormat('**', '**', 'bold')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><Bold className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => insertRichFormat('*', '*', 'italic')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><Italic className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => insertRichFormat('\n## ', '', 'Heading')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><Heading2 className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => insertRichFormat('\n- ', '', 'Key highlight')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"><List className="w-3.5 h-3.5" /></button>
                      <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">{form.detailedAbout.length} chars</span>
                    </div>
                    <textarea ref={richAboutRef} rows={4} value={form.detailedAbout} onChange={(e) => update('detailedAbout', e.target.value)} placeholder="Describe your institution, its history, purpose, mission and impact..." className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y" />
                  </div>
                  {errors.detailedAbout && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.detailedAbout}</p>}
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Heritage, Status & Values
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className={labelCls}>Year Established <span className="text-rose-500">*</span></label>
                  <select value={form.yearEstablished} onChange={(e) => update('yearEstablished', e.target.value)} className={inputCls}>
                    <option value="">Select year</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Institution Status <span className="text-rose-500">*</span></label>
                  <select value={form.institutionStatus} onChange={(e) => update('institutionStatus', e.target.value)} className={inputCls}>
                    {INSTITUTION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Accreditation Status</label>
                  <select value={form.accreditationStatus} onChange={(e) => update('accreditationStatus', e.target.value)} className={inputCls}>
                    {ACCREDITATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Official Website</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="url" value={form.officialWebsite} onChange={(e) => update('officialWebsite', e.target.value)} placeholder="https://www.institution.edu" className={`${inputCls} pl-9`} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Mission Statement</label>
                  <textarea rows={2} value={form.missionStatement} onChange={(e) => update('missionStatement', e.target.value)} placeholder="Core mission..." className={`${inputCls} resize-none`} />
                </div>
                <div>
                  <label className={labelCls}>Vision Statement</label>
                  <textarea rows={2} value={form.visionStatement} onChange={(e) => update('visionStatement', e.target.value)} placeholder="Long-term vision..." className={`${inputCls} resize-none`} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Core Values</label>
                  <TagInput values={form.coreValues} onChange={(v) => update('coreValues', v)} placeholder="Add core value and press Enter" suggestions={['Innovation', 'Excellence', 'Integrity', 'Inclusivity', 'Research Impact']} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: INFORMATION & LOCATION
        ============================================================ */}
        {step === 1 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Registration & Accreditation
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Institution Category <span className="text-rose-500">*</span></label>
                  <select value={form.institutionCategory} onChange={(e) => update('institutionCategory', e.target.value)} className={inputCls}>
                    {INSTITUTION_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Registration / Legal Name</label>
                  <input type="text" value={form.legalName} onChange={(e) => update('legalName', e.target.value)} placeholder="Official registered name" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Registration Number</label>
                  <input type="text" value={form.registrationNumber} onChange={(e) => update('registrationNumber', e.target.value)} placeholder="Institution registration number" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Accreditation / Recognition Body</label>
                  <input type="text" value={form.accreditationBody} onChange={(e) => update('accreditationBody', e.target.value)} placeholder="e.g. HEC, ABET, WASC, QAA" className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Accreditation Certificate (optional)</label>
                  <label className="rounded-xl border border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-3.5 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60">
                    <FileText className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {form.accreditationCertificate ? form.accreditationCertificate.name : 'Upload accreditation certificate'}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {form.accreditationCertificate ? formatFileSize(form.accreditationCertificate.size) : 'PDF, PNG, JPG'}
                      </p>
                    </div>
                    <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) update('accreditationCertificate', { name: f.name, size: f.size, type: f.type });
                    }} />
                  </label>
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Headquarters & Multiple Campuses
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Street Address</label>
                  <input type="text" value={form.hqStreet} onChange={(e) => update('hqStreet', e.target.value)} placeholder="Street address / Campus road" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>City <span className="text-rose-500">*</span></label>
                  <input type="text" value={form.hqCity} onChange={(e) => update('hqCity', e.target.value)} placeholder="City" className={`${inputCls} ${errors.hqCity ? 'border-rose-400' : ''}`} />
                  {errors.hqCity && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.hqCity}</p>}
                </div>
                <div>
                  <label className={labelCls}>State / Province</label>
                  <input type="text" value={form.hqState} onChange={(e) => update('hqState', e.target.value)} placeholder="State / Province" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Country <span className="text-rose-500">*</span></label>
                  <select value={form.hqCountry} onChange={(e) => update('hqCountry', e.target.value)} className={inputCls}>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Postal Code</label>
                  <input type="text" value={form.hqPostalCode} onChange={(e) => update('hqPostalCode', e.target.value)} placeholder="Postal code" className={inputCls} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">Other Campuses / Operating Locations</p>
                  <button
                    type="button"
                    onClick={() => update('otherLocations', [...form.otherLocations, { id: makeId('loc'), name: '', city: '', country: 'United States', address: '' }])}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Campus
                  </button>
                </div>
                {form.otherLocations.map((loc) => (
                  <div key={loc.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 items-center">
                    <input type="text" value={loc.name} onChange={(e) => update('otherLocations', form.otherLocations.map((x) => (x.id === loc.id ? { ...x, name: e.target.value } : x)))} placeholder="Campus / Branch name" className={`sm:col-span-4 ${inputCls}`} />
                    <input type="text" value={loc.city} onChange={(e) => update('otherLocations', form.otherLocations.map((x) => (x.id === loc.id ? { ...x, city: e.target.value } : x)))} placeholder="City" className={`sm:col-span-3 ${inputCls}`} />
                    <select value={loc.country} onChange={(e) => update('otherLocations', form.otherLocations.map((x) => (x.id === loc.id ? { ...x, country: e.target.value } : x)))} className={`sm:col-span-4 ${inputCls}`}>
                      {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button type="button" onClick={() => update('otherLocations', form.otherLocations.filter((x) => x.id !== loc.id))} className="sm:col-span-1 p-2 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Contact & Social Profiles
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Institution Email <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="email" value={form.institutionEmail} onChange={(e) => update('institutionEmail', e.target.value)} placeholder="contact@institution.edu" className={`${inputCls} pl-9 ${errors.institutionEmail ? 'border-rose-400' : ''}`} />
                  </div>
                  {errors.institutionEmail && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.institutionEmail}</p>}
                </div>
                <div>
                  <label className={labelCls}>Contact Number <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="tel" value={form.contactNumber} onChange={(e) => update('contactNumber', e.target.value)} placeholder="+1 000 000 0000" className={`${inputCls} pl-9 ${errors.contactNumber ? 'border-rose-400' : ''}`} />
                  </div>
                  {errors.contactNumber && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.contactNumber}</p>}
                </div>
                <div>
                  <label className={labelCls}>Operating Hours</label>
                  <input type="text" value={form.operatingHours} onChange={(e) => update('operatingHours', e.target.value)} placeholder="Mon–Fri, 9 AM–5 PM" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>LinkedIn URL</label>
                  <div className="relative"><Linkedin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="url" value={form.linkedinUrl} onChange={(e) => update('linkedinUrl', e.target.value)} placeholder="LinkedIn URL" className={`${inputCls} pl-9`} /></div>
                </div>
                <div>
                  <label className={labelCls}>Instagram URL</label>
                  <div className="relative"><Instagram className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="url" value={form.instagramUrl} onChange={(e) => update('instagramUrl', e.target.value)} placeholder="Instagram URL" className={`${inputCls} pl-9`} /></div>
                </div>
                <div>
                  <label className={labelCls}>YouTube URL</label>
                  <div className="relative"><Youtube className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="url" value={form.youtubeUrl} onChange={(e) => update('youtubeUrl', e.target.value)} placeholder="YouTube URL" className={`${inputCls} pl-9`} /></div>
                </div>
                <div>
                  <label className={labelCls}>Facebook URL</label>
                  <input type="url" value={form.facebookUrl} onChange={(e) => update('facebookUrl', e.target.value)} placeholder="https://facebook.com/..." className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Other Social Link</label>
                  <input type="url" value={form.otherSocialUrl} onChange={(e) => update('otherSocialUrl', e.target.value)} placeholder="X / Twitter, Threads, etc." className={inputCls} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: DYNAMIC PROFILE & CAPABILITIES
        ============================================================ */}
        {step === 2 && (
          <div className="space-y-5">
            {!isIncubatorMode ? (
              <>
                <div className={cardCls}>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                    University / Academic Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="sm:col-span-2 lg:col-span-1">
                      <label className={labelCls}>University Type <span className="text-rose-500">*</span></label>
                      <select value={form.universityType} onChange={(e) => update('universityType', e.target.value)} className={inputCls}>
                        {UNIVERSITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Total Students</label>
                      <input type="number" min={0} value={form.studentPopulation} onChange={(e) => update('studentPopulation', e.target.value)} placeholder="e.g. 12000" className={`${inputCls} tabular-nums`} />
                    </div>
                    <div>
                      <label className={labelCls}>Total Faculty Members</label>
                      <input type="number" min={0} value={form.facultyPopulation} onChange={(e) => update('facultyPopulation', e.target.value)} placeholder="e.g. 450" className={`${inputCls} tabular-nums`} />
                    </div>
                    <div>
                      <label className={labelCls}>Academic Departments</label>
                      <input type="number" min={0} value={form.departmentCount} onChange={(e) => update('departmentCount', e.target.value)} placeholder="e.g. 18" className={`${inputCls} tabular-nums`} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Academic Programs Offered <span className="text-rose-500">*</span></label>
                    <MultiChipSelect options={ACADEMIC_PROGRAMS} selected={form.academicPrograms} onChange={(v) => update('academicPrograms', v)} hasError={Boolean(errors.academicPrograms)} />
                    {errors.academicPrograms && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.academicPrograms}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Major Academic Disciplines <span className="text-rose-500">*</span></label>
                    <TagInput values={form.academicDisciplines} onChange={(v) => update('academicDisciplines', v)} placeholder="e.g. Computer Science, Engineering" suggestions={['Computer Science', 'Engineering', 'Business', 'Medicine', 'Design', 'Data Science']} hasError={Boolean(errors.academicDisciplines)} />
                    {errors.academicDisciplines && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.academicDisciplines}</p>}
                  </div>
                </div>

                <div className={cardCls}>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                    Research, Facilities & Entrepreneurship
                  </h3>
                  <div>
                    <label className={labelCls}>Research Focus Areas</label>
                    <TagInput values={form.researchAreas} onChange={(v) => update('researchAreas', v)} placeholder="Add research focus area" suggestions={['Artificial Intelligence', 'Renewable Energy', 'Biotechnology', 'Robotics', 'Cybersecurity']} />
                  </div>
                  <div>
                    <label className={labelCls}>Research Centers (Repeatable)</label>
                    <TagInput values={form.researchCenters} onChange={(v) => update('researchCenters', v)} placeholder="Add a research center name and press Enter" />
                  </div>
                  <div>
                    <label className={labelCls}>Campus Facilities</label>
                    <MultiChipSelect options={CAMPUS_FACILITIES} selected={form.campusFacilities} onChange={(v) => update('campusFacilities', v)} />
                  </div>
                  <div>
                    <label className={labelCls}>International Partnerships</label>
                    <input type="text" value={form.internationalPartnerships} onChange={(e) => update('internationalPartnerships', e.target.value)} placeholder="Partner universities, exchange programs, global consortia..." className={inputCls} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800">
                    <div>
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Entrepreneurship Support Available?</p>
                      <p className="text-[11px] text-neutral-500">On-campus incubator, pitch competitions, or founder grants</p>
                    </div>
                    <YesNoToggle value={form.entrepreneurshipSupport} onChange={(v) => update('entrepreneurshipSupport', v)} />
                  </div>
                  <div>
                    <label className={labelCls}>Startup Clubs / Societies</label>
                    <TagInput values={form.startupClubs} onChange={(v) => update('startupClubs', v)} placeholder="Add club or society name and press Enter" />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={cardCls}>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                    Incubator / Accelerator Profile
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Incubator Type <span className="text-rose-500">*</span></label>
                      <select value={form.incubatorType} onChange={(e) => update('incubatorType', e.target.value)} className={inputCls}>
                        {INCUBATOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Incubation Duration</label>
                      <select value={form.incubationDuration} onChange={(e) => update('incubationDuration', e.target.value)} className={inputCls}>
                        {INCUBATION_DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Application Status <span className="text-rose-500">*</span></label>
                      <select value={form.applicationStatus} onChange={(e) => update('applicationStatus', e.target.value)} className={inputCls}>
                        {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Total Startups Incubated</label>
                      <input type="number" min={0} value={form.totalStartupsIncubated} onChange={(e) => update('totalStartupsIncubated', e.target.value)} placeholder="e.g. 120" className={`${inputCls} tabular-nums`} />
                    </div>
                    <div>
                      <label className={labelCls}>Currently Active Startups</label>
                      <input type="number" min={0} value={form.activeStartups} onChange={(e) => update('activeStartups', e.target.value)} placeholder="e.g. 24" className={`${inputCls} tabular-nums`} />
                    </div>
                    <div>
                      <label className={labelCls}>Graduated Startups</label>
                      <input type="number" min={0} value={form.graduatedStartups} onChange={(e) => update('graduatedStartups', e.target.value)} placeholder="e.g. 96" className={`${inputCls} tabular-nums`} />
                    </div>
                    <div>
                      <label className={labelCls}>Total Cohorts Completed</label>
                      <input type="number" min={0} value={form.totalCohorts} onChange={(e) => update('totalCohorts', e.target.value)} placeholder="e.g. 14" className={`${inputCls} tabular-nums`} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Application URL</label>
                      <input type="url" value={form.incubatorApplicationUrl} onChange={(e) => update('incubatorApplicationUrl', e.target.value)} placeholder="https://apply.yourincubator.org" className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Primary Focus Industries <span className="text-rose-500">*</span></label>
                    <MultiChipSelect options={FOCUS_INDUSTRIES} selected={form.focusIndustries} onChange={(v) => update('focusIndustries', v)} hasError={Boolean(errors.focusIndustries)} />
                    {errors.focusIndustries && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.focusIndustries}</p>}
                  </div>
                </div>

                <div className={cardCls}>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                    Support Services & Equity Terms
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(
                      [
                        { key: 'mentorshipSupport', label: 'Mentorship Support' },
                        { key: 'fundingSupport', label: 'Funding Support' },
                        { key: 'workspaceAvailability', label: 'Workspace Availability' },
                        { key: 'legalAccountingSupport', label: 'Legal / Accounting Support' },
                        { key: 'investorConnections', label: 'Investor Connections' },
                      ] as const
                    ).map((svc) => (
                      <div key={svc.key} className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{svc.label}</span>
                        <YesNoToggle value={form[svc.key]} onChange={(v) => update(svc.key, v)} />
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Do you take equity from startups?</span>
                      <div className="inline-flex p-1 rounded-xl bg-neutral-200/70 dark:bg-neutral-800">
                        {(['yes', 'no', 'depends'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => update('takesEquity', opt)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${form.takesEquity === opt ? 'bg-[#FFC928] text-neutral-950' : 'text-neutral-600 dark:text-neutral-400'}`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                    {form.takesEquity !== 'no' && (
                      <input type="text" value={form.equityDetails} onChange={(e) => update('equityDetails', e.target.value)} placeholder="e.g. 5–7% equity in exchange for $100k seed check" className={inputCls} />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ============================================================
            STEP 4: PROGRAMS & OPPORTUNITIES
        ============================================================ */}
        {step === 3 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Manage Programs & Cohorts</h3>
                  <p className="text-[11px] text-neutral-500">Add, publish, draft, or archive programs that founders and students can apply to</p>
                </div>
                <button type="button" onClick={addProgram} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add Program
                </button>
              </div>

              {form.programs.length === 0 ? (
                <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-[#0D1117]/40">
                  <Layers className="w-8 h-8 text-neutral-300 dark:text-neutral-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">No programs added yet. Add launchpads, degrees, cohorts, or fellowships.</p>
                  <button type="button" onClick={addProgram} className="mt-2.5 text-xs font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer">
                    + Create your first program
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {form.programs.map((prog, idx) => (
                    <div key={prog.id} className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white">Program #{idx + 1}</span>
                          <select value={prog.status} onChange={(e) => updateProgram(prog.id, { status: e.target.value as ProgramEntry['status'] })} className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700">
                            <option value="Published">Published</option>
                            <option value="Draft">Draft</option>
                            <option value="Archived">Archived</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => updateProgram(prog.id, { status: prog.status === 'Archived' ? 'Published' : 'Archived' })} className="p-1.5 rounded-lg text-neutral-400 hover:text-amber-600 cursor-pointer" title="Toggle Archive"><Archive className="w-4 h-4" /></button>
                          <button type="button" onClick={() => update('programs', form.programs.filter((x) => x.id !== prog.id))} className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="text" value={prog.name} onChange={(e) => updateProgram(prog.id, { name: e.target.value })} placeholder="Program Name (e.g. Startup Launchpad)" className={`sm:col-span-2 ${inputCls}`} />
                        <select value={prog.type} onChange={(e) => updateProgram(prog.id, { type: e.target.value })} className={inputCls}>
                          {PROGRAM_TYPES.map((pt) => <option key={pt} value={pt}>{pt}</option>)}
                        </select>
                        <textarea rows={2} value={prog.description} onChange={(e) => updateProgram(prog.id, { description: e.target.value })} placeholder="Describe the program and its objectives..." className={`sm:col-span-3 ${inputCls} resize-none`} />
                        <div>
                          <label className="text-[11px] text-neutral-500 block mb-1">Start Date</label>
                          <input type="date" value={prog.startDate} onChange={(e) => updateProgram(prog.id, { startDate: e.target.value })} className={inputCls} />
                        </div>
                        <div>
                          <label className="text-[11px] text-neutral-500 block mb-1">End Date</label>
                          <input type="date" value={prog.endDate} onChange={(e) => updateProgram(prog.id, { endDate: e.target.value })} className={inputCls} />
                        </div>
                        <div>
                          <label className="text-[11px] text-neutral-500 block mb-1">Application Deadline</label>
                          <input type="date" value={prog.deadline} onChange={(e) => updateProgram(prog.id, { deadline: e.target.value })} className={inputCls} />
                        </div>
                        <input type="text" value={prog.duration} onChange={(e) => updateProgram(prog.id, { duration: e.target.value })} placeholder="Duration (e.g. 12 weeks)" className={inputCls} />
                        <select value={prog.mode} onChange={(e) => updateProgram(prog.id, { mode: e.target.value as ProgramEntry['mode'] })} className={inputCls}>
                          <option value="Online">Online</option>
                          <option value="Offline">Offline</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                        <input type="number" min={0} value={prog.seats} onChange={(e) => updateProgram(prog.id, { seats: e.target.value })} placeholder="Number of seats" className={`${inputCls} tabular-nums`} />
                        <input type="text" value={prog.grantsAvailable} onChange={(e) => updateProgram(prog.id, { grantsAvailable: e.target.value })} placeholder="Funding / Grants (e.g. $25k)" className={inputCls} />
                        <input type="url" value={prog.applicationUrl} onChange={(e) => updateProgram(prog.id, { applicationUrl: e.target.value })} placeholder="Application URL" className={`sm:col-span-2 ${inputCls}`} />
                        <input type="text" value={prog.eligibility} onChange={(e) => updateProgram(prog.id, { eligibility: e.target.value })} placeholder="Eligibility criteria (who can apply?)" className={`sm:col-span-3 ${inputCls}`} />
                      </div>
                      <TagInput values={prog.benefits} onChange={(v) => updateProgram(prog.id, { benefits: v })} placeholder="Add program benefit (e.g. Cloud credits, Mentorship)" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 5: MENTORS, FACULTY & LEADERSHIP
        ============================================================ */}
        {step === 4 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Institution Head / Director
              </h3>
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center gap-3">
                <Avatar src={form.headAvatar || currentUser.avatar} name={form.headName || currentUser.name} size="lg" />
                <div className="flex-1 min-w-0">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 block mb-1">Link Pitchers User Profile</label>
                  <select
                    value={form.headUserId}
                    onChange={(e) => {
                      const found = platformUsers.find((u) => u.id === e.target.value);
                      if (found) {
                        setForm((p) => ({ ...p, headUserId: found.id, headName: found.name, headAvatar: found.avatar, headBio: p.headBio || found.bio || '' }));
                      } else {
                        update('headUserId', '');
                      }
                    }}
                    className={inputCls}
                  >
                    <option value="">Custom profile</option>
                    {platformUsers.map((u) => <option key={u.id} value={u.id}>{u.name} (@{u.handle}) — {u.role}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Institution Head / Director Name <span className="text-rose-500">*</span></label>
                  <input type="text" value={form.headName} onChange={(e) => update('headName', e.target.value)} placeholder="Full name" className={`${inputCls} ${errors.headName ? 'border-rose-400' : ''}`} />
                  {errors.headName && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.headName}</p>}
                </div>
                <div>
                  <label className={labelCls}>Designation <span className="text-rose-500">*</span></label>
                  <input type="text" value={form.headDesignation} onChange={(e) => update('headDesignation', e.target.value)} placeholder="e.g. Vice Chancellor / Director / CEO" className={`${inputCls} ${errors.headDesignation ? 'border-rose-400' : ''}`} />
                  {errors.headDesignation && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.headDesignation}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>LinkedIn Profile</label>
                  <input type="url" value={form.headLinkedin} onChange={(e) => update('headLinkedin', e.target.value)} placeholder="https://linkedin.com/in/..." className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Professional Biography</label>
                  <textarea rows={2} value={form.headBio} onChange={(e) => update('headBio', e.target.value)} placeholder="Experience, qualifications, and achievements..." className={`${inputCls} resize-none`} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Expertise Areas</label>
                  <TagInput values={form.headExpertise} onChange={(v) => update('headExpertise', v)} placeholder="Add expertise tag" suggestions={['Higher Education', 'Venture Building', 'AI Research', 'Public Policy']} />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Faculty, Mentors, Advisors & Team</h3>
                  <p className="text-[11px] text-neutral-500">Invite existing Pitchers users or add custom leadership & mentor profiles</p>
                </div>
                <button type="button" onClick={addMember} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 cursor-pointer">
                  <UserPlus className="w-3.5 h-3.5" /> Add Member
                </button>
              </div>
              {form.members.length === 0 ? (
                <p className="text-xs text-neutral-500 py-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-neutral-800">
                  No additional members added yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {form.members.map((m) => (
                    <div key={m.id} className="p-4 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200 dark:border-neutral-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar src={m.avatar || undefined} name={m.name || 'M'} size="sm" />
                          <select value={m.memberGroup} onChange={(e) => updateMember(m.id, { memberGroup: e.target.value })} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700">
                            {MEMBER_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </div>
                        <button type="button" onClick={() => update('members', form.members.filter((x) => x.id !== m.id))} className="p-1.5 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <select value={m.linkedUserId} onChange={(e) => linkMemberUser(m.id, e.target.value)} className={inputCls}>
                        <option value="">Enter manually (or invite a Pitchers user)</option>
                        {platformUsers.map((u) => {
                          const taken = usedUserIds.has(u.id) && m.linkedUserId !== u.id;
                          return <option key={u.id} value={u.id} disabled={taken}>{u.name} (@{u.handle}){taken ? ' — already added' : ''}</option>;
                        })}
                      </select>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" value={m.name} onChange={(e) => updateMember(m.id, { name: e.target.value })} placeholder="Full name" className={inputCls} />
                        <input type="text" value={m.designation} onChange={(e) => updateMember(m.id, { designation: e.target.value })} placeholder="Designation / Title" className={inputCls} />
                        <input type="url" value={m.linkedin} onChange={(e) => updateMember(m.id, { linkedin: e.target.value })} placeholder="LinkedIn URL" className={`sm:col-span-2 ${inputCls}`} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 6: STARTUP & INNOVATION ECOSYSTEM
        ============================================================ */}
        {step === 5 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Ecosystem Metrics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelCls}>Startups Associated</label>
                  <input type="number" min={0} value={form.totalStartupsSupported} onChange={(e) => update('totalStartupsSupported', e.target.value)} placeholder="0" className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className={labelCls}>Student Entrepreneurs</label>
                  <input type="number" min={0} value={form.studentEntrepreneurs} onChange={(e) => update('studentEntrepreneurs', e.target.value)} placeholder="0" className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className={labelCls}>Research Projects</label>
                  <input type="number" min={0} value={form.researchProjectsCount} onChange={(e) => update('researchProjectsCount', e.target.value)} placeholder="0" className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className={labelCls}>Patents / Publications</label>
                  <input type="number" min={0} value={form.patentsCount} onChange={(e) => update('patentsCount', e.target.value)} placeholder="0" className={`${inputCls} tabular-nums`} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Associated Startups</label>
                <TagInput values={form.associatedStartups} onChange={(v) => update('associatedStartups', v)} placeholder="Link or add startup names" suggestions={startupSuggestions} />
              </div>
              <div>
                <label className={labelCls}>Notable Alumni Entrepreneurs</label>
                <TagInput values={form.alumniEntrepreneurs} onChange={(v) => update('alumniEntrepreneurs', v)} placeholder="Add alumnus name & startup" />
              </div>
              <div>
                <label className={labelCls}>Startup Success Stories</label>
                <textarea rows={3} value={form.startupSuccessStories} onChange={(e) => update('startupSuccessStories', e.target.value)} placeholder="Describe notable spinouts, exits, or funding milestones..." className={`${inputCls} resize-none`} />
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Labs, Partners & Recognition
              </h3>
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Maker Spaces / Fab Labs Available?</span>
                    <YesNoToggle value={form.hasMakerSpace} onChange={(v) => update('hasMakerSpace', v)} />
                  </div>
                  {form.hasMakerSpace === 'yes' && (
                    <input type="text" value={form.makerSpaceDetails} onChange={(e) => update('makerSpaceDetails', e.target.value)} placeholder="3D printing, CNC, electronics prototyping, hours..." className={inputCls} />
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Innovation Labs</label>
                    <TagInput values={form.innovationLabs} onChange={(v) => update('innovationLabs', v)} placeholder="Add innovation lab" />
                  </div>
                  <div>
                    <label className={labelCls}>Industry Partnerships</label>
                    <TagInput values={form.industryPartners} onChange={(v) => update('industryPartners', v)} placeholder="Add industry partner" />
                  </div>
                  <div>
                    <label className={labelCls}>Corporate Partners</label>
                    <TagInput values={form.corporatePartners} onChange={(v) => update('corporatePartners', v)} placeholder="Add corporate partner" />
                  </div>
                  <div>
                    <label className={labelCls}>Achievements</label>
                    <TagInput values={form.achievements} onChange={(v) => update('achievements', v)} placeholder="Add milestone or ranking" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Awards & Recognition</label>
                    <TagInput values={form.awards} onChange={(v) => update('awards', v)} placeholder="Add award or honor" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Research Publications URL</label>
                    <input type="url" value={form.publicationsLink} onChange={(e) => update('publicationsLink', e.target.value)} placeholder="https://scholar.example.edu" className={inputCls} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 7: GALLERY, MEDIA & RESOURCES
        ============================================================ */}
        {step === 6 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-neutral-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Institution Gallery</h3>
                  <p className="text-[11px] text-neutral-500">Upload campus, events, labs, offices, and activities</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={galleryCategory} onChange={(e) => setGalleryCategory(e.target.value as GalleryItem['category'])} className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-neutral-800">
                    <option value="Campus">Campus</option>
                    <option value="Events">Events</option>
                    <option value="Labs & Offices">Labs & Offices</option>
                    <option value="General">General</option>
                  </select>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const files = e.target.files;
                      if (!files) return;
                      Array.from(files).forEach((f) => readImage(f, (src, name) => setForm((p) => ({ ...p, galleryImages: [...p.galleryImages, { id: makeId('img'), src, name, category: galleryCategory }] }))));
                    }}
                  />
                  <button type="button" onClick={() => galleryInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Add Photos
                  </button>
                </div>
              </div>
              {form.galleryImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {form.galleryImages.map((g) => (
                    <div key={g.id} className="relative rounded-xl overflow-hidden aspect-video border border-slate-200 dark:border-neutral-800">
                      <img src={g.src} alt={g.name} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold">{g.category}</span>
                      <button type="button" onClick={() => update('galleryImages', form.galleryImages.filter((x) => x.id !== g.id))} className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white cursor-pointer"><X className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928]" /> Videos & Documents
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Introduction Video URL</label>
                  <input type="url" value={form.introVideoUrl} onChange={(e) => update('introVideoUrl', e.target.value)} placeholder="YouTube / Vimeo URL" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Virtual Tour URL</label>
                  <input type="url" value={form.virtualTourUrl} onChange={(e) => update('virtualTourUrl', e.target.value)} placeholder="Enter virtual tour link" className={inputCls} />
                </div>
                {(
                  [
                    { key: 'brochureFile', label: 'Brochure (PDF)' },
                    { key: 'prospectusFile', label: 'Prospectus (PDF)' },
                    { key: 'annualReportFile', label: 'Annual Report (PDF/DOC)' },
                    { key: 'researchPubFile', label: 'Research Publication (PDF)' },
                  ] as const
                ).map((item) => {
                  const meta = form[item.key];
                  return (
                    <label key={item.key} className="rounded-xl border border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] p-3.5 flex items-center gap-3 cursor-pointer bg-neutral-50/60 dark:bg-[#0D1117]/60">
                      <FileText className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">{meta ? meta.name : item.label}</p>
                        <p className="text-[11px] text-neutral-500">{meta ? formatFileSize(meta.size) : 'Click to upload'}</p>
                      </div>
                      <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) update(item.key, { name: f.name, size: f.size, type: f.type });
                      }} />
                      {meta && (
                        <button type="button" onClick={(e) => { e.preventDefault(); update(item.key, null); }} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                      )}
                    </label>
                  );
                })}
              </div>
              <div className="pt-2 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Other Resource Links</p>
                  <button type="button" onClick={() => update('otherResources', [...form.otherResources, { id: makeId('res'), title: '', url: '' }])} className="text-xs font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer">+ Add Link</button>
                </div>
                {form.otherResources.map((r) => (
                  <div key={r.id} className="flex gap-2">
                    <input type="text" value={r.title} onChange={(e) => update('otherResources', form.otherResources.map((x) => (x.id === r.id ? { ...x, title: e.target.value } : x)))} placeholder="Resource title" className={inputCls} />
                    <input type="url" value={r.url} onChange={(e) => update('otherResources', form.otherResources.map((x) => (x.id === r.id ? { ...x, url: e.target.value } : x)))} placeholder="https://..." className={inputCls} />
                    <button type="button" onClick={() => update('otherResources', form.otherResources.filter((x) => x.id !== r.id))} className="p-2 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 8: CONTACT, ADMISSIONS & REGISTRATION
        ============================================================ */}
        {step === 7 && (
          <div className="space-y-5">
            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Public Contact & Admissions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Primary Contact Person <span className="text-rose-500">*</span></label>
                  <input type="text" value={form.primaryContactName} onChange={(e) => update('primaryContactName', e.target.value)} placeholder="Full name" className={`${inputCls} ${errors.primaryContactName ? 'border-rose-400' : ''}`} />
                  {errors.primaryContactName && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.primaryContactName}</p>}
                </div>
                <div>
                  <label className={labelCls}>Contact Designation</label>
                  <input type="text" value={form.primaryContactDesignation} onChange={(e) => update('primaryContactDesignation', e.target.value)} placeholder="e.g. Admissions Manager" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Public Contact Email <span className="text-rose-500">*</span></label>
                  <input type="email" value={form.publicContactEmail} onChange={(e) => update('publicContactEmail', e.target.value)} placeholder="contact@institution.edu" className={`${inputCls} ${errors.publicContactEmail ? 'border-rose-400' : ''}`} />
                  {errors.publicContactEmail && <p className={errorCls}><AlertCircle className="w-3 h-3" />{errors.publicContactEmail}</p>}
                </div>
                <div>
                  <label className={labelCls}>Admissions / Application Email</label>
                  <input type="email" value={form.admissionsEmail} onChange={(e) => update('admissionsEmail', e.target.value)} placeholder="admissions@institution.edu" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Public Contact Number</label>
                  <input type="tel" value={form.publicContactNumber} onChange={(e) => update('publicContactNumber', e.target.value)} placeholder="+1 000 000 0000" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Preferred Contact Method</label>
                  <select value={form.preferredContactMethod} onChange={(e) => update('preferredContactMethod', e.target.value)} className={inputCls}>
                    {CONTACT_METHODS.map((cm) => <option key={cm} value={cm}>{cm}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Admissions URL</label>
                  <input type="url" value={form.admissionsUrl} onChange={(e) => update('admissionsUrl', e.target.value)} placeholder="https://admissions.institution.edu" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Program Application URL</label>
                  <input type="url" value={form.programApplicationUrl} onChange={(e) => update('programApplicationUrl', e.target.value)} placeholder="https://apply.institution.edu" className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Contact Form URL</label>
                  <input type="url" value={form.contactFormUrl} onChange={(e) => update('contactFormUrl', e.target.value)} placeholder="https://institution.edu/contact" className={inputCls} />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-slate-100 dark:border-neutral-800 pb-3">
                Engagement Permissions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { key: 'allowDirectMessages', label: 'Allow Direct Messages' },
                    { key: 'allowPartnershipEnquiries', label: 'Allow Partnership Enquiries' },
                    { key: 'allowStartupApplications', label: 'Allow Startup Applications' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="p-3.5 rounded-xl bg-neutral-50/70 dark:bg-[#0D1117]/70 border border-slate-200/80 dark:border-neutral-800 space-y-2.5">
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{item.label}</p>
                    <YesNoToggle value={form[item.key]} onChange={(v) => update(item.key, v)} />
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl border p-4 sm:p-5 ${errors.isAuthorized ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/10' : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D]'}`}>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isAuthorized} onChange={(e) => update('isAuthorized', e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#FFC928] cursor-pointer" />
                <div className="space-y-0.5">
                  <span className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Authorization & Official Representation
                  </span>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    I verify that I am authorized to create and manage this institution page on Pitchers and that all submitted information is accurate.
                  </p>
                </div>
              </label>
              {errors.isAuthorized && <p className={`${errorCls} ml-7`}><AlertCircle className="w-3 h-3" />{errors.isAuthorized}</p>}
            </div>
          </div>
        )}

        {/* Sticky Footer */}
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
              <GraduationCap className="w-4 h-4" />
              <span>{isSubmitting ? 'Creating Institution...' : 'Create Institution Page'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
