import React from 'react';
import { 
  Search, 
  Users, 
  Box, 
  Briefcase, 
  PenLine, 
  PenTool, 
  ArrowRight, 
  X 
} from 'lucide-react';
import { SearchFilterType } from '../../types';

interface InteractiveSearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  activeFilter: SearchFilterType;
  onFilterChange: (filter: SearchFilterType) => void;
  onSubmit: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  counts?: Partial<Record<SearchFilterType, number>>;
}

export const filterOptions: {
  id: SearchFilterType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
}[] = [
  { id: 'people', label: 'People', icon: Users, placeholder: 'Search people' },
  { id: 'projects', label: 'Projects', icon: Box, placeholder: 'Search projects' },
  { id: 'jobs', label: 'Jobs', icon: Briefcase, placeholder: 'Search jobs' },
  { id: 'posts', label: 'Posts', icon: PenLine, placeholder: 'Search posts' },
  { id: 'articles', label: 'Articles', icon: PenTool, placeholder: 'Search articles' },
];

export const InteractiveSearchBar: React.FC<InteractiveSearchBarProps> = ({
  query,
  onQueryChange,
  activeFilter,
  onFilterChange,
  onSubmit,
  placeholder,
  autoFocus = false,
  className = '',
  counts,
}) => {
  const currentOption = filterOptions.find((f) => f.id === activeFilter) || filterOptions[0];
  const dynamicPlaceholder = placeholder || currentOption.placeholder;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div
      className={`w-full bg-[#181B20] text-white rounded-3xl border border-neutral-800 p-3 sm:p-3.5 shadow-xl transition-all ${className}`}
    >
      {/* Top Search Input Row */}
      <div className="relative flex items-center mb-3 px-1">
        <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-neutral-400 shrink-0 mr-3 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={dynamicPlaceholder}
          autoFocus={autoFocus}
          className="w-full bg-transparent text-sm sm:text-[15px] font-normal text-white placeholder:text-neutral-500 focus:outline-none focus:ring-0 border-none p-0"
        />
        {query && (
          <button
            onClick={() => onQueryChange('')}
            className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors ml-2"
            title="Clear search query"
            type="button"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Bottom Filter Pills & Action Row (Matching Screenshot Exactly) */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-800/60 overflow-x-auto select-none no-scrollbar">
        {/* Filter Pills */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-nowrap shrink-0">
          {filterOptions.map((opt) => {
            const Icon = opt.icon;
            const isActive = activeFilter === opt.id;
            const count = counts?.[opt.id];

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFilterChange(opt.id)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-white text-neutral-950 font-bold shadow-xs scale-102'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800/70'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? 'text-neutral-900' : 'text-neutral-400'}`} />
                <span>{opt.label}</span>
                {count !== undefined && count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                      isActive
                        ? 'bg-neutral-200 text-neutral-900'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Green Circular Submit Button */}
        <button
          type="button"
          onClick={onSubmit}
          className="w-8 h-8 rounded-full bg-[#00BA56] hover:bg-[#009E48] active:scale-95 text-white flex items-center justify-center shadow-sm shrink-0 transition-transform cursor-pointer"
          title="Search"
          aria-label="Submit search"
        >
          <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};
