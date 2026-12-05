import React, { useState, useEffect } from 'react';
import { 
  X, 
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
  ExternalLink
} from 'lucide-react';
import { Job } from '../../types';

interface JobDetailModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
  onApply: (jobId: string, note?: string) => void;
  onSaveJob: (jobId: string) => void;
  onOpenApplyModal?: (job: Job) => void;
  onToast?: (msg: string) => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  isOpen,
  onClose,
  onApply,
  onSaveJob,
  onOpenApplyModal,
  onToast,
}) => {
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applicantNote, setApplicantNote] = useState('');

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scroll on both html and body
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      setShowApplyForm(false);
      setApplicantNote('');
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !job) return null;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      if (onToast) onToast(`Copied link to ${job.title} at ${job.company}`);
    }
  };

  const handleSubmitApplication = () => {
    onApply(job.id, applicantNote.trim() || undefined);
    setShowApplyForm(false);
    if (onToast) onToast(`Application submitted to ${job.company}!`);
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
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              {/* Company Logo Badge */}
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-sm flex items-center justify-center shrink-0 shadow-sm font-mono tracking-wider">
                {getCompanyInitials(job.company)}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white leading-tight">
                    {job.title}
                  </h2>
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

            {/* Header Right Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onSaveJob(job.id)}
                className={`p-2 rounded-xl border border-slate-200 dark:border-neutral-800 transition-colors cursor-pointer ${
                  job.isSaved
                    ? 'bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] border-[#FFC928]/40'
                    : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
                title={job.isSaved ? 'Saved to bookmarks' : 'Save job'}
              >
                <Bookmark className={`w-4 h-4 ${job.isSaved ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="p-2 rounded-xl border border-slate-200 dark:border-neutral-800 text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                title="Share role"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Key Metrics / Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-slate-200/80 dark:border-neutral-800/80 text-xs">
            <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
              <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span className="truncate">{job.location}</span>
            </div>

            <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
              <DollarSign className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="truncate font-semibold">{job.salary}</span>
            </div>

            <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
              <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span>Posted {job.postedAt}</span>
            </div>

            <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
              <Users className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span className="tabular-nums">{job.applicantsCount} applicants</span>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-neutral-700 dark:text-neutral-300">
          
          {/* About the Role */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              About the Role
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
              {job.aboutRole || job.description}
            </p>
          </section>

          {/* Responsibilities */}
          {job.responsibilities && job.responsibilities.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Key Responsibilities
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm leading-relaxed">
                {job.responsibilities.map((resp, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928] mt-2 shrink-0" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Requirements & Qualifications */}
          {job.requirements && job.requirements.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                What We Look For
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm leading-relaxed">
                {job.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Tags & Tech Stack */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              Skills & Core Technologies
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-slate-200/60 dark:border-neutral-700/60"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          {/* Benefits & Perks */}
          {job.benefits && job.benefits.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>Benefits & Offerings</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {job.benefits.map((benefit, i) => (
                  <div 
                    key={i} 
                    className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-slate-200/80 dark:border-neutral-700/60 flex items-start gap-2"
                  >
                    <span className="text-[#B87A00] dark:text-[#FFC928] font-bold">✓</span>
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* About Company */}
          {job.companyOverview && (
            <section className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800 space-y-1.5 text-xs">
              <div className="flex items-center gap-2 font-bold text-neutral-900 dark:text-white">
                <Building2 className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>About {job.company}</span>
              </div>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {job.companyOverview}
              </p>
              {job.teamSize && (
                <p className="text-[11px] text-neutral-400 pt-1">
                  Team size: <span className="font-semibold text-neutral-700 dark:text-neutral-300">{job.teamSize}</span>
                </p>
              )}
            </section>
          )}

          {/* In-Modal Quick Apply Note Section */}
          {showApplyForm && !job.isApplied && (
            <div className="p-4 rounded-2xl bg-[#FFC928]/10 border border-[#FFC928]/30 space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
                  <span>Attach Pitch Note (Optional)</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowApplyForm(false)}
                  className="text-[11px] text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-xs">
                <span className="font-semibold text-neutral-900 dark:text-white">Alex Rivera</span>
                <span className="text-neutral-400"> (arivera@pitchers.co)</span>
                <p className="text-[11px] text-neutral-500 mt-0.5">Pitchers Verified Portfolio & Credentials will be linked</p>
              </div>

              <textarea
                value={applicantNote}
                onChange={(e) => setApplicantNote(e.target.value)}
                placeholder="Write a brief note introducing your experience and interest in this role..."
                rows={3}
                className="w-full p-2.5 rounded-xl bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleSubmitApplication}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Confirm & Send Pitch Application</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Sticky Bottom Footer */}
        <div className="p-4 sm:px-6 py-3.5 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs">
            {job.isApplied ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Application Submitted</span>
              </span>
            ) : (
              <span className="text-neutral-500 hidden sm:inline">
                Hiring team is actively reviewing candidates
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Back to Roles
            </button>

            {job.isApplied ? (
              <button
                type="button"
                disabled
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed"
              >
                Applied
              </button>
            ) : showApplyForm ? null : (
              <button
                type="button"
                onClick={() => {
                  if (onOpenApplyModal) {
                    onOpenApplyModal(job);
                  } else {
                    setShowApplyForm(true);
                  }
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <span>Easy Apply</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
