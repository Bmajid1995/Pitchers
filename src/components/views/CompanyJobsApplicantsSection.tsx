import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  Mail,
  MapPin,
  Search,
  Send,
  Sparkles,
  Users,
  X,
  Briefcase,
  DollarSign,
  Clock,
  Inbox,
} from 'lucide-react';
import { User } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';

export type CandidateStage = 'applied' | 'in-review' | 'shortlisted' | 'interview' | 'rejected';

export interface CompanyJobApplicant {
  id: string;
  user: User;
  appliedAt: string;
  stage: CandidateStage;
  matchScore: number;
  coverNote: string;
  skills: string[];
  experienceYears: string;
  messagedAt?: string;
}

export interface CompanyJobRecord {
  id: string;
  title: string;
  location: string;
  type: 'Full-time' | 'Contract' | 'Remote' | 'Hybrid';
  salary: string;
  status: 'open' | 'closed' | 'draft';
  workplace: 'remote' | 'on-site' | 'hybrid';
  applicantsCount: number;
  postedAt: string;
  description?: string;
  skills?: string[];
  department?: string;
  experienceLevel?: string;
  deadline?: string;
  applicants: CompanyJobApplicant[];
}

const getCandidateEmail = (user: User): string =>
  user.email || `${user.handle.replace(/^@/, '')}@pitchers.mail`;

export const STAGE_CONFIG: Record<
  CandidateStage,
  { label: string; badgeClass: string }
> = {
  applied: {
    label: 'Applied',
    badgeClass:
      'bg-neutral-100 text-neutral-700 border-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700',
  },
  'in-review': {
    label: 'In Review',
    badgeClass:
      'bg-blue-500/10 text-blue-700 border-blue-500/25 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  },
  shortlisted: {
    label: 'Shortlisted',
    badgeClass:
      'bg-amber-500/10 text-amber-700 border-amber-500/30 dark:bg-[#FFC928]/15 dark:text-[#FFC928] dark:border-[#FFC928]/35',
  },
  interview: {
    label: 'Interview',
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  rejected: {
    label: 'Rejected',
    badgeClass:
      'bg-rose-500/10 text-rose-700 border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
};

const getCompanyJobsStorageKey = (projectId: string) =>
  `pitchers_company_jobs_${projectId}_v1`;

export function getSeedCompanyJobs(projectId: string, projectTitle: string): CompanyJobRecord[] {
  const safeUser = (key: keyof typeof MOCK_USERS, fallbackKey: keyof typeof MOCK_USERS): User =>
    MOCK_USERS[key] || MOCK_USERS[fallbackKey];

  const designApplicants: CompanyJobApplicant[] = [
    {
      id: `${projectId}_app_1`,
      user: safeUser('sophieclarke', 'alex'),
      appliedAt: '2 hours ago',
      stage: 'shortlisted',
      matchScore: 96,
      coverNote: `Led the end-to-end redesign of our onboarding and activation flow, lifting day-1 retention by 14%. Excited to bring crisp product thinking to ${projectTitle}.`,
      skills: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'],
      experienceYears: '6 yrs exp',
    },
    {
      id: `${projectId}_app_2`,
      user: safeUser('liamcarter', 'sophieclarke'),
      appliedAt: '1 day ago',
      stage: 'interview',
      matchScore: 92,
      coverNote:
        'Built multi-brand token architectures across web and mobile surfaces with strong accessibility standards. Happy to walk through recent case studies.',
      skills: ['Design Tokens', 'Product Strategy', 'Accessibility', 'Figma'],
      experienceYears: '8 yrs exp',
    },
    {
      id: `${projectId}_app_3`,
      user: safeUser('snehareddy', 'sophieclarke'),
      appliedAt: '2 days ago',
      stage: 'in-review',
      matchScore: 87,
      coverNote:
        'Focused on data-dense SaaS workflows and fast iterative usability testing with engineering squads.',
      skills: ['Interaction Design', 'User Testing', 'Wireframing', 'Design Systems'],
      experienceYears: '4 yrs exp',
    },
  ];

  const engApplicants: CompanyJobApplicant[] = [
    {
      id: `${projectId}_app_4`,
      user: safeUser('mumar', 'alex'),
      appliedAt: '5 hours ago',
      stage: 'interview',
      matchScore: 95,
      coverNote:
        'Staff systems & full-stack engineer scaling distributed TypeScript + React platforms serving millions of requests with sub-100ms API latency.',
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      experienceYears: '9 yrs exp',
    },
    {
      id: `${projectId}_app_5`,
      user: safeUser('rohankapoor', 'mumar'),
      appliedAt: '1 day ago',
      stage: 'applied',
      matchScore: 89,
      coverNote: `Huge fan of what ${projectTitle} is building. Previously shipped real-time collaboration features and CI automation pipelines.`,
      skills: ['React', 'TypeScript', 'GraphQL', 'AWS'],
      experienceYears: '5 yrs exp',
    },
    {
      id: `${projectId}_app_6`,
      user: safeUser('tylerreed', 'mumar'),
      appliedAt: '3 days ago',
      stage: 'in-review',
      matchScore: 84,
      coverNote:
        'Strong experience building responsive frontend architectures and performance-focused backend microservices.',
      skills: ['Next.js', 'Node.js', 'Docker', 'Redis'],
      experienceYears: '6 yrs exp',
    },
  ];

  const growthApplicants: CompanyJobApplicant[] = [
    {
      id: `${projectId}_app_7`,
      user: safeUser('arjunmehta', 'alex'),
      appliedAt: '6 hours ago',
      stage: 'shortlisted',
      matchScore: 91,
      coverNote:
        'Grew an early-stage founder community from 800 to 25k active members through editorial loops, partnerships, and live demo nights.',
      skills: ['Community Growth', 'Content Strategy', 'Partnerships', 'Analytics'],
      experienceYears: '5 yrs exp',
    },
    {
      id: `${projectId}_app_8`,
      user: safeUser('noahtremblay', 'arjunmehta'),
      appliedAt: '2 days ago',
      stage: 'applied',
      matchScore: 86,
      coverNote:
        'Experienced advisor helping B2B startups sharpen positioning, launch narratives, and ecosystem distribution.',
      skills: ['Go-to-Market', 'Product Marketing', 'Events', 'Fundraising'],
      experienceYears: '10 yrs exp',
    },
  ];

  return [
    {
      id: `${projectId}_job_design`,
      title: 'Senior Product Designer',
      location: 'London, UK · Hybrid',
      type: 'Hybrid',
      salary: '£85k – £115k + Equity',
      status: 'open',
      workplace: 'hybrid',
      applicantsCount: designApplicants.length,
      postedAt: '3 days ago',
      department: 'Design',
      experienceLevel: 'Senior',
      description: `Shape the core product experience at ${projectTitle}. Own end-to-end flows from discovery and prototyping to polished design systems.`,
      skills: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'],
      applicants: designApplicants,
    },
    {
      id: `${projectId}_job_eng`,
      title: 'Full-Stack TypeScript Engineer',
      location: 'Remote (Global)',
      type: 'Remote',
      salary: '$120k – $155k + Equity',
      status: 'open',
      workplace: 'remote',
      applicantsCount: engApplicants.length,
      postedAt: '5 days ago',
      department: 'Engineering',
      experienceLevel: 'Mid–Senior',
      description: `Build fast, reliable web applications powering ${projectTitle}. Work across React, TypeScript, and modern API infrastructure.`,
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      applicants: engApplicants,
    },
    {
      id: `${projectId}_job_growth`,
      title: 'Growth & Community Lead',
      location: 'London, UK · On-Site',
      type: 'Full-time',
      salary: '£65k – £85k + Equity',
      status: 'open',
      workplace: 'on-site',
      applicantsCount: growthApplicants.length,
      postedAt: '1 week ago',
      department: 'Growth',
      experienceLevel: 'Mid-Level',
      description: `Lead community programs, launch campaigns, and strategic partnerships to accelerate adoption across ${projectTitle}.`,
      skills: ['Community Growth', 'Content Strategy', 'Partnerships', 'Analytics'],
      applicants: growthApplicants,
    },
  ];
}

export function loadCompanyJobs(projectId: string, projectTitle: string): CompanyJobRecord[] {
  try {
    const raw = localStorage.getItem(getCompanyJobsStorageKey(projectId));
    if (raw) {
      const parsed = JSON.parse(raw) as CompanyJobRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((j) => ({
          ...j,
          applicants: Array.isArray(j.applicants) ? j.applicants : [],
          applicantsCount: Array.isArray(j.applicants) ? j.applicants.length : j.applicantsCount || 0,
        }));
      }
    }
  } catch {
    // Fallback to seeded jobs
  }
  const seeded = getSeedCompanyJobs(projectId, projectTitle);
  saveCompanyJobs(projectId, seeded);
  return seeded;
}

export function saveCompanyJobs(projectId: string, jobs: CompanyJobRecord[]): void {
  try {
    localStorage.setItem(getCompanyJobsStorageKey(projectId), JSON.stringify(jobs));
  } catch {
    // Ignore storage quota issues
  }
}

interface CompanyJobApplicantsViewProps {
  job: CompanyJobRecord;
  companyName: string;
  onBack: () => void;
  onUpdateApplicantStage: (jobId: string, applicantId: string, nextStage: CandidateStage) => void;
  onMessageApplicant: (applicant: CompanyJobApplicant) => void;
  onAuthorClick?: (user: User) => void;
  onOpenInbox?: () => void;
}

export const CompanyJobApplicantsView: React.FC<CompanyJobApplicantsViewProps> = ({
  job,
  companyName,
  onBack,
  onUpdateApplicantStage,
  onMessageApplicant,
  onAuthorClick,
  onOpenInbox,
}) => {
  const [stageFilter, setStageFilter] = useState<'all' | CandidateStage>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const applicants = job.applicants || [];

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: applicants.length,
      applied: 0,
      'in-review': 0,
      shortlisted: 0,
      interview: 0,
      rejected: 0,
    };
    applicants.forEach((a) => {
      counts[a.stage] = (counts[a.stage] || 0) + 1;
    });
    return counts;
  }, [applicants]);

  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applicants.filter((a) => {
      if (stageFilter !== 'all' && a.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        a.user.name.toLowerCase().includes(q) ||
        a.user.role.toLowerCase().includes(q) ||
        a.skills.some((s) => s.toLowerCase().includes(q)) ||
        getCandidateEmail(a.user).toLowerCase().includes(q)
      );
    });
  }, [applicants, stageFilter, searchQuery]);

  const filterTabs: { id: 'all' | CandidateStage; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'applied', label: 'Applied' },
    { id: 'in-review', label: 'In Review' },
    { id: 'shortlisted', label: 'Shortlisted' },
    { id: 'interview', label: 'Interview' },
    { id: 'rejected', label: 'Rejected' },
  ];

  return (
    <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5 animate-in fade-in duration-150">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-neutral-800">
        <div className="space-y-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all jobs</span>
          </button>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                {job.title}
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  job.status === 'open'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : job.status === 'draft'
                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {job.status}
              </span>
              {job.department && (
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 text-[10px] font-semibold">
                  {job.department}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" />
                {job.salary}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Posted {job.postedAt}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-neutral-700 dark:text-neutral-200">
                <Users className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928]" />
                {applicants.length} {applicants.length === 1 ? 'candidate' : 'candidates'}
              </span>
            </div>
          </div>
        </div>

        {onOpenInbox && (
          <button
            type="button"
            onClick={onOpenInbox}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:border-[#FFC928] text-xs font-semibold text-neutral-700 dark:text-neutral-200 transition-colors cursor-pointer shrink-0 self-start"
          >
            <Inbox className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928]" />
            <span>Open Mail Inbox</span>
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {filterTabs.map((tab) => {
            const isActive = stageFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStageFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950 shadow-2xs'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:border-neutral-300'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                    isActive
                      ? 'bg-neutral-950/15 text-neutral-950'
                      : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {stageCounts[tab.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate, skill, email..."
            className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
          />
        </div>
      </div>

      {/* Candidate List */}
      {filteredApplicants.length === 0 ? (
        <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 dark:border-neutral-800 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto">
            <Briefcase className="w-5 h-5 text-neutral-400" />
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            {applicants.length === 0
              ? 'No candidates have applied yet'
              : 'No matching candidates'}
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            {applicants.length === 0
              ? `Applications for ${job.title} at ${companyName} will appear here as soon as candidates apply.`
              : 'Try clearing your search query or switching to a different stage filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredApplicants.map((applicant) => {
            const stageMeta = STAGE_CONFIG[applicant.stage];
            const email = getCandidateEmail(applicant.user);

            return (
              <div
                key={applicant.id}
                className="rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-neutral-50/40 dark:bg-[#12161D] p-4 sm:p-5 hover:border-[#FFC928]/60 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Candidate Identity */}
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onAuthorClick?.(applicant.user)}
                      className="shrink-0 cursor-pointer"
                    >
                      <Avatar
                        src={applicant.user.avatar}
                        name={applicant.user.name}
                        size="md"
                        className="w-11 h-11 rounded-full object-cover"
                      />
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => onAuthorClick?.(applicant.user)}
                          className="font-bold text-sm text-neutral-900 dark:text-white hover:underline cursor-pointer"
                        >
                          {applicant.user.name}
                        </button>
                        {applicant.user.isVerified && (
                          <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-neutral-950 dark:bg-white text-white dark:text-neutral-950">
                            <Check className="w-2 h-2 stroke-[3]" />
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928]">
                          <Sparkles className="w-2.5 h-2.5" />
                          {applicant.matchScore}% match
                        </span>
                        {applicant.messagedAt && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                            <Mail className="w-2.5 h-2.5" />
                            Messaged {applicant.messagedAt}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-neutral-600 dark:text-neutral-300">
                        {applicant.user.role} · {applicant.experienceYears}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-neutral-400">
                        <span>{email}</span>
                        <span>·</span>
                        <span>Applied {applicant.appliedAt}</span>
                        {applicant.user.location && (
                          <>
                            <span>·</span>
                            <span>{applicant.user.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stage Selector + Message Action */}
                  <div className="flex items-center gap-2 shrink-0 self-start">
                    <select
                      value={applicant.stage}
                      onChange={(e) =>
                        onUpdateApplicantStage(
                          job.id,
                          applicant.id,
                          e.target.value as CandidateStage
                        )
                      }
                      aria-label={`Application stage for ${applicant.user.name}`}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#FFC928] cursor-pointer ${stageMeta.badgeClass}`}
                    >
                      {Object.entries(STAGE_CONFIG).map(([key, cfg]) => (
                        <option key={key} value={key} className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
                          {cfg.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onMessageApplicant(applicant)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>
                  </div>
                </div>

                {/* Cover Note */}
                <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed bg-white dark:bg-[#161B22] border border-slate-200/70 dark:border-neutral-800 rounded-xl px-3.5 py-2.5">
                  {applicant.coverNote}
                </p>

                {/* Skills */}
                <div className="flex flex-wrap gap-1.5">
                  {applicant.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-slate-200/80 dark:border-neutral-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface MessageCandidateModalProps {
  applicant: CompanyJobApplicant | null;
  jobTitle: string;
  companyName: string;
  onClose: () => void;
  onSend: (recipient: User, subject: string, body: string) => void;
}

export const MessageCandidateModal: React.FC<MessageCandidateModalProps> = ({
  applicant,
  jobTitle,
  companyName,
  onClose,
  onSend,
}) => {
  const applicationSubject = applicant
    ? `${jobTitle} Application - ${applicant.user.name}`
    : '';

  const [subject, setSubject] = useState(applicationSubject);
  const [body, setBody] = useState('');

  React.useEffect(() => {
    if (applicant) {
      setSubject(`${jobTitle} Application - ${applicant.user.name}`);
      setBody(
        `Hi ${applicant.user.name.split(' ')[0]},\n\nThank you for applying to the ${jobTitle} role at ${companyName}. We were really impressed by your background and would love to connect about next steps.\n\nBest regards,\n${companyName} Hiring Team`
      );
    }
  }, [applicant, jobTitle, companyName]);

  if (!applicant) return null;

  const email = getCandidateEmail(applicant.user);

  const templates = [
    {
      label: 'Schedule Interview',
      subject: `${jobTitle} Application - ${applicant.user.name}`,
      body: `Hi ${applicant.user.name.split(' ')[0]},\n\nWe'd love to invite you for a 30-minute intro call for the ${jobTitle} position at ${companyName}. Please share a couple of times that work well for you this week.\n\nBest,\n${companyName} Hiring Team`,
    },
    {
      label: 'Request Portfolio',
      subject: `${jobTitle} Application - ${applicant.user.name}`,
      body: `Hi ${applicant.user.name.split(' ')[0]},\n\nThanks for your application! Could you share 1–2 recent projects or case studies you're most proud of so our team can review ahead of our call?\n\nThanks,\n${companyName} Hiring Team`,
    },
    {
      label: 'Shortlisted Update',
      subject: `${jobTitle} Application - ${applicant.user.name}`,
      body: `Hi ${applicant.user.name.split(' ')[0]},\n\nGreat news — you've been shortlisted for the ${jobTitle} role at ${companyName}. We'll follow up shortly with interview details!\n\nWarm regards,\n${companyName} Hiring Team`,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    onSend(applicant.user, subject.trim(), body.trim());
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              src={applicant.user.avatar}
              name={applicant.user.name}
              size="sm"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white truncate">
                Message {applicant.user.name}
              </h3>
              <p className="text-[11px] text-neutral-500 truncate flex items-center gap-1">
                <Mail className="w-3 h-3 text-[#D99B00] dark:text-[#FFC928] shrink-0" />
                <span>Delivers directly to candidate mail inbox ({email})</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Quick Templates */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
              Quick templates
            </span>
            <div className="flex flex-wrap gap-1.5">
              {templates.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setSubject(tpl.subject);
                    setBody(tpl.body);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928]/20 hover:text-[#B87A00] dark:hover:text-[#FFC928] text-neutral-700 dark:text-neutral-300 border border-slate-200/80 dark:border-neutral-700 transition-colors cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="candidate-mail-subject"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Subject
            </label>
            <input
              id="candidate-mail-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject line..."
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="candidate-mail-body"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Message
            </label>
            <textarea
              id="candidate-mail-body"
              required
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message to the candidate..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-[13px] bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!subject.trim() || !body.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send to Mail Inbox</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
