import React, { useState } from 'react';
import { Briefcase, MapPin, DollarSign, Search, Check, Bookmark, Send, X, ExternalLink, ChevronRight } from 'lucide-react';
import { Job } from '../../types';
import { Badge } from '../common/Badge';
import { JobDetailView } from './JobDetailView';
import { JobApplyView } from './JobApplyView';

interface JobsViewProps {
  jobs: Job[];
  onApply: (jobId: string, note?: string) => void;
  onSaveJob: (jobId: string) => void;
  onReshareJob?: (job: Job, comment: string) => void;
  onToast?: (msg: string) => void;
  initialJobId?: string;
  onActiveJobChange?: (jobId: string | undefined) => void;
}

export const JobsView: React.FC<JobsViewProps> = ({ 
  jobs, 
  onApply, 
  onSaveJob, 
  onReshareJob,
  onToast,
  initialJobId,
  onActiveJobChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'applicants'>('newest');
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [selectedJobForDetails, setSelectedJobForDetails] = useState<Job | null>(null);

  // Auto-select or clear job when initialJobId changes
  React.useEffect(() => {
    if (initialJobId) {
      const found = jobs.find(
        (j) => j.id === initialJobId || j.title.toLowerCase().includes(initialJobId.toLowerCase())
      );
      if (found) {
        setSelectedJobForDetails(found);
      }
    } else {
      setSelectedJobForDetails(null);
    }
  }, [initialJobId, jobs]);

  const savedCount = jobs.filter((j) => j.isSaved).length;

  const [appliedJobIds, setAppliedJobIds] = useState<Record<string, { appliedAt: string; status: string; note?: string }>>({
    'job_1': { appliedAt: '2 days ago', status: 'In Review', note: 'Portfolio and design systems showcase attached' },
    'job_2': { appliedAt: '5 days ago', status: 'Interviewing', note: 'Full-stack distributed architecture case study' },
  });

  const applicationsCount = Object.keys(appliedJobIds).length;

  const typeOptions = [
    { id: 'All', label: 'All Roles', count: jobs.length },
    { id: 'Applications', label: 'My applications', count: applicationsCount },
    { id: 'Full-time', label: 'Full-time', count: jobs.filter((j) => j.type === 'Full-time').length },
    { id: 'Remote', label: 'Remote', count: jobs.filter((j) => j.type === 'Remote' || j.location.toLowerCase().includes('remote')).length },
    { id: 'Contract', label: 'Contract', count: jobs.filter((j) => j.type === 'Contract').length },
    { id: 'Hybrid', label: 'Hybrid', count: jobs.filter((j) => j.type === 'Hybrid').length },
    { id: 'Saved', label: 'Saved', count: savedCount },
  ];

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType =
        selectedType === 'All'
          ? true
          : selectedType === 'Saved'
          ? job.isSaved
          : selectedType === 'Applications'
          ? !!appliedJobIds[job.id] || job.isApplied
          : job.type.toLowerCase().includes(selectedType.toLowerCase());
      const matchesLoc =
        selectedLocation === 'All' || job.location.toLowerCase().includes(selectedLocation.toLowerCase());
      return matchesSearch && matchesType && matchesLoc;
    })
    .sort((a, b) => {
      if (sortBy === 'applicants') {
        return b.applicantsCount - a.applicantsCount;
      }
      return 0; // default order
    });

  // Dedicated Separate Full Page for Job Description (No pop-up view)
  if (selectedJobForDetails) {
    return (
      <JobDetailView
        job={selectedJobForDetails}
        onBack={() => {
          setSelectedJobForDetails(null);
          onActiveJobChange?.(undefined);
        }}
        onApply={(jobId, note) => {
          onApply(jobId, note);
          setSelectedJobForDetails((curr) => curr && curr.id === jobId ? { ...curr, isApplied: true } : curr);
        }}
        onSaveJob={(jobId) => {
          onSaveJob(jobId);
          setSelectedJobForDetails((curr) => curr && curr.id === jobId ? { ...curr, isSaved: !curr.isSaved } : curr);
        }}
        onOpenApply={(job) => {
          setApplyingJob(job);
        }}
        onReshareJob={onReshareJob}
        onToast={onToast}
      />
    );
  }

  // Dedicated Separate Screen for Easy Apply (No pop-up view)
  if (applyingJob) {
    return (
      <JobApplyView
        job={applyingJob}
        onBack={() => setApplyingJob(null)}
        onSubmit={(jobId, data) => {
          onApply(jobId, data.pitchNote);
          setAppliedJobIds((prev) => ({
            ...prev,
            [jobId]: { appliedAt: 'Just now', status: 'In Review', note: data.pitchNote },
          }));
          setSelectedJobForDetails((curr) => curr && curr.id === jobId ? { ...curr, isApplied: true } : curr);
        }}
        onToast={onToast}
        onExploreMoreJobs={() => {
          setApplyingJob(null);
          setSelectedJobForDetails(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Search Filters */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
              Venture & Design Roles
            </h2>
            <p className="text-xs text-neutral-500">
              Curated opportunities at high-growth startups and creator platforms.
            </p>
          </div>

          {/* Quick link button to My Applications */}
          <button
            type="button"
            onClick={() => setSelectedType(selectedType === 'Applications' ? 'All' : 'Applications')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedType === 'Applications'
                ? 'bg-[#FFC928] text-neutral-950 font-bold shadow-xs'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 border border-slate-200/80 dark:border-neutral-700/80'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
            <span>My applications</span>
            <span className={`min-w-[18px] h-[18px] px-1.5 flex items-center justify-center rounded-full text-[10px] font-bold ${
              selectedType === 'Applications'
                ? 'bg-neutral-950 text-[#FFC928]'
                : 'bg-[#FFC928] text-neutral-950'
            }`}>
              {applicationsCount}
            </span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, company, or skills (e.g., Figma, React, Design Systems)..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
          />
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-neutral-400 font-medium mr-1">Type:</span>
            {typeOptions.map((type) => {
              const isActive = selectedType === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold shadow-2xs'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                  }`}
                >
                  <span>{type.label}</span>
                  <Badge
                    count={type.count}
                    variant={isActive ? 'accent' : 'neutral'}
                    size="xs"
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-neutral-400 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-neutral-100 dark:bg-neutral-800 border-none rounded-lg px-2 py-1 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="applicants">Most Applicants</option>
            </select>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {selectedType === 'Applications' && (
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-neutral-900 dark:text-neutral-200">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="font-medium">
                You have <strong>{filteredJobs.length} active application{filteredJobs.length === 1 ? '' : 's'}</strong> in review. Hiring founders and design leads respond within 48–72 hours.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedType('All')}
              className="text-xs font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline self-start sm:self-auto cursor-pointer"
            >
              Browse all open roles →
            </button>
          </div>
        )}

        {filteredJobs.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-2">
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">
              {selectedType === 'Applications' ? 'No applications submitted yet' : 'No jobs match your search criteria.'}
            </p>
            <p className="text-xs text-neutral-500">
              {selectedType === 'Applications' ? 'Explore open opportunities and submit your pitch with Easy Apply.' : 'Try adjusting your search terms or filters.'}
            </p>
            {selectedType === 'Applications' && (
              <button
                type="button"
                onClick={() => setSelectedType('All')}
                className="mt-2 text-xs font-bold text-[#FFC928] hover:underline cursor-pointer inline-block"
              >
                Browse all roles
              </button>
            )}
          </div>
        ) : (
          filteredJobs.map((job) => {
            const isApplied = !!appliedJobIds[job.id] || job.isApplied;
            const applicationInfo = appliedJobIds[job.id];

            return (
              <div
                key={job.id}
                onClick={() => {
                  setSelectedJobForDetails(job);
                  onActiveJobChange?.(job.id);
                }}
                className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs hover:border-[#FFC928]/60 dark:hover:border-[#FFC928]/50 hover:shadow-md transition-all space-y-3 cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-snug group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                        {job.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        {job.type}
                      </span>
                      {isApplied && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          {applicationInfo?.status || 'Application Submitted'}
                        </span>
                      )}
                    </div>

                  <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                    {job.company}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-neutral-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{job.location}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>{job.salary}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Posted {job.postedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{job.applicantsCount} applicants</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSaveJob(job.id);
                  }}
                  className={`p-1.5 rounded-lg border border-slate-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer ${
                    job.isSaved ? 'text-[#D99B00] dark:text-[#FFC928]' : 'text-neutral-400'
                  }`}
                  title={job.isSaved ? 'Saved' : 'Save job'}
                >
                  <Bookmark className={`w-4 h-4 ${job.isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>

              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-2">
                {job.description}
              </p>

              {/* Tags */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {job.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Footer / Apply */}
              <div className="pt-3 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between">
                <span className="text-[11px] text-neutral-500 font-medium flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isApplied ? 'bg-emerald-500' : 'bg-emerald-500/80 animate-pulse'}`} />
                  {isApplied ? (applicationInfo?.status ? `Status: ${applicationInfo.status}` : '✓ Application submitted') : 'Actively reviewing applicants'}
                </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedJobForDetails(job);
                        onActiveJobChange?.(job.id);
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isApplied) return;
                        setApplyingJob(job);
                      }}
                      disabled={isApplied}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                        isApplied
                          ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 cursor-default'
                          : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs active:scale-95 cursor-pointer'
                      }`}
                    >
                      {isApplied ? 'Applied' : 'Easy Apply'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
