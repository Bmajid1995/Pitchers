import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Rocket,
  Check,
  Search,
  X,
  Star,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import { Project } from '../../types';

interface StartupsSidebarWidgetProps {
  startups: Project[];
  onToggleFollow: (projectId: string) => void;
  onSelectStartup: (startup: Project) => void;
  onSeeAll?: () => void;
  title?: string;
}

const BADGE_COLORS = [
  'bg-[#1C355E]',
  'bg-[#8B4228]',
  'bg-[#285541]',
  'bg-[#4338CA]',
];

const getInitials = (title: string): string => {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return title.slice(0, 2).toUpperCase();
};

export const StartupsSidebarWidget: React.FC<StartupsSidebarWidgetProps> = ({
  startups,
  onToggleFollow,
  onSelectStartup,
  title = 'Startups',
}) => {
  const [showAllModal, setShowAllModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  const displayStartups = startups.slice(0, 3);

  const filterChips = useMemo(() => {
    const categories = Array.from(
      new Set(startups.map((s) => s.category).filter(Boolean))
    );
    return ['All', 'Following', ...categories];
  }, [startups]);

  const filteredStartups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return startups.filter((startup) => {
      const matchesFilter =
        selectedFilter === 'All'
          ? true
          : selectedFilter === 'Following'
          ? Boolean(startup.isFollowing)
          : startup.category === selectedFilter;

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        startup.title.toLowerCase().includes(q) ||
        startup.tagline.toLowerCase().includes(q) ||
        startup.category.toLowerCase().includes(q) ||
        startup.stage.toLowerCase().includes(q) ||
        startup.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [startups, searchQuery, selectedFilter]);

  const handleCloseModal = () => {
    setShowAllModal(false);
    setSearchQuery('');
    setSelectedFilter('All');
  };

  return (
    <>
      <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-gray-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-2">
            <div className="text-amber-500 dark:text-amber-400 flex items-center justify-center">
              <Rocket className="w-4 h-4 fill-amber-500/20 text-amber-500 dark:text-amber-400" />
            </div>
            <h3 className="text-sm sm:text-[15px] font-bold text-neutral-900 dark:text-white tracking-tight">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-[#FFC928] transition-colors cursor-pointer"
          >
            See all
          </button>
        </div>

        {/* Startups Preview List */}
        <div className="divide-y divide-gray-100 dark:divide-neutral-800/80">
          {displayStartups.length > 0 ? (
            displayStartups.map((startup, idx) => {
              const isFollowing = Boolean(startup.isFollowing);
              const badgeBg = BADGE_COLORS[idx % BADGE_COLORS.length];
              const subtitle = [startup.category, startup.stage].filter(Boolean).join(' · ');

              return (
                <div
                  key={startup.id}
                  onClick={() => onSelectStartup(startup)}
                  className="py-3.5 first:pt-3.5 last:pb-1 flex items-center justify-between gap-2.5 group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {startup.logo ? (
                      <img
                        src={startup.logo}
                        alt={startup.title}
                        referrerPolicy="no-referrer"
                        className="w-[38px] h-[38px] rounded-[9px] object-cover shrink-0 border border-gray-200 dark:border-neutral-700"
                      />
                    ) : (
                      <div
                        className={`w-[38px] h-[38px] rounded-[9px] ${badgeBg} text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wide select-none shadow-2xs`}
                      >
                        {getInitials(startup.title)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h4 className="text-[13.5px] font-bold text-neutral-900 dark:text-white group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors truncate leading-tight">
                        {startup.title}
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-1 leading-normal">
                        {subtitle || startup.tagline}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFollow(startup.id);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all shrink-0 active:scale-95 cursor-pointer ${
                      isFollowing
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white border border-transparent'
                        : 'border border-gray-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800'
                    }`}
                    title={isFollowing ? `Following ${startup.title}` : `Follow ${startup.title}`}
                  >
                    {isFollowing ? (
                      <span className="flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                        <span>Following</span>
                      </span>
                    ) : (
                      <span>Follow</span>
                    )}
                  </button>
                </div>
              );
            })
          ) : (
            <p className="py-4 text-xs text-neutral-400 text-center">No startups yet</p>
          )}
        </div>
      </div>

      {/* All Startups Modal */}
      {showAllModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={handleCloseModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white dark:bg-[#16171B] border border-gray-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <Rocket className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight truncate">
                      {title === 'Startups' ? 'All Startups' : `All ${title}`}
                    </h2>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                      {startups.length} {startups.length === 1 ? 'startup' : 'startups'} building on Pitchers
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
                  aria-label="Close startups"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search & Category Filters */}
              <div className="px-5 py-3.5 border-b border-gray-100 dark:border-neutral-800 space-y-3 shrink-0 bg-neutral-50/60 dark:bg-neutral-900/30">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search startups by name, category, stage, or tag..."
                    className="w-full pl-10 pr-9 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {filterChips.map((chip) => {
                    const isActive = selectedFilter === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setSelectedFilter(chip)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-neutral-900 text-white dark:bg-[#FFC928] dark:text-neutral-950'
                            : 'bg-white dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border border-gray-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                  <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">
                    {filteredStartups.length} {filteredStartups.length === 1 ? 'startup' : 'startups'}
                  </span>
                </div>
              </div>

              {/* Startups List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {filteredStartups.length > 0 ? (
                  filteredStartups.map((startup, idx) => {
                    const isFollowing = Boolean(startup.isFollowing);
                    const badgeBg = BADGE_COLORS[idx % BADGE_COLORS.length];

                    return (
                      <div
                        key={startup.id}
                        onClick={() => {
                          onSelectStartup(startup);
                          handleCloseModal();
                        }}
                        className="p-3.5 sm:p-4 rounded-2xl border border-gray-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:border-[#FFC928]/70 dark:hover:border-[#FFC928]/50 hover:shadow-xs transition-all cursor-pointer group"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            {startup.logo ? (
                              <img
                                src={startup.logo}
                                alt={startup.title}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-gray-200 dark:border-neutral-700"
                              />
                            ) : (
                              <div
                                className={`w-10 h-10 rounded-xl ${badgeBg} text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wide shadow-2xs`}
                              >
                                {getInitials(startup.title)}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors truncate">
                                  {startup.title}
                                </h4>
                                {startup.stage && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 shrink-0">
                                    {startup.stage}
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                                {startup.tagline || startup.description}
                              </p>

                              <div className="flex items-center gap-3 flex-wrap text-[11px] text-neutral-500 dark:text-neutral-400 mt-2">
                                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                                  {startup.category}
                                </span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Star className="w-3 h-3 text-[#FFC928] fill-[#FFC928]" />
                                  {startup.starsCount}
                                </span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Users className="w-3 h-3" />
                                  {startup.followersCount ?? 0} followers
                                </span>
                              </div>

                              {startup.tags.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                                  {startup.tags.slice(0, 4).map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-end justify-between gap-2.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFollow(startup.id);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 active:scale-95 cursor-pointer ${
                                isFollowing
                                  ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white border border-transparent'
                                  : 'border border-gray-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800'
                              }`}
                            >
                              {isFollowing ? (
                                <span className="flex items-center gap-1">
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                  <span>Following</span>
                                </span>
                              ) : (
                                <span>Follow</span>
                              )}
                            </button>

                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                              <span>Open</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center">
                    <Rocket className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      No matching startups found
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Try a different search term or category filter.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
