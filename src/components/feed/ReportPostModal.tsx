import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check } from 'lucide-react';

export interface ReportReasonOption {
  id: string;
  title: string;
  description: string;
}

const REPORT_REASONS: ReportReasonOption[] = [
  {
    id: 'spam',
    title: 'Spam',
    description: 'The post contains content that is massively posted or otherwise misleading in nature.',
  },
  {
    id: 'unprofessional',
    title: 'Unprofessional',
    description: 'The content in the post is not suitable for a professional social network.',
  },
  {
    id: 'sexual',
    title: 'Sexual Content',
    description: 'Content that includes graphic sexual activity, nudity, or other types of sexual content.',
  },
  {
    id: 'irrelevant',
    title: 'Irrelevant',
    description: 'The post is irrelevant to me.',
  },
  {
    id: 'ai-slop',
    title: 'AI Slop',
    description: 'The post is low-effort, mass-produced AI-generated content.',
  },
];

interface ReportPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (selectedReasons: string[]) => void;
}

export const ReportPostModal: React.FC<ReportPostModalProps> = ({
  isOpen,
  onClose,
  onSubmitReport,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showValidationError, setShowValidationError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedIds([]);
      setShowValidationError(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const toggleReason = (id: string) => {
    setShowValidationError(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0) {
      setShowValidationError(true);
      return;
    }
    const labels = REPORT_REASONS.filter((r) => selectedIds.includes(r.id)).map((r) => r.title);
    onSubmitReport(labels);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-post-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-neutral-800">
          <h3
            id="report-post-modal-title"
            className="text-[15px] sm:text-base font-bold text-neutral-900 dark:text-white tracking-tight"
          >
            Why are you reporting this post?
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -mr-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            aria-label="Close report modal"
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>

        {/* Report Reason Options */}
        <div className="px-5 sm:px-6 py-5 space-y-4">
          {REPORT_REASONS.map((option) => {
            const isChecked = selectedIds.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => toggleReason(option.id)}
                className="w-full flex items-center gap-3.5 text-left group cursor-pointer focus:outline-none rounded-xl p-1 -m-1 hover:bg-neutral-50/90 dark:hover:bg-neutral-800/35 transition-colors"
                aria-pressed={isChecked}
              >
                <span
                  className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center shrink-0 transition-all ${
                    isChecked
                      ? 'bg-[#EF4444] border-[#EF4444] text-white shadow-2xs'
                      : 'bg-white dark:bg-[#0D1015] border-slate-300 dark:border-neutral-600 group-hover:border-slate-400 dark:group-hover:border-neutral-500'
                  }`}
                >
                  {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] sm:text-sm font-semibold text-neutral-900 dark:text-white leading-snug">
                    {option.title}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mt-0.5">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}

          {showValidationError && (
            <p className="text-xs font-medium text-red-500 pt-1 animate-in fade-in duration-150">
              Please select at least one reason to submit your report.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-neutral-50/80 dark:bg-neutral-900/40 border-t border-slate-200/80 dark:border-neutral-800 flex items-center justify-end">
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] border border-[#DC2626] text-white text-xs sm:text-[13px] font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            Report Post
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
