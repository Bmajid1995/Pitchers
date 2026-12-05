import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { FeedTab } from '../../types';

interface FeedTabsProps {
  activeTab: FeedTab;
  onSelectTab: (tab: FeedTab) => void;
  sortOrder?: 'recent' | 'top' | 'discussed';
  onSortChange?: (sort: 'recent' | 'top' | 'discussed') => void;
}

export const FeedTabs: React.FC<FeedTabsProps> = ({
  activeTab,
  onSelectTab,
  sortOrder = 'recent',
  onSortChange,
}) => {
  const [showSortMenu, setShowSortMenu] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setShowSortMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tabs: { id: FeedTab; label: string }[] = [
    { id: 'newest', label: 'For you' },
    { id: 'following', label: 'Following' },
    { id: 'trending', label: 'Trending' },
  ];

  const sortLabels: Record<string, string> = {
    recent: 'Most recent',
    top: 'Top rated',
    discussed: 'Most discussed',
  };

  return (
    <div className="flex items-center justify-between pt-1 pb-0.5 border-b border-gray-200/60 dark:border-neutral-800/80">
      {/* Left Tabs */}
      <div className="flex items-center gap-6">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`text-sm font-semibold pb-2.5 relative transition-colors cursor-pointer ${
                isActive
                  ? 'text-neutral-950 dark:text-white font-bold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white font-medium'
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FFC928] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Right Sort Dropdown */}
      <div className="relative pb-2" ref={sortRef}>
        <button
          type="button"
          onClick={() => setShowSortMenu(!showSortMenu)}
          className="flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          <span>{sortLabels[sortOrder] || 'Most recent'}</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>

        {showSortMenu && (
          <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-[#16171B] border border-gray-200 dark:border-neutral-800 rounded-xl shadow-lg p-1 z-30 text-xs animate-in fade-in zoom-in-95 duration-100">
            {(['recent', 'top', 'discussed'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onSortChange?.(s);
                  setShowSortMenu(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                  sortOrder === s
                    ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-950 dark:text-white font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                }`}
              >
                <span>{sortLabels[s]}</span>
                {sortOrder === s && <Check className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928]" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
