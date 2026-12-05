import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { SkillItem } from '../../types';

interface SkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  skills: SkillItem[];
  onAddSkill: (name: string) => void;
  onDeleteSkill: (id: string) => void;
}

export const SkillModal: React.FC<SkillModalProps> = ({
  isOpen,
  onClose,
  skills,
  onAddSkill,
  onDeleteSkill,
}) => {
  const [newSkill, setNewSkill] = useState('');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    onAddSkill(newSkill.trim());
    setNewSkill('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Manage Skills
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Add Skill Input */}
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Add new skill (e.g. Design Systems, React)..."
            className="flex-1 px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
          />
          <button
            type="submit"
            disabled={!newSkill.trim()}
            className="px-4 py-2 bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-semibold rounded-xl disabled:opacity-40 transition-colors"
          >
            Add
          </button>
        </form>

        {/* Existing skills list */}
        <div className="space-y-2 max-h-60 overflow-y-auto pt-2">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-slate-100 dark:border-neutral-800 text-xs"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-neutral-900 dark:text-white">
                  {skill.name}
                </span>
                <span className="text-[11px] text-neutral-400 tabular-nums">
                  · {skill.endorsements} endorsements
                </span>
              </div>
              <button
                type="button"
                onClick={() => onDeleteSkill(skill.id)}
                className="text-neutral-400 hover:text-red-500 p-1 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold rounded-xl"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
