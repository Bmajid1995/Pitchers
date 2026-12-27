import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Rocket, 
  Sparkles, 
  ChevronRight, 
  Boxes, 
  GraduationCap, 
  Check, 
  ChevronDown, 
  Upload, 
  CheckCircle2, 
  X, 
  ExternalLink, 
  Info 
} from 'lucide-react';
import { Project, User, ViewType, Post, Job } from '../../types';
import { Avatar } from '../common/Avatar';
import { CompanyPageAdminView } from './CompanyPageAdminView';
import { StartupOnboardingForm } from './StartupOnboardingForm';
import { ProductOnboardingForm } from './ProductOnboardingForm';
import { InstitutionOnboardingForm } from './InstitutionOnboardingForm';

export type VentureKind = 'startup' | 'product' | 'institution';

interface CreateStartupPageProps {
  currentUser: User;
  onBack: () => void;
  onCreateStartup: (newStartup: Project) => void;
  onToast?: (msg: string) => void;
  onViewStartup?: (project: Project) => void;
  onSelectView?: (view: ViewType) => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onAddPost?: (post: Partial<Post>) => void;
  onAddJob?: (job: Partial<Job>) => void;
  activeCompanyProject?: Project | null;
  allProjects?: Project[];
  onToggleFollowProject?: (projectId: string) => void;
  posts?: Post[];
  onLikePost?: (postId: string) => void;
  onBookmarkPost?: (postId: string) => void;
  onRepost?: (postId: string) => void;
  onAddComment?: (postId: string, text: string, replyToCommentId?: string, replyToUser?: string, imageUrl?: string, authorOverride?: User) => void;
  onSharePost?: (post: Post) => void;
  onDeletePost?: (postId: string) => void;
  onAuthorClick?: (user: User) => void;
  onHashtagClick?: (tag: string) => void;
  onSendCandidateMessage?: (recipient: User, subject: string, body: string) => void;
}

// ----------------------------------------------------
// Entity Chooser Card Definitions (Screen 1)
// ----------------------------------------------------

const VENTURE_OPTIONS = [
  {
    id: 'startup' as VentureKind,
    title: 'Startup',
    subtitle: 'High-growth company or venture with scalable business model',
    description: 'Showcase your company, raise capital from angel syndicates, hire talent, and pitch your roadmap.',
    icon: Rocket,
    badge: 'Seed & Venture',
    badgeColor: 'bg-amber-500/10 text-[#B87A00] dark:text-[#FFC928] border-amber-500/20',
    colorClasses: 'from-amber-500/15 via-[#FFC928]/10 to-transparent border-[#FFC928]/40 hover:border-[#FFC928]',
    iconBg: 'bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928]',
    examples: 'e.g. OpenAI, Stripe, Linear, Voxel AI',
    features: ['Equity rounds & pitch deck', 'Founder team & roles', 'Traction & revenue milestones'],
    pillBadge: '🚀 Startup',
    slugPrefix: 'pitchedin.com/company/',
  },
  {
    id: 'product' as VentureKind,
    title: 'Product',
    subtitle: 'Standalone software, SaaS tool, physical product, or app',
    description: 'Launch your product to early adopters, collect feedback, share release versions, and drive sign-ups.',
    icon: Boxes,
    badge: 'Tools & Apps',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    colorClasses: 'from-blue-500/15 via-indigo-500/10 to-transparent border-blue-500/30 hover:border-blue-500',
    iconBg: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
    examples: 'e.g. Notion, Raycast, Figma plugin, Supabase UI',
    features: ['Pricing & license models', 'Changelog & beta access', 'Demo URL & platform tags'],
    pillBadge: '📦 Product',
    slugPrefix: 'pitchedin.com/product/',
  },
  {
    id: 'institution' as VentureKind,
    title: 'Educational Institution',
    subtitle: 'University, academy, coding bootcamp, or research lab',
    description: 'Connect students, researchers, alumni, and incubators with university spinouts and venture programs.',
    icon: GraduationCap,
    badge: 'Academia & Lab',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    colorClasses: 'from-emerald-500/15 via-teal-500/10 to-transparent border-emerald-500/30 hover:border-emerald-500',
    iconBg: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    examples: 'e.g. Stanford AI Lab, YC School, MIT Media Lab',
    features: ['Accreditation & faculty info', 'Degrees, diplomas & cohorts', 'Campus & research grants'],
    pillBadge: '🎓 Educational Institution',
    slugPrefix: 'pitchedin.com/institution/',
  },
];

const INDUSTRIES = [
  'Software Development',
  'Artificial Intelligence / Machine Learning',
  'Fintech & Financial Services',
  'Healthcare & Life Sciences',
  'E-Commerce & Retail',
  'Education & EdTech',
  'Media, Entertainment & Gaming',
  'Hardware, IoT & Robotics',
  'CleanTech, Energy & Climate',
  'Enterprise SaaS & Productivity',
  'Cybersecurity & Privacy',
  'Web3 & Blockchain',
  'Marketing & Advertising',
  'Design & Creative Services',
  'Non-Profit & Social Good',
  'Other'
];

const ORG_SIZES = [
  '0-1 employees (Solo founder)',
  '2-10 employees',
  '11-50 employees',
  '51-200 employees',
  '201-500 employees',
  '501-1,000 employees',
  '1,000+ employees'
];

const ORG_TYPES = [
  'Public Company',
  'Privately Held',
  'Self-Employed / Sole Proprietorship',
  'Non-Profit Organization',
  'Educational Institution / Academy',
  'Partnership / Syndicate',
  'Government Agency'
];

export const CreateStartupPage: React.FC<CreateStartupPageProps> = ({
  currentUser,
  onBack,
  onCreateStartup,
  onToast,
  onViewStartup,
  onSelectView,
  isDark = false,
  onToggleTheme,
  onAddPost,
  onAddJob,
  activeCompanyProject,
  allProjects = [],
  onToggleFollowProject,
  posts = [],
  onLikePost,
  onBookmarkPost,
  onRepost,
  onAddComment,
  onSharePost,
  onDeletePost,
  onAuthorClick,
  onHashtagClick,
  onSendCandidateMessage,
}) => {
  // Option selection: null means the user is on the 3-option chooser view
  const [selectedKind, setSelectedKind] = useState<VentureKind | null>(null);

  // Form fields matching the exact reference screenshot
  const [orgName, setOrgName] = useState('');
  const [companyEmail, setCompanyEmail] = useState(currentUser.email || '');
  const [urlSlug, setUrlSlug] = useState('');
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [orgSize, setOrgSize] = useState('');
  const [orgType, setOrgType] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState<string>('');
  const [tagline, setTagline] = useState('');
  const [about, setAbout] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);

  // UI state
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdProject, setCreatedProject] = useState<Project | null>(activeCompanyProject || null);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  useEffect(() => {
    if (activeCompanyProject) {
      setCreatedProject(activeCompanyProject);
    }
  }, [activeCompanyProject]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll on mount and step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedKind, createdProject]);

  // Generate slug automatically from org name if not manually modified
  const handleOrgNameChange = (val: string) => {
    setOrgName(val);
    if (!isSlugManuallyEdited) {
      const generatedSlug = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setUrlSlug(generatedSlug);
    }
  };

  const handleSlugChange = (val: string) => {
    setIsSlugManuallyEdited(true);
    // Lowercase letters, numbers and hyphens only
    const clean = val.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setUrlSlug(clean);
  };

  // Handle Logo Upload
  const handleFileProcess = (file: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      onToast?.('Please upload a PNG, JPG, or WebP image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onToast?.('File size exceeds 5MB limit');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setLogoPreview(e.target.result as string);
        setLogoFileName(file.name);
        onToast?.('Logo uploaded successfully');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  // Form validation matching reference
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyEmail.trim());
  const isNameValid = orgName.trim().length > 0;
  const isSlugValid = urlSlug.trim().length > 0;
  const isAboutValid = about.trim().length >= 100;
  const isFormValid = isNameValid && isEmailValid && isSlugValid && isAboutValid && isAuthorized;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      orgName: true,
      companyEmail: true,
      urlSlug: true,
      about: true,
      isAuthorized: true,
    });

    if (!isFormValid) {
      if (!isNameValid) onToast?.('Organization Name is required');
      else if (!isEmailValid) onToast?.('A valid Company Email is required');
      else if (!isSlugValid) onToast?.('PitchedIn URL is required');
      else if (!isAboutValid) onToast?.('About / Description must be at least 100 characters');
      else if (!isAuthorized) onToast?.('Please agree to the Terms for Pages');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const activeKind = selectedKind || 'startup';
      const kindLabel = activeKind === 'institution' ? 'Educational Institution' : activeKind === 'product' ? 'Product' : 'Startup';

      const newProject: Project = {
        id: `proj_${Date.now()}`,
        title: orgName.trim(),
        tagline: tagline.trim() || orgName.trim(),
        description: about.trim(),
        category: industry || kindLabel,
        creator: currentUser,
        starsCount: 1,
        stage: orgType || (activeKind === 'startup' ? 'Seed & Venture' : activeKind === 'product' ? 'Live Product' : 'Accredited'),
        tags: [
          kindLabel,
          industry || 'Technology',
          urlSlug.trim()
        ],
        link: website.trim() ? (website.startsWith('http') ? website : `https://${website}`) : undefined,
        ventureType: activeKind,
        logo: logoPreview || undefined,
        companyEmail: companyEmail.trim(),
        slug: urlSlug.trim(),
        orgSize: orgSize || undefined,
        orgType: orgType || undefined,
      };

      onCreateStartup(newProject);
      setCreatedProject(newProject);
      setIsSubmitting(false);
      onToast?.(`🚀 "${newProject.title}" organization page has been created!`);
    }, 450);
  };

  // ----------------------------------------------------
  // SCREEN 3: CREATED COMPANY ADMIN PAGE (Matches Screenshot)
  // ----------------------------------------------------
  if (createdProject) {
    return (
      <CompanyPageAdminView
        key={createdProject.id}
        project={createdProject}
        currentUser={currentUser}
        allProjects={allProjects}
        posts={posts}
        onBack={() => {
          setCreatedProject(null);
          onBack();
        }}
        onUpdateProject={(updated) => {
          setCreatedProject(updated);
          onCreateStartup(updated);
        }}
        onSelectCompany={(proj) => {
          setCreatedProject(proj);
          onViewStartup?.(proj);
        }}
        onToggleFollowProject={onToggleFollowProject}
        onSelectView={onSelectView}
        onToast={onToast}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onAddPost={onAddPost}
        onAddJob={onAddJob}
        onLikePost={onLikePost}
        onBookmarkPost={onBookmarkPost}
        onRepost={onRepost}
        onAddComment={onAddComment}
        onSharePost={onSharePost}
        onDeletePost={onDeletePost}
        onAuthorClick={onAuthorClick}
        onHashtagClick={onHashtagClick}
        onSendCandidateMessage={onSendCandidateMessage}
      />
    );
  }

  // ----------------------------------------------------
  // SCREEN 1: 3-OPTION CHOOSER (Step 1 of 2)
  // Matches Screenshot 8: Startup, Product, Educational Institution
  // ----------------------------------------------------
  if (!selectedKind) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-200">
        {/* Top Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors py-1.5 px-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Feed</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <span>Founders Suite</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-neutral-900 dark:text-white">Choose Entity Type</span>
          </div>
        </div>

        {/* Hero Header Banner */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-amber-500/10 via-[#FFC928]/10 to-orange-500/5 dark:from-[#FFC928]/15 dark:via-neutral-900/40 dark:to-neutral-900/20 border border-[#FFC928]/30 dark:border-neutral-800 p-6 sm:p-8">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFC928] text-neutral-950 text-[11px] font-bold shadow-xs">
                <Rocket className="w-3.5 h-3.5 fill-current" />
                <span>Pitchers Venture Creation Suite</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                What would you like to create?
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Select the type of organization or project you are building. We will tailor the launch form, discovery tags, and directory placement specifically for you.
              </p>
            </div>

            {/* Founder Badge */}
            <div className="shrink-0 bg-white/90 dark:bg-[#12161D]/90 backdrop-blur-md border border-slate-200/80 dark:border-neutral-800 rounded-2xl p-4 shadow-xs flex items-center gap-3">
              <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs sm:text-sm text-neutral-900 dark:text-white">
                    {currentUser.name}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
                </div>
                <p className="text-[11px] text-neutral-500">
                  Creator & Founder · @{currentUser.handle}
                </p>
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 inline-block">
                  ● Verified Publishing Access
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* The 3 Options Grid with tight spacing */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <span>Select an option to continue</span>
              <span className="text-xs font-normal text-neutral-400">(Step 1 of 2)</span>
            </h2>
            <span className="text-xs text-neutral-500">3 entity types available</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {VENTURE_OPTIONS.map((opt, idx) => {
              const Icon = opt.icon;
              return (
                <div
                  key={opt.id}
                  onClick={() => {
                    setSelectedKind(opt.id);
                    setTouched({});
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedKind(opt.id);
                      setTouched({});
                    }
                  }}
                  className="group relative flex flex-col justify-between rounded-2xl p-6 bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 hover:border-[#FFC928] dark:hover:border-[#FFC928] hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#FFC928]"
                >
                  <div className="space-y-4">
                    {/* Header line with badge and step number */}
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-2xl ${opt.iconBg} flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${opt.badgeColor}`}>
                        {opt.badge}
                      </span>
                    </div>

                    {/* Title & subtitle */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-neutral-400">0{idx + 1}.</span>
                        <h3 className="text-lg font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                          {opt.title}
                        </h3>
                      </div>
                      <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300 mt-1">
                        {opt.subtitle}
                      </p>
                    </div>

                    <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {opt.description}
                    </p>

                    {/* Bullet features */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-neutral-800/80">
                      {opt.features.map((feat) => (
                        <div key={feat} className="flex items-center gap-2 text-[11px] text-neutral-600 dark:text-neutral-300">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Example line */}
                    <p className="text-[11px] italic text-neutral-400 dark:text-neutral-500 pt-1">
                      {opt.examples}
                    </p>
                  </div>

                  {/* Button call to action */}
                  <div className="pt-6 mt-4">
                    <button
                      type="button"
                      className="w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-neutral-100 dark:bg-neutral-800/80 group-hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 group-hover:text-neutral-950 transition-all shadow-xs cursor-pointer"
                    >
                      <span>Create {opt.title}</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Helpful guidance info box */}
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800 flex items-start gap-3 text-xs text-neutral-500">
          <Sparkles className="w-4 h-4 text-[#FFC928] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-neutral-800 dark:text-neutral-200">
              Not sure which one to pick?
            </p>
            <p className="text-[11px] text-neutral-500">
              Choose <strong>Startup</strong> if you are building an incorporated business seeking investors. Choose <strong>Product</strong> for independent software, apps, or design tools. Choose <strong>Educational Institution</strong> for universities, bootcamps, and research institutes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // SCREEN 2A: DEDICATED 5-STEP STARTUP ONBOARDING WIZARD
  // ----------------------------------------------------
  if (selectedKind === 'startup') {
    return (
      <StartupOnboardingForm
        currentUser={currentUser}
        onBack={() => setSelectedKind(null)}
        onComplete={(newProject) => {
          onCreateStartup(newProject);
          setCreatedProject(newProject);
        }}
        onToast={onToast}
      />
    );
  }

  // ----------------------------------------------------
  // SCREEN 2B: DEDICATED 8-STEP PRODUCT ONBOARDING WIZARD
  // ----------------------------------------------------
  if (selectedKind === 'product') {
    return (
      <ProductOnboardingForm
        currentUser={currentUser}
        onBack={() => setSelectedKind(null)}
        onComplete={(newProject) => {
          onCreateStartup(newProject);
          setCreatedProject(newProject);
        }}
        onToast={onToast}
      />
    );
  }

  // ----------------------------------------------------
  // SCREEN 2C: DEDICATED 8-STEP EDUCATIONAL INSTITUTION WIZARD
  // ----------------------------------------------------
  if (selectedKind === 'institution') {
    return (
      <InstitutionOnboardingForm
        currentUser={currentUser}
        allProjects={allProjects}
        onBack={() => setSelectedKind(null)}
        onComplete={(newProject) => {
          onCreateStartup(newProject);
          setCreatedProject(newProject);
        }}
        onToast={onToast}
      />
    );
  }

  // Fallback setup form
  const currentOption = VENTURE_OPTIONS.find((o) => o.id === selectedKind) || VENTURE_OPTIONS[0];

  return (
    <div className="max-w-[820px] mx-auto space-y-6 pb-20 animate-in fade-in duration-200">
      
      {/* Top Navigation: < Back */}
      <div>
        <button
          type="button"
          onClick={() => setSelectedKind(null)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer py-1"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Page Heading with Badge */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white tracking-tight">
          Let's set up your organization page.
        </h1>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF6D9] dark:bg-amber-950/40 text-neutral-800 dark:text-amber-200 border border-[#F4DC8C] dark:border-amber-800/60 shadow-2xs">
          <span>{currentOption.pillBadge}</span>
        </span>
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ========================================================
            CARD 1: Name & basics
           ======================================================== */}
        <div className="bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200/90 dark:border-neutral-800 p-6 sm:p-8 space-y-6 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800">
            Name & basics
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Organization Name */}
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                Organization Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => handleOrgNameChange(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, orgName: true }))}
                placeholder="Enter your organization name..."
                className={`w-full px-4 py-3 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 transition-colors ${
                  touched.orgName && !isNameValid
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-200/90 dark:border-neutral-700/80 focus:border-[#FFC928]'
                }`}
              />
              {touched.orgName && !isNameValid && (
                <p className="text-[11px] text-red-500 font-medium">Organization name is required</p>
              )}
            </div>

            {/* Company Email */}
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                Company Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, companyEmail: true }))}
                placeholder="contact@yourcompany.com"
                className={`w-full px-4 py-3 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 transition-colors ${
                  touched.companyEmail && !isEmailValid
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-200/90 dark:border-neutral-700/80 focus:border-[#FFC928]'
                }`}
              />
              {touched.companyEmail && !isEmailValid && (
                <p className="text-[11px] text-red-500 font-medium">Please enter a valid email address</p>
              )}
            </div>
          </div>

          {/* PitchedIn URL */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              PitchedIn URL <span className="text-red-500">*</span>
            </label>
            <div className="flex rounded-lg overflow-hidden border border-slate-200/90 dark:border-neutral-700/80 focus-within:ring-2 focus-within:ring-[#FFC928]/40 focus-within:border-[#FFC928]">
              <span className="bg-[#F3F4F6] dark:bg-[#1A1F26] px-4 py-3 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-normal select-none border-r border-slate-200/90 dark:border-neutral-700/80 shrink-0 flex items-center">
                {currentOption.slugPrefix}
              </span>
              <input
                type="text"
                value={urlSlug}
                onChange={(e) => handleSlugChange(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, urlSlug: true }))}
                placeholder="your-company-name"
                className="flex-1 bg-[#F9FAFB] dark:bg-[#161B22] px-4 py-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none min-w-0"
              />
            </div>
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              Lowercase letters, numbers and hyphens only.
            </p>
            {touched.urlSlug && !isSlugValid && (
              <p className="text-[11px] text-red-500 font-medium">A unique URL slug is required</p>
            )}
          </div>
        </div>

        {/* ========================================================
            CARD 2: Website
           ======================================================== */}
        <div className="bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200/90 dark:border-neutral-800 p-6 sm:p-8 space-y-6 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800">
            Website
          </h2>

          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Company website
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://www.example.com"
              className="w-full px-4 py-3 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-colors"
            />
          </div>
        </div>

        {/* ========================================================
            CARD 3: Industry & details
           ======================================================== */}
        <div className="bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200/90 dark:border-neutral-800 p-6 sm:p-8 space-y-5 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800">
            Industry & details
          </h2>

          {/* Industry */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Industry
            </label>
            <div className="relative">
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full appearance-none px-4 py-3 pr-10 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-colors cursor-pointer"
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Organization size */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Organization size
            </label>
            <div className="relative">
              <select
                value={orgSize}
                onChange={(e) => setOrgSize(e.target.value)}
                className="w-full appearance-none px-4 py-3 pr-10 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-colors cursor-pointer"
              >
                <option value="">Select size</option>
                {ORG_SIZES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Organization type */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Organization type
            </label>
            <div className="relative">
              <select
                value={orgType}
                onChange={(e) => setOrgType(e.target.value)}
                className="w-full appearance-none px-4 py-3 pr-10 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-colors cursor-pointer"
              >
                <option value="">Select type</option>
                {ORG_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* ========================================================
            CARD 4: Logo
           ======================================================== */}
        <div className="bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200/90 dark:border-neutral-800 p-6 sm:p-8 space-y-5 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800">
            Logo
          </h2>

          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileProcess(e.target.files[0]);
              }
            }}
            accept="image/png, image/jpeg, image/webp, image/svg+xml"
            className="hidden"
          />

          {logoPreview ? (
            <div className="flex flex-col items-center justify-center p-6 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-[#F9FAFB] dark:bg-[#161B22]/50 space-y-3">
              <div className="relative group">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="w-24 h-24 rounded-2xl object-cover border border-slate-200 dark:border-neutral-700 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    setLogoPreview(null);
                    setLogoFileName('');
                  }}
                  className="absolute -top-2 -right-2 p-1.5 rounded-full bg-neutral-900 text-white hover:bg-red-600 transition-colors shadow-sm cursor-pointer"
                  title="Remove logo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate max-w-xs">
                  {logoFileName || 'organization-logo.png'}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-[#B87A00] dark:text-[#FFC928] hover:underline font-medium mt-1 cursor-pointer"
                >
                  Change logo
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDrop}
              className={`border border-dashed rounded-xl py-10 px-4 text-center cursor-pointer transition-all ${
                isDraggingFile
                  ? 'border-[#FFC928] bg-amber-50/40 dark:bg-amber-950/20'
                  : 'border-slate-200/90 dark:border-neutral-700/80 hover:bg-[#F9FAFB] dark:hover:bg-[#161B22]/60'
              }`}
            >
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-neutral-500 dark:text-neutral-400">
                  <Upload className="w-6 h-6 stroke-[1.75]" />
                </div>
                <p className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  Click to upload logo
                </p>
                <p className="text-xs text-neutral-400 dark:text-neutral-500">
                  Square format recommended · PNG or JPG up to 5MB
                </p>
              </div>
            </div>
          )}

          <p className="text-xs text-neutral-400 dark:text-neutral-500 text-center">
            300 × 300 px recommended · JPG or PNG
          </p>
        </div>

        {/* ========================================================
            CARD 5: Tagline & about
           ======================================================== */}
        <div className="bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200/90 dark:border-neutral-800 p-6 sm:p-8 space-y-6 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800">
            Tagline & about
          </h2>

          {/* Tagline */}
          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              What does your organization do?
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One-line tagline (optional)"
              className="w-full px-4 py-3 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-colors"
            />
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              Keep it punchy. Visible on your profile card.
            </p>
          </div>

          {/* About / Description */}
          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              About / Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={5}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, about: true }))}
              placeholder="Tell people what makes your organization unique... (min 100 characters)"
              className={`w-full px-4 py-3 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 resize-none transition-colors leading-relaxed ${
                touched.about && !isAboutValid
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-200/90 dark:border-neutral-700/80 focus:border-[#FFC928]'
              }`}
            />
            <div className="flex items-center justify-between text-xs pt-0.5">
              <span className={about.length >= 100 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-neutral-400'}>
                {about.length} / 100 min
              </span>
              {touched.about && !isAboutValid && (
                <span className="text-red-500 font-medium">
                  {100 - about.length > 0 ? `Need ${100 - about.length} more characters` : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================
            AUTHORIZATION & TERMS CHECKBOX
           ======================================================== */}
        <div className="pt-2">
          <label className="flex items-start gap-3 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={isAuthorized}
              onChange={(e) => {
                setIsAuthorized(e.target.checked);
                setTouched((prev) => ({ ...prev, isAuthorized: true }));
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-neutral-700 text-[#FFC928] focus:ring-[#FFC928] cursor-pointer"
            />
            <span className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-normal">
              I am an authorised representative of this organisation and agree to the{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTermsModal(true);
                }}
                className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-medium"
              >
                Terms for Pages
              </button>
              .
            </span>
          </label>
          {touched.isAuthorized && !isAuthorized && (
            <p className="text-[11px] text-red-500 font-medium mt-1 ml-7">
              You must confirm you are an authorised representative to proceed
            </p>
          )}
        </div>

        {/* ========================================================
            FOOTER: Terms of Service & Create Page Button
           ======================================================== */}
        <div className="flex items-center justify-between pt-4">
          <button
            type="button"
            onClick={() => setShowTermsModal(true)}
            className="text-xs sm:text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300 transition-colors cursor-pointer"
          >
            Terms of Service
          </button>

          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className={`px-8 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              isFormValid && !isSubmitting
                ? 'bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-900 shadow-xs cursor-pointer active:scale-95'
                : 'bg-[#FEE586]/60 text-neutral-500 cursor-not-allowed opacity-60'
            }`}
          >
            {isSubmitting ? 'Creating Page...' : 'Create Page'}
          </button>
        </div>

      </form>

      {/* ========================================================
          TERMS FOR PAGES MODAL
         ======================================================== */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928]" />
                <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                  Terms for Organization Pages
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 max-h-[60vh] overflow-y-auto pr-2 leading-relaxed">
              <p>
                By creating an organization page on PitchedIn, you represent and warrant that:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>You are an authorized representative of this organization with legal authority to create and manage its official presence.</li>
                <li>All details, contact information, descriptions, and logos provided are truthful, accurate, and up-to-date.</li>
                <li>You have all necessary rights, licenses, and permissions to use the organization name, trademark, branding, and assets.</li>
                <li>The page content does not violate any third-party intellectual property rights, confidentiality agreements, or privacy laws.</li>
                <li>You agree to comply with Pitchers Community Guidelines, anti-spam policies, and our overarching Terms of Service.</li>
              </ul>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs pt-1">
                Pitchers reserves the right to review, request verification, or remove pages that impersonate entities or violate terms.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-900 font-bold text-xs transition-colors cursor-pointer"
              >
                I Understand
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
