import React, { useState, useRef } from 'react';
import { 
  X, 
  Rocket, 
  Boxes, 
  GraduationCap, 
  ChevronRight,
  ChevronDown,
  Upload,
  Check
} from 'lucide-react';
import { Project, User } from '../../types';

interface CreateStartupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onCreateStartup: (newStartup: Project) => void;
  onToast?: (msg: string) => void;
}

type VentureKind = 'startup' | 'product' | 'institution';

const OPTIONS = [
  {
    id: 'startup' as VentureKind,
    title: 'Startup',
    subtitle: 'High-growth company with equity & founders',
    icon: Rocket,
    badge: 'Seed & Venture',
    pillBadge: '🚀 Startup',
    slugPrefix: 'pitchedin.com/company/',
    iconColor: 'bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928]',
  },
  {
    id: 'product' as VentureKind,
    title: 'Product',
    subtitle: 'Standalone software, SaaS tool, or app',
    icon: Boxes,
    badge: 'Tools & Apps',
    pillBadge: '📦 Product',
    slugPrefix: 'pitchedin.com/product/',
    iconColor: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'institution' as VentureKind,
    title: 'Educational Institution',
    subtitle: 'University, coding bootcamp, or research lab',
    icon: GraduationCap,
    badge: 'Academia & Lab',
    pillBadge: '🎓 Educational Institution',
    slugPrefix: 'pitchedin.com/institution/',
    iconColor: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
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

export const CreateStartupModal: React.FC<CreateStartupModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onCreateStartup,
  onToast,
}) => {
  const [selectedKind, setSelectedKind] = useState<VentureKind | null>(null);

  // Form fields
  const [orgName, setOrgName] = useState('');
  const [companyEmail, setCompanyEmail] = useState(currentUser.email || '');
  const [urlSlug, setUrlSlug] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [orgSize, setOrgSize] = useState('');
  const [orgType, setOrgType] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [tagline, setTagline] = useState('');
  const [about, setAbout] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentOption = OPTIONS.find((o) => o.id === selectedKind) || OPTIONS[0];

  const handleOrgNameChange = (val: string) => {
    setOrgName(val);
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setUrlSlug(generatedSlug);
  };

  const handleFileProcess = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setLogoPreview(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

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
      onToast?.('Please fill out all required fields');
      return;
    }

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
      tags: [kindLabel, industry || 'Technology', urlSlug.trim()],
      link: website.trim() ? (website.startsWith('http') ? website : `https://${website}`) : undefined,
      ventureType: activeKind,
      logo: logoPreview || undefined,
      companyEmail: companyEmail.trim(),
      slug: urlSlug.trim(),
      orgSize: orgSize || undefined,
      orgType: orgType || undefined,
    };

    onCreateStartup(newProject);
    onToast?.(`🚀 "${newProject.title}" organization page has been created!`);
    onClose();
    setSelectedKind(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/40">
          <div className="flex items-center gap-3">
            {selectedKind && (
              <button
                type="button"
                onClick={() => setSelectedKind(null)}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
                Back
              </button>
            )}
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              {selectedKind ? "Let's set up your organization page." : 'Choose Entity Type'}
            </h2>
            {selectedKind && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF6D9] text-neutral-800 border border-[#F4DC8C]">
                {currentOption.pillBadge}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!selectedKind ? (
            <div className="space-y-4">
              <p className="text-xs text-neutral-500">
                Select the type of organization or project you would like to set up:
              </p>
              <div className="grid grid-cols-1 gap-3">
                {OPTIONS.map((opt, idx) => {
                  const Icon = opt.icon;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedKind(opt.id)}
                      className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-neutral-800 hover:border-[#FFC928] bg-slate-50/40 dark:bg-[#161B22] hover:bg-white transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`w-10 h-10 rounded-xl ${opt.iconColor} flex items-center justify-center font-bold`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-neutral-400">0{idx + 1}.</span>
                            <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                              {opt.title}
                            </h3>
                          </div>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {opt.subtitle}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-neutral-400" />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Card 1: Name & basics */}
              <div className="space-y-4 border border-slate-200/80 dark:border-neutral-800 rounded-xl p-5 bg-white dark:bg-[#12161D]">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white pb-2 border-b border-slate-100 dark:border-neutral-800">
                  Name & basics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Organization Name *
                    </label>
                    <input
                      type="text"
                      value={orgName}
                      onChange={(e) => handleOrgNameChange(e.target.value)}
                      placeholder="Enter your organization name..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Company Email *
                    </label>
                    <input
                      type="email"
                      value={companyEmail}
                      onChange={(e) => setCompanyEmail(e.target.value)}
                      placeholder="contact@yourcompany.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    PitchedIn URL *
                  </label>
                  <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-neutral-700">
                    <span className="bg-[#F3F4F6] dark:bg-[#1A1F26] px-3 py-2 text-xs text-neutral-500 border-r border-slate-200 dark:border-neutral-700 select-none">
                      {currentOption.slugPrefix}
                    </span>
                    <input
                      type="text"
                      value={urlSlug}
                      onChange={(e) => setUrlSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="your-company-name"
                      className="flex-1 bg-[#F9FAFB] dark:bg-[#161B22] px-3 py-2 text-xs text-neutral-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-400">Lowercase letters, numbers and hyphens only.</p>
                </div>
              </div>

              {/* Card 2: Website */}
              <div className="space-y-3 border border-slate-200/80 dark:border-neutral-800 rounded-xl p-5 bg-white dark:bg-[#12161D]">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white pb-2 border-b border-slate-100 dark:border-neutral-800">
                  Website
                </h3>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Company website</label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://www.example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Card 3: Industry & details */}
              <div className="space-y-3 border border-slate-200/80 dark:border-neutral-800 rounded-xl p-5 bg-white dark:bg-[#12161D]">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white pb-2 border-b border-slate-100 dark:border-neutral-800">
                  Industry & details
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Industry</label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-700 dark:text-neutral-200"
                    >
                      <option value="">Select industry</option>
                      {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Organization size</label>
                    <select
                      value={orgSize}
                      onChange={(e) => setOrgSize(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-700 dark:text-neutral-200"
                    >
                      <option value="">Select size</option>
                      {ORG_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Organization type</label>
                    <select
                      value={orgType}
                      onChange={(e) => setOrgType(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-700 dark:text-neutral-200"
                    >
                      <option value="">Select type</option>
                      {ORG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Card 4: Logo */}
              <div className="space-y-3 border border-slate-200/80 dark:border-neutral-800 rounded-xl p-5 bg-white dark:bg-[#12161D]">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white pb-2 border-b border-slate-100 dark:border-neutral-800">
                  Logo
                </h3>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) handleFileProcess(e.target.files[0]);
                  }}
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-slate-200 dark:border-neutral-700 rounded-xl p-6 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161B22]"
                >
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="w-16 h-16 rounded-xl mx-auto object-cover" />
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 mx-auto text-neutral-400" />
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Click to upload logo</p>
                      <p className="text-[11px] text-neutral-400">Square format recommended · PNG or JPG up to 5MB</p>
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-neutral-400 text-center">300 × 300 px recommended · JPG or PNG</p>
              </div>

              {/* Card 5: Tagline & about */}
              <div className="space-y-3 border border-slate-200/80 dark:border-neutral-800 rounded-xl p-5 bg-white dark:bg-[#12161D]">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white pb-2 border-b border-slate-100 dark:border-neutral-800">
                  Tagline & about
                </h3>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    What does your organization do?
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="One-line tagline (optional)"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none"
                  />
                  <p className="text-[11px] text-neutral-400">Keep it punchy. Visible on your profile card.</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    About / Description *
                  </label>
                  <textarea
                    rows={4}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    placeholder="Tell people what makes your organization unique... (min 100 characters)"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none resize-none leading-relaxed"
                  />
                  <div className="text-[11px] text-neutral-400">
                    {about.length} / 100 min
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-neutral-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={isAuthorized}
                    onChange={(e) => setIsAuthorized(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#FFC928]"
                  />
                  <span>
                    I am an authorised representative of this organisation and agree to the Terms for Pages.
                  </span>
                </label>
              </div>

              {/* Footer CTA */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-neutral-800">
                <span className="text-xs text-neutral-500">Terms of Service</span>
                <button
                  type="submit"
                  disabled={!isFormValid}
                  className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
                    isFormValid
                      ? 'bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-900 cursor-pointer'
                      : 'bg-[#FEE586]/60 text-neutral-500 cursor-not-allowed opacity-60'
                  }`}
                >
                  Create Page
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
