import React, { useState } from 'react';
import { X, Download, Copy, Check, Printer, FileText } from 'lucide-react';
import { User } from '../../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, user }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const resumeText = `=====================================================
${user.name.toUpperCase()}
${user.role} ${user.company ? `at ${user.company}` : ''}
Location: ${user.location || 'Global'}
Email: ${user.email || 'nauman.za01@gmail.com'}
Website: ${user.website || 'https://chnouman.design'}
=====================================================

ABOUT
${user.about || user.bio || 'Product Designer & UI/UX Architect.'}

EXPERIENCE
${(user.experiences || [])
  .map(
    (exp) =>
      `• ${exp.title} | ${exp.company} (${exp.startDate} - ${exp.endDate || 'Present'})\n  ${exp.description || ''}`
  )
  .join('\n\n')}

EDUCATION
${(user.education || [])
  .map(
    (edu) =>
      `• ${edu.degree} | ${edu.school} (${edu.startDate} - ${edu.endDate || 'Present'})\n  ${edu.description || ''}`
  )
  .join('\n\n')}

SKILLS
${(user.skills || []).map((s) => s.name).join(' · ')}
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(resumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([resumeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${user.handle}_pitchers_profile.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Export Profile & Resume
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          <p className="text-neutral-500">
            Export a clean, professional executive summary of {user.name}'s Pitchers portfolio.
          </p>

          <pre className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-[11px] font-mono text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap max-h-64 overflow-y-auto leading-relaxed">
            {resumeText}
          </pre>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            <button
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-semibold shadow-xs transition-transform active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .txt</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-medium"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
