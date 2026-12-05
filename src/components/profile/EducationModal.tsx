import React, { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { EducationItem } from '../../types';

interface EducationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (edu: EducationItem) => void;
  onDelete?: (id: string) => void;
  initialEducation?: EducationItem | null;
}

export const EducationModal: React.FC<EducationModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialEducation,
}) => {
  const [degree, setDegree] = useState(initialEducation?.degree || '');
  const [school, setSchool] = useState(initialEducation?.school || '');
  const [startDate, setStartDate] = useState(initialEducation?.startDate || '');
  const [endDate, setEndDate] = useState(initialEducation?.endDate || '');
  const [description, setDescription] = useState(initialEducation?.description || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!degree.trim() || !school.trim()) return;

    onSave({
      id: initialEducation?.id || `edu_${Date.now()}`,
      degree: degree.trim(),
      school: school.trim(),
      startDate: startDate.trim(),
      endDate: endDate.trim(),
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            {initialEducation ? 'Edit Education' : 'Add Education'}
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
              Degree / Program *
            </label>
            <input
              type="text"
              required
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="e.g. B.S. in Computer Science & HCI"
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div>
            <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
              University / Institution *
            </label>
            <input
              type="text"
              required
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="e.g. University of California, Berkeley"
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Start Year *
              </label>
              <input
                type="text"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="e.g. 2017"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                End Year (or Expected)
              </label>
              <input
                type="text"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="e.g. 2021"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
              Description / Honors
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Relevant coursework, academic projects, or student leadership..."
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-neutral-800">
            {initialEducation && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialEducation.id);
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
                Save Education
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
