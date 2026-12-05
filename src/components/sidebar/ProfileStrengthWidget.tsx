import React from 'react';
import { TrendingUp, Award, Eye, Search, ArrowRight, Sparkles } from 'lucide-react';
import { User } from '../../types';

interface ProfileStrengthWidgetProps {
  currentUser: User;
  onViewProfile: () => void;
  postsCount?: number;
}

export const ProfileStrengthWidget: React.FC<ProfileStrengthWidgetProps> = ({
  currentUser,
  onViewProfile,
}) => {
  // Dynamic profile completion evaluation
  const hasBasic = Boolean(currentUser.name && (currentUser.role || currentUser.location));
  const hasPhoto = Boolean(currentUser.avatar);
  const hasBio = Boolean(currentUser.about || currentUser.bio);
  const hasExp = Boolean(currentUser.experiences && currentUser.experiences.length > 0);
  const hasSkills = Boolean(currentUser.skills && currentUser.skills.length > 0);

  const checklist = [
    { label: 'Basic Info', done: hasBasic, weight: 20 },
    { label: 'Profile Photo', done: hasPhoto, weight: 20 },
    { label: 'Bio & Pitch', done: hasBio, weight: 20 },
    { label: 'Experience', done: hasExp, weight: 20 },
    { label: 'Skills & Endorsements', done: hasSkills, weight: 20 },
  ];

  const score = checklist.reduce((acc, item) => acc + (item.done ? item.weight : 0), 0);

  // Status tier
  const tier = score >= 90 ? 'All-Star Founder' : score >= 60 ? 'Intermediate' : 'Starter Profile';

  // Next recommended task
  const nextTask = checklist.find((item) => !item.done);

  return (
    <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 shadow-xs transition-colors space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-neutral-800/80">
        <div className="flex items-center gap-1.5">
          <Award className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
          <h3 className="text-xs font-bold tracking-tight text-neutral-900 dark:text-white">
            Profile Strength & Analytics
          </h3>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFC928]/20 text-[#9A6200] dark:text-[#FFC928]">
          {tier}
        </span>
      </div>

      {/* Strength Gauge & Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-neutral-500 dark:text-neutral-400 font-medium">
            Profile Completion
          </span>
          <span className="font-extrabold text-[#D99B00] dark:text-[#FFC928] tabular-nums">
            {score}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-[#FFC928] to-emerald-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${score}%` }}
          />
        </div>

        {nextTask ? (
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1 pt-0.5">
            <Sparkles className="w-3 h-3 text-[#FFC928] shrink-0" />
            <span>Add <strong className="text-neutral-800 dark:text-neutral-200 font-semibold">{nextTask.label}</strong> to boost your score</span>
          </p>
        ) : (
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-0.5">
            ✓ Complete! Your profile is fully optimized.
          </p>
        )}
      </div>

      {/* Analytics Mini Grid */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <div className="p-2.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-900/60 border border-slate-100 dark:border-neutral-800/80 space-y-1">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Views</span>
            <Eye className="w-3 h-3 text-neutral-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-neutral-900 dark:text-white tabular-nums">
              1,420
            </span>
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center">
              <TrendingUp className="w-2.5 h-2.5 inline mr-0.5" />
              +18%
            </span>
          </div>
          <p className="text-[9px] text-neutral-400">Past 7 days</p>
        </div>

        <div className="p-2.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-900/60 border border-slate-100 dark:border-neutral-800/80 space-y-1">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Search</span>
            <Search className="w-3 h-3 text-neutral-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-neutral-900 dark:text-white tabular-nums">
              342
            </span>
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center">
              <TrendingUp className="w-2.5 h-2.5 inline mr-0.5" />
              +12%
            </span>
          </div>
          <p className="text-[9px] text-neutral-400">Appearances</p>
        </div>
      </div>

      {/* Action CTA */}
      <button
        type="button"
        onClick={onViewProfile}
        className="w-full flex items-center justify-between pt-2.5 text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:text-[#9A6200] dark:hover:text-[#F0BC1F] border-t border-slate-100 dark:border-neutral-800/80 transition-colors group cursor-pointer"
      >
        <span>View profile analytics</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
};
