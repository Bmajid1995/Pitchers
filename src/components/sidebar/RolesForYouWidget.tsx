import React, { useState } from 'react';
import { Bookmark, Sparkles } from 'lucide-react';

interface RoleItem {
  id: string;
  badge: string;
  badgeBg: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  isBookmarked?: boolean;
}

interface RolesForYouWidgetProps {
  onSeeAll: () => void;
  onSelectJob?: (roleTitle: string) => void;
  onToast?: (msg: string) => void;
}

export const RolesForYouWidget: React.FC<RolesForYouWidgetProps> = ({
  onSeeAll,
  onSelectJob,
  onToast,
}) => {
  const [roles, setRoles] = useState<RoleItem[]>([
    {
      id: 'role_1',
      badge: 'NW',
      badgeBg: 'bg-[#1C355E]',
      title: 'Lead UX Designer',
      company: 'Northwind',
      location: 'Hybrid, London',
      salary: '£85–95k',
      isBookmarked: false,
    },
    {
      id: 'role_2',
      badge: 'OR',
      badgeBg: 'bg-[#8B4228]',
      title: 'Product Designer',
      company: 'Orbit',
      location: 'Remote',
      salary: '$120–140k',
      isBookmarked: false,
    },
    {
      id: 'role_3',
      badge: 'HD',
      badgeBg: 'bg-[#285541]',
      title: 'Design Manager',
      company: 'Halden',
      location: 'Hybrid, Berlin',
      salary: '€90–110k',
      isBookmarked: false,
    },
  ]);

  const handleToggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const next = !r.isBookmarked;
          if (onToast) {
            onToast(next ? `Saved "${r.title}" to bookmarks` : `Removed bookmark for "${r.title}"`);
          }
          return { ...r, isBookmarked: next };
        }
        return r;
      })
    );
  };

  return (
    <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-gray-100 dark:border-neutral-800/80">
        <div className="flex items-center gap-2">
          {/* Custom golden sparkles matching screenshot */}
          <div className="text-amber-500 dark:text-amber-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
          </div>
          <h3 className="text-sm sm:text-[15px] font-bold text-neutral-900 dark:text-white tracking-tight">
            Roles for you
          </h3>
        </div>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-xs font-normal text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          See all
        </button>
      </div>

      {/* Roles List with subtle divider lines */}
      <div className="divide-y divide-gray-100 dark:divide-neutral-800/80">
        {roles.map((role) => (
          <div
            key={role.id}
            onClick={() => onSelectJob?.(role.title)}
            className="py-3.5 first:pt-3.5 last:pb-1 flex items-start justify-between gap-3 group cursor-pointer"
          >
            <div className="flex items-start gap-3 min-w-0">
              {/* Square Badge */}
              <div
                className={`w-[38px] h-[38px] rounded-[9px] ${role.badgeBg} text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wide select-none shadow-2xs`}
              >
                {role.badge}
              </div>

              {/* Title & Info */}
              <div className="min-w-0 flex-1">
                <h4 className="text-[13.5px] font-bold text-neutral-900 dark:text-white group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors truncate leading-tight">
                  {role.title}
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-1 leading-normal">
                  {role.company} · {role.location} · {role.salary}
                </p>
              </div>
            </div>

            {/* Bookmark button */}
            <button
              type="button"
              onClick={(e) => handleToggleBookmark(role.id, e)}
              className="p-1 -mr-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors shrink-0 cursor-pointer"
              title={role.isBookmarked ? 'Remove bookmark' : 'Save role'}
              aria-label={role.isBookmarked ? 'Remove bookmark' : 'Save role'}
            >
              <Bookmark
                className={`w-4 h-4 stroke-[1.75] ${
                  role.isBookmarked
                    ? 'fill-neutral-900 dark:fill-white text-neutral-900 dark:text-white'
                    : ''
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
