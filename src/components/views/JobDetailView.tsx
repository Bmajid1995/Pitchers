import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  DollarSign, 
  Briefcase, 
  Clock, 
  Users, 
  Bookmark, 
  Share2, 
  CheckCircle2, 
  Building2, 
  Sparkles, 
  Send, 
  ArrowRight,
  ShieldCheck,
  Gift,
  ExternalLink,
  ChevronRight,
  Check
} from 'lucide-react';
import { Job } from '../../types';
import { JobShareModal } from './JobShareModal';

interface JobDetailViewProps {
  job: Job;
  onBack: () => void;
  onApply: (jobId: string, note?: string) => void;
  onSaveJob: (jobId: string) => void;
  onOpenApply: (job: Job) => void;
  onReshareJob?: (job: Job, comment: string) => void;
  onToast?: (msg: string) => void;
}

export const JobDetailView: React.FC<JobDetailViewProps> = ({
  job,
  onBack,
  onApply,
  onSaveJob,
  onOpenApply,
  onReshareJob,
  onToast,
}) => {
  const [showInlineApply, setShowInlineApply] = useState(false);
  const [inlineNote, setInlineNote] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Scroll to top when opening the dedicated job page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [job.id]);

  const handleShare = () => {
    setIsShareModalOpen(true);
  };

  const handleInlineSubmit = () => {
    onApply(job.id, inlineNote.trim() || undefined);
    setShowInlineApply(false);
    onToast?.(`Pitch application submitted to ${job.company}!`);
  };

  const getCompanyInitials = (name: string) => {
    return name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="w-full space-y-6 pb-24 md:pb-12 animate-in fade-in duration-200">
      
      {/* ========================================================
          TOP BREADCRUMB & BACK NAVIGATION
          ======================================================== */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-1.5 text-xs min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Back to Roles</span>
          </button>

          <span className="text-neutral-400 shrink-0">/</span>
          <span className="text-neutral-500 font-medium truncate max-w-[90px] sm:max-w-[120px] shrink-0">
            {job.company}
          </span>
          <span className="text-neutral-400 shrink-0 hidden md:inline">/</span>
          <span className="text-neutral-900 dark:text-white font-bold truncate min-w-0 hidden md:inline">
            {job.title}
          </span>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSaveJob(job.id)}
            className={`px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              job.isSaved
                ? 'bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] border-[#FFC928]/40 shadow-xs'
                : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
            title={job.isSaved ? 'Saved to bookmarks' : 'Save role'}
          >
            <Bookmark className={`w-3.5 h-3.5 shrink-0 ${job.isSaved ? 'fill-current text-[#D99B00] dark:text-[#FFC928]' : ''}`} />
            <span className="hidden sm:inline">{job.isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
            title="Share role"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Share</span>
          </button>

          {job.isApplied ? (
            <span className="px-3.5 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-500 text-xs font-bold border border-slate-200 dark:border-neutral-700 whitespace-nowrap shrink-0">
              ✓ Applied
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onOpenApply(job)}
              className="px-3.5 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Easy Apply</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* ========================================================
          HERO HEADER CARD (Matches Screenshot 9 layout)
          ======================================================== */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            {/* Company Monogram Badge */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-base sm:text-lg flex items-center justify-center shrink-0 shadow-md font-mono tracking-wider">
              {job.companyLogo ? (
                <img src={job.companyLogo} alt={job.company} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                getCompanyInitials(job.company)
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white tracking-tight">
                  {job.title}
                </h1>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] border border-[#FFC928]/40">
                  {job.type}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 pt-0.5">
                <span className="font-bold text-neutral-900 dark:text-white">
                  {job.company}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Startup</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Metadata Badges Row (Matches Screenshot 9) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-neutral-800/80 text-xs text-neutral-600 dark:text-neutral-300">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-500 flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <span className="truncate font-medium">{job.location}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
            <span className="truncate font-bold text-neutral-900 dark:text-white">{job.salary}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-500 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium">Posted {job.postedAt}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
              <Users className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium tabular-nums">{job.applicantsCount} applicants</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          MAIN BODY: Content Sections (Matches Screenshot 9)
          ======================================================== */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-8">
        
        {/* SECTION 1: ABOUT THE ROLE */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-1 h-3.5 bg-[#FFC928] rounded-full" />
            <h2 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              ABOUT THE ROLE
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-neutral-800 dark:text-neutral-200">
            {job.aboutRole || job.description}
          </p>
        </section>

        {/* SECTION 2: KEY RESPONSIBILITIES (Yellow bullets matching screenshot) */}
        {job.responsibilities && job.responsibilities.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3.5 bg-[#FFC928] rounded-full" />
              <h2 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                KEY RESPONSIBILITIES
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm sm:text-base leading-relaxed text-neutral-800 dark:text-neutral-200">
              {job.responsibilities.map((resp, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#FFC928] mt-2 shrink-0 shadow-2xs" />
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* SECTION 3: WHAT WE LOOK FOR (Green checkmarks matching screenshot) */}
        {job.requirements && job.requirements.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3.5 bg-emerald-500 rounded-full" />
              <h2 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                WHAT WE LOOK FOR
              </h2>
            </div>
            <ul className="space-y-3 text-sm sm:text-base leading-relaxed text-neutral-800 dark:text-neutral-200">
              {job.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* SECTION 4: SKILLS & CORE TECHNOLOGIES */}
        {job.tags && job.tags.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3.5 bg-[#FFC928] rounded-full" />
              <h2 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                SKILLS & CORE TECHNOLOGIES
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-semibold border border-slate-200/80 dark:border-neutral-700/80"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 5: BENEFITS & PERKS */}
        {job.benefits && job.benefits.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3.5 bg-[#FFC928] rounded-full" />
              <h2 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928]" />
                <span>BENEFITS & OFFERINGS</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              {job.benefits.map((benefit, i) => (
                <div 
                  key={i} 
                  className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-200/80 dark:border-neutral-800 flex items-start gap-2.5"
                >
                  <span className="text-[#D99B00] dark:text-[#FFC928] font-bold text-sm">✓</span>
                  <span className="text-neutral-800 dark:text-neutral-200 leading-snug">{benefit}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 6: ABOUT THE COMPANY */}
        {job.companyOverview && (
          <section className="p-5 sm:p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800 space-y-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-bold text-neutral-900 dark:text-white">
              <Building2 className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
              <span>About {job.company}</span>
            </div>
            <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {job.companyOverview}
            </p>
            {job.teamSize && (
              <p className="text-xs text-neutral-500 pt-1">
                Team size: <span className="font-semibold text-neutral-800 dark:text-neutral-200">{job.teamSize}</span>
              </p>
            )}
          </section>
        )}

        {/* INLINE QUICK APPLY NOTE (OPTIONAL) */}
        {showInlineApply && !job.isApplied && (
          <div className="p-5 rounded-2xl bg-[#FFC928]/10 border border-[#FFC928]/30 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
                <span>Attach Quick Pitch Note (Optional)</span>
              </span>
              <button
                type="button"
                onClick={() => setShowInlineApply(false)}
                className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <textarea
              value={inlineNote}
              onChange={(e) => setInlineNote(e.target.value)}
              placeholder="Write a brief note introducing your experience and why you are interested in this role..."
              rows={4}
              className="w-full p-3 rounded-xl bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-xs sm:text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleInlineSubmit}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs cursor-pointer flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Confirm & Submit Pitch Application</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* ========================================================
          BOTTOM FLOATING / STICKY ACTION BAR (Matches Screenshot 9 footer)
          ======================================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#12161D]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-neutral-800 py-3.5 px-4 sm:px-8 shadow-lg">
        <div className="max-w-[956px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            {job.isApplied ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Application Submitted</span>
              </span>
            ) : (
              <span className="text-neutral-600 dark:text-neutral-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium">Hiring team is actively reviewing candidates</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Back to Roles
            </button>

            {job.isApplied ? (
              <button
                type="button"
                disabled
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed whitespace-nowrap shrink-0"
              >
                Applied
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenApply(job)}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Easy Apply</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Job Share Popup Modal */}
      <JobShareModal
        job={job}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onReshareJob={onReshareJob}
        onToast={onToast}
      />

    </div>
  );
};
