import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Upload, 
  FileText, 
  CheckCircle2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Linkedin, 
  Briefcase, 
  Calendar, 
  ShieldCheck, 
  Trash2, 
  Sparkles, 
  Check, 
  Clock, 
  DollarSign, 
  Building2,
  Share2,
  ExternalLink
} from 'lucide-react';
import { Job } from '../../types';

export interface JobApplicationFormData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  portfolioUrl: string;
  linkedinUrl: string;
  experienceYears: string;
  noticePeriod: string;
  workAuthorization: 'yes' | 'no';
  resumeFileName: string;
  pitchNote: string;
}

interface JobApplyViewProps {
  job: Job;
  onBack: () => void;
  onSubmit: (jobId: string, data: JobApplicationFormData) => void;
  onToast?: (msg: string) => void;
  onExploreMoreJobs?: () => void;
}

export const JobApplyView: React.FC<JobApplyViewProps> = ({
  job,
  onBack,
  onSubmit,
  onToast,
  onExploreMoreJobs,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<JobApplicationFormData>({
    fullName: 'Alex Rivera',
    email: 'arivera@pitchers.co',
    phone: '+44 7700 900123',
    location: 'London, UK',
    portfolioUrl: 'https://alexrivera.design',
    linkedinUrl: 'https://linkedin.com/in/alexrivera-design',
    experienceYears: '5-8 years',
    noticePeriod: '1 month notice',
    workAuthorization: 'yes',
    resumeFileName: 'Alex_Rivera_Design_Resume_2026.pdf',
    pitchNote: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Scroll to top when opening the apply screen
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleInputChange = (field: keyof JobApplicationFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        resumeFileName: file.name,
      }));
      if (onToast) onToast(`Uploaded ${file.name}`);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email address is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.location.trim()) newErrors.location = 'Current location is required';
    if (!formData.resumeFileName) newErrors.resumeFileName = 'Resume/CV attachment is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      if (onToast) onToast('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      onSubmit(job.id, formData);
      if (onToast) onToast(`Application submitted to ${job.company}!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 450);
  };

  const getCompanyInitials = (name: string) => {
    return name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  // SUCCESS SCREEN: Shown after submitting application
  if (isSubmitted) {
    return (
      <div className="w-full space-y-6 animate-in fade-in duration-200">
        {/* Back navigation */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Jobs</span>
        </button>

        {/* Success Card */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-6 sm:p-10 shadow-xs text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="max-w-md space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
              Application Submitted!
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Your application for <span className="font-semibold text-neutral-900 dark:text-white">{job.title}</span> at <span className="font-semibold text-neutral-900 dark:text-white">{job.company}</span> has been received.
            </p>
          </div>

          {/* Application Receipt Summary */}
          <div className="w-full max-w-md bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800 rounded-2xl p-4 text-left text-xs space-y-2.5">
            <div className="flex justify-between text-neutral-500">
              <span>Candidate Name:</span>
              <span className="font-semibold text-neutral-900 dark:text-white">{formData.fullName}</span>
            </div>
            <div className="flex justify-between text-neutral-500">
              <span>Confirmation Email:</span>
              <span className="font-semibold text-neutral-900 dark:text-white">{formData.email}</span>
            </div>
            <div className="flex justify-between text-neutral-500">
              <span>Attached Resume:</span>
              <span className="font-semibold text-neutral-900 dark:text-white">{formData.resumeFileName}</span>
            </div>
            <div className="flex justify-between text-neutral-500">
              <span>Status:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Under Review
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              Back to Jobs List
            </button>
            {onExploreMoreJobs && (
              <button
                type="button"
                onClick={onExploreMoreJobs}
                className="px-5 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                Explore More Roles
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // DEDICATED SEPARATE APPLICATION SCREEN
  return (
    <div className="w-full space-y-5 animate-in fade-in duration-150">
      
      {/* Top Navigation Bar with Back Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Jobs</span>
        </button>

        <span className="text-[11px] font-semibold text-neutral-400">
          Easy Apply · Complete Profile Attached
        </span>
      </div>

      {/* Hero Role Summary Card */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-sm flex items-center justify-center shrink-0 shadow-xs font-mono">
              {getCompanyInitials(job.company)}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white leading-tight">
                  {job.title}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] border border-[#FFC928]/30">
                  {job.type}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                <span className="font-semibold text-neutral-900 dark:text-white">
                  {job.company}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Startup
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Highlights Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100 dark:border-neutral-800/80 text-xs text-neutral-600 dark:text-neutral-300">
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-2 truncate">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate font-semibold">{job.salary}</span>
          </div>
          <div className="flex items-center gap-2 truncate">
            <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span>Posted {job.postedAt}</span>
          </div>
          <div className="flex items-center gap-2 truncate">
            <Building2 className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="truncate">{job.applicantsCount} applicants</span>
          </div>
        </div>
      </div>

      {/* Main Application Form Container */}
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Section 1: Personal & Contact Information */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-neutral-800">
            <User className="w-4 h-4 text-[#FFC928]" />
            <h2 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              1. Personal & Contact Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border ${
                    errors.fullName ? 'border-red-500' : 'border-slate-200 dark:border-neutral-800'
                  } text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]`}
                />
              </div>
              {errors.fullName && <p className="text-[11px] text-red-500 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="e.g. alex@example.com"
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border ${
                    errors.email ? 'border-red-500' : 'border-slate-200 dark:border-neutral-800'
                  } text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]`}
                />
              </div>
              {errors.email && <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="e.g. +44 7700 900123"
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border ${
                    errors.phone ? 'border-red-500' : 'border-slate-200 dark:border-neutral-800'
                  } text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]`}
                />
              </div>
              {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Current Location / City <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="e.g. London, UK (or Remote)"
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border ${
                    errors.location ? 'border-red-500' : 'border-slate-200 dark:border-neutral-800'
                  } text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]`}
                />
              </div>
              {errors.location && <p className="text-[11px] text-red-500 mt-1">{errors.location}</p>}
            </div>
          </div>
        </div>

        {/* Section 2: Online Presence & Portfolio */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-neutral-800">
            <Globe className="w-4 h-4 text-[#FFC928]" />
            <h2 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              2. Portfolio & Online Presence
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Portfolio / Personal Website URL
              </label>
              <div className="relative">
                <Globe className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="url"
                  value={formData.portfolioUrl}
                  onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                  placeholder="https://yourportfolio.com"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                LinkedIn / GitHub Profile URL
              </label>
              <div className="relative">
                <Linkedin className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="url"
                  value={formData.linkedinUrl}
                  onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Experience & Availability */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-neutral-800">
            <Calendar className="w-4 h-4 text-[#FFC928]" />
            <h2 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              3. Experience & Availability
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Years of Relevant Experience
              </label>
              <select
                value={formData.experienceYears}
                onChange={(e) => handleInputChange('experienceYears', e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] cursor-pointer"
              >
                <option value="1-2 years">1 – 2 years</option>
                <option value="3-5 years">3 – 5 years</option>
                <option value="5-8 years">5 – 8 years</option>
                <option value="8+ years">8+ years (Senior / Principal)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Earliest Start Date / Notice Period
              </label>
              <select
                value={formData.noticePeriod}
                onChange={(e) => handleInputChange('noticePeriod', e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] cursor-pointer"
              >
                <option value="Immediately">Immediately (No notice period)</option>
                <option value="2 weeks notice">2 weeks notice</option>
                <option value="1 month notice">1 month notice</option>
                <option value="2+ months notice">2+ months notice</option>
              </select>
            </div>
          </div>

          {/* Legal Work Authorization */}
          <div className="pt-1">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Are you legally authorized to work in this location?
            </label>
            <div className="flex items-center gap-5 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-neutral-800 dark:text-neutral-200">
                <input
                  type="radio"
                  name="workAuthorization"
                  checked={formData.workAuthorization === 'yes'}
                  onChange={() => handleInputChange('workAuthorization', 'yes')}
                  className="accent-[#FFC928] w-4 h-4 cursor-pointer"
                />
                <span>Yes, fully authorized</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-neutral-800 dark:text-neutral-200">
                <input
                  type="radio"
                  name="workAuthorization"
                  checked={formData.workAuthorization === 'no'}
                  onChange={() => handleInputChange('workAuthorization', 'no')}
                  className="accent-[#FFC928] w-4 h-4 cursor-pointer"
                />
                <span>No, will require visa sponsorship</span>
              </label>
            </div>
          </div>
        </div>

        {/* Section 4: Resume / CV Upload */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-neutral-800">
            <FileText className="w-4 h-4 text-[#FFC928]" />
            <h2 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              4. Resume / CV Attachment <span className="text-red-500">*</span>
            </h2>
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".pdf,.doc,.docx" 
            className="hidden" 
          />

          {formData.resumeFileName ? (
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 font-bold text-xs">
                  PDF
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-semibold text-neutral-900 dark:text-white truncate">
                    {formData.resumeFileName}
                  </p>
                  <p className="text-[11px] text-neutral-400">Attached & ready for review</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => handleInputChange('resumeFileName', '')}
                  className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors cursor-pointer"
                  title="Remove attachment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 border-2 border-dashed ${
                errors.resumeFileName ? 'border-red-400 bg-red-50/20' : 'border-slate-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/30 hover:border-[#FFC928]'
              } rounded-2xl text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2`}
            >
              <div className="w-12 h-12 rounded-full bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  Click to browse and upload your Resume / CV
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Supported formats: PDF, DOCX up to 10MB
                </p>
              </div>
            </div>
          )}
          {errors.resumeFileName && <p className="text-[11px] text-red-500">{errors.resumeFileName}</p>}
        </div>

        {/* Section 5: Note to Hiring Lead */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-neutral-800">
            <Sparkles className="w-4 h-4 text-[#FFC928]" />
            <h2 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              5. Note to Hiring Lead (Optional)
            </h2>
          </div>

          <textarea
            value={formData.pitchNote}
            onChange={(e) => handleInputChange('pitchNote', e.target.value)}
            placeholder={`Introduce yourself or describe what excites you about joining ${job.company} as ${job.title}...`}
            rows={4}
            className="w-full p-3.5 text-xs sm:text-[13px] rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] leading-relaxed"
          />
        </div>

        {/* Verified Profile Linkage Banner */}
        <div className="p-4 rounded-3xl bg-[#FFC928]/10 border border-[#FFC928]/30 flex items-center gap-3.5 text-xs">
          <ShieldCheck className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928] shrink-0" />
          <div className="text-neutral-800 dark:text-neutral-200">
            <span className="font-bold">Pitchers Profile Attached: </span>
            Your verified credentials, references, and public projects will be seamlessly forwarded with your application.
          </div>
        </div>

        {/* Screen Action Footer Bar */}
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-4 sm:px-6 flex items-center justify-between shadow-xs">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-2"
          >
            {isSubmitting ? (
              <span>Submitting Application...</span>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Submit Application to {job.company}</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
