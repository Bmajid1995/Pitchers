import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  Briefcase,
  MapPin,
  Search,
  X,
  ArrowUpRight,
  Users,
  Sparkles,
} from 'lucide-react';
import { Job } from '../../types';

interface SimilarJobsWidgetProps {
  jobs: Job[];
  activeJobId?: string;
  onSelectJob: (jobId: string) => void;
  onToggleSaveJob: (jobId: string) => void;
  onSeeAll?: () => void;
}

const BADGE_COLORS = [
  'bg-[#1C355E]',
  'bg-[#8B4228]',
  'bg-[#285541]',
  'bg-[#3F3F46]',
];

const getCompanyInitials = (company: string): string => {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return company.slice(0, 2).toUpperCase();
};

const TYPE_FILTERS = ['All', 'Full-time', 'Remote', 'Contract', 'Hybrid', 'Saved'] as const;
type TypeFilter = (typeof TYPE_FILTERS)[number];

export const SimilarJobsWidget: React.FC<SimilarJobsWidgetProps> = ({
  jobs,
  activeJobId,
  onSelectJob,
  onToggleSaveJob,
}) => {
  const [showAllModal, setShowAllModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<TypeFilter>('All');

  const activeJob = useMemo(
    () =>
      activeJobId
        ? jobs.find(
            (j) =>
              j.id === activeJobId ||
              j.title.toLowerCase().includes(activeJobId.toLowerCase())
          )
        : undefined,
    [jobs, activeJobId]
  );

  const rankedJobs = useMemo(() => {
    if (jobs.length === 0) return [];

    if (!activeJob) {
      return jobs.map((job) => ({
        job,
        score: 0,
        matchedTags: [] as string[],
        sameType: false,
      }));
    }

    const activeTags = new Set(activeJob.tags.map((t) => t.toLowerCase()));
    return jobs
      .filter((j) => j.id !== activeJob.id)
      .map((j) => {
        const matchedTags = j.tags.filter((t) => activeTags.has(t.toLowerCase()));
        const sameType = j.type === activeJob.type;
        const score = matchedTags.length * 2 + (sameType ? 1 : 0);
        return { job: j, score, matchedTags, sameType };
      })
      .sort((a, b) => b.score - a.score);
  }, [jobs, activeJob]);

  const similarJobs = rankedJobs.slice(0, 3);

  const filteredAllJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedJobs.filter(({ job }) => {
      const matchesType =
        selectedType === 'All'
          ? true
          : selectedType === 'Saved'
          ? Boolean(job.isSaved)
          : selectedType === 'Remote'
          ? job.type === 'Remote' || job.location.toLowerCase().includes('remote')
          : job.type.toLowerCase().includes(selectedType.toLowerCase());

      if (!matchesType) return false;
      if (!q) return true;

      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [rankedJobs, searchQuery, selectedType]);

  const handleCloseModal = () => {
    setShowAllModal(false);
    setSearchQuery('');
    setSelectedType('All');
  };

  return (
    <>
      <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-gray-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-2">
            <div className="text-amber-500 dark:text-amber-400 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            </div>
            <h3 className="text-sm sm:text-[15px] font-bold text-neutral-900 dark:text-white tracking-tight">
              Similar jobs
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

        {/* Similar Jobs Preview List */}
        <div className="divide-y divide-gray-100 dark:divide-neutral-800/80">
          {similarJobs.length > 0 ? (
            similarJobs.map(({ job }, idx) => {
              const badgeBg = BADGE_COLORS[idx % BADGE_COLORS.length];
              return (
                <div
                  key={job.id}
                  onClick={() => onSelectJob(job.id)}
                  className="py-3.5 first:pt-3.5 last:pb-1 flex items-start justify-between gap-3 group cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`w-[38px] h-[38px] rounded-[9px] ${badgeBg} text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wide select-none shadow-2xs`}
                    >
                      {getCompanyInitials(job.company)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-[13.5px] font-bold text-neutral-900 dark:text-white group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors truncate leading-tight">
                        {job.title}
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-1 leading-normal">
                        {job.company} · {job.location}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSaveJob(job.id);
                    }}
                    className="p-1 -mr-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors shrink-0 cursor-pointer"
                    title={job.isSaved ? 'Remove bookmark' : 'Save job'}
                    aria-label={job.isSaved ? 'Remove bookmark' : 'Save job'}
                  >
                    <Bookmark
                      className={`w-4 h-4 stroke-[1.75] ${
                        job.isSaved ? 'fill-[#FFC928] text-[#FFC928]' : ''
                      }`}
                    />
                  </button>
                </div>
              );
            })
          ) : (
            <p className="py-4 text-xs text-neutral-400 text-center">No similar jobs found</p>
          )}
        </div>
      </div>

      {/* All Similar Jobs Modal */}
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
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight truncate">
                      {activeJob ? `Jobs similar to ${activeJob.title}` : 'All Similar Jobs'}
                    </h2>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                      {activeJob
                        ? `Ranked by skill and role match with ${activeJob.company}`
                        : `${rankedJobs.length} curated opportunities across Pitchers`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
                  aria-label="Close similar jobs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search & Filter Controls */}
              <div className="px-5 py-3.5 border-b border-gray-100 dark:border-neutral-800 space-y-3 shrink-0 bg-neutral-50/60 dark:bg-neutral-900/30">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by role, company, location, or skill..."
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
                  {TYPE_FILTERS.map((type) => {
                    const isActive = selectedType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSelectedType(type)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-neutral-900 text-white dark:bg-[#FFC928] dark:text-neutral-950'
                            : 'bg-white dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border border-gray-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                  <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">
                    {filteredAllJobs.length} {filteredAllJobs.length === 1 ? 'role' : 'roles'}
                  </span>
                </div>
              </div>

              {/* Ranked Jobs List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {filteredAllJobs.length > 0 ? (
                  filteredAllJobs.map(({ job, matchedTags, sameType }, idx) => {
                    const badgeBg = BADGE_COLORS[idx % BADGE_COLORS.length];
                    return (
                      <div
                        key={job.id}
                        onClick={() => {
                          onSelectJob(job.id);
                          handleCloseModal();
                        }}
                        className="p-3.5 sm:p-4 rounded-2xl border border-gray-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:border-[#FFC928]/70 dark:hover:border-[#FFC928]/50 hover:shadow-xs transition-all cursor-pointer group"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className={`w-10 h-10 rounded-xl ${badgeBg} text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wide shadow-2xs`}
                            >
                              {getCompanyInitials(job.company)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors truncate">
                                  {job.title}
                                </h4>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 shrink-0">
                                  {job.type}
                                </span>
                                {activeJob && (matchedTags.length > 0 || sameType) && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFC928]/20 text-[#9A6600] dark:text-[#FFC928] shrink-0">
                                    <Sparkles className="w-2.5 h-2.5" />
                                    {matchedTags.length > 0
                                      ? `${matchedTags.length} matching ${matchedTags.length === 1 ? 'skill' : 'skills'}`
                                      : 'Same role type'}
                                  </span>
                                )}
                              </div>

                              <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300 mt-0.5">
                                {job.company}
                              </p>

                              <div className="flex items-center gap-3 flex-wrap text-[11px] text-neutral-500 dark:text-neutral-400 mt-1.5">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {job.location}
                                </span>
                                <span>{job.salary}</span>
                                <span className="inline-flex items-center gap-1">
                                  <Users className="w-3 h-3" />
                                  {job.applicantsCount} applicants
                                </span>
                              </div>

                              {job.tags.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                                  {job.tags.slice(0, 4).map((tag) => {
                                    const isMatched = matchedTags.includes(tag);
                                    return (
                                      <span
                                        key={tag}
                                        className={`text-[10.5px] font-medium px-2 py-0.5 rounded-md ${
                                          isMatched
                                            ? 'bg-[#FFC928]/20 text-[#8A5B00] dark:text-[#FFC928] font-semibold'
                                            : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400'
                                        }`}
                                      >
                                        {tag}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-end justify-between gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSaveJob(job.id);
                              }}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                              title={job.isSaved ? 'Remove bookmark' : 'Save job'}
                              aria-label={job.isSaved ? 'Remove bookmark' : 'Save job'}
                            >
                              <Bookmark
                                className={`w-4 h-4 stroke-[1.75] ${
                                  job.isSaved ? 'fill-[#FFC928] text-[#FFC928]' : ''
                                }`}
                              />
                            </button>

                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                              <span>View</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center">
                    <Briefcase className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      No matching similar jobs
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Try adjusting your search or filter chips.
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
