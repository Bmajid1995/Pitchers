import React, { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { ExperienceItem } from '../../types';

interface ExperienceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (experience: ExperienceItem) => void;
  onDelete?: (id: string) => void;
  initialExperience?: ExperienceItem | null;
}

export const ExperienceModal: React.FC<ExperienceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialExperience,
}) => {
  const [title, setTitle] = useState(initialExperience?.title || '');
  const [company, setCompany] = useState(initialExperience?.company || '');
  const [location, setLocation] = useState(initialExperience?.location || '');
  const [startDate, setStartDate] = useState(initialExperience?.startDate || '');
  const [endDate, setEndDate] = useState(initialExperience?.endDate || '');
  const [current, setCurrent] = useState(initialExperience?.current || false);
  const [description, setDescription] = useState(initialExperience?.description || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) return;

    onSave({
      id: initialExperience?.id || `exp_${Date.now()}`,
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      startDate: startDate.trim(),
      endDate: current ? 'Present' : endDate.trim(),
      current,
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            {initialExperience ? 'Edit Experience' : 'Add Experience'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          <div>
            <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
              Role Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lead UI/UX Architect"
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Company *
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. ScaleCraft Labs"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. San Francisco, CA"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Start Year / Date *
              </label>
              <input
                type="text"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="e.g. 2023"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                End Year / Date
              </label>
              <input
                type="text"
                disabled={current}
                value={current ? 'Present' : endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="e.g. Present"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white disabled:opacity-50 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="currentRole"
              checked={current}
              onChange={(e) => setCurrent(e.target.checked)}
              className="accent-[#FFC928] w-4 h-4 rounded cursor-pointer"
            />
            <label htmlFor="currentRole" className="text-neutral-700 dark:text-neutral-300 font-medium cursor-pointer">
              I am currently working in this role
            </label>
          </div>

          <div>
            <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
              Description / Responsibilities
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Highlight major achievements, technologies used, or products launched..."
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-neutral-800">
            {initialExperience && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialExperience.id);
                  onClose();
                }}
                className="flex items-center gap-1.5 text-red-500 hover:text-red-700 font-medium"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-semibold shadow-xs"
              >
                Save Experience
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
