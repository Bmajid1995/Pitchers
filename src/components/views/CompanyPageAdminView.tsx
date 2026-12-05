import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Clock, 
  Edit3, 
  Briefcase, 
  Calendar, 
  Settings, 
  ShoppingBag, 
  Image as ImageIcon, 
  MessageSquare, 
  TrendingUp, 
  Plus, 
  Moon, 
  Sun, 
  ArrowLeft, 
  Check, 
  X, 
  ExternalLink, 
  Globe, 
  Users, 
  Sparkles,
  Share2,
  Trash2,
  Building2,
  CheckCircle2,
  UserCheck
} from 'lucide-react';
import { Project, User, Job, Post } from '../../types';

interface CompanyPageAdminViewProps {
  project: Project;
  currentUser: User;
  onBack: () => void;
  onUpdateProject?: (updated: Project) => void;
  onSelectView?: (view: any) => void;
  onToast?: (msg: string) => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onAddPost?: (post: Partial<Post>) => void;
  onAddJob?: (job: Partial<Job>) => void;
}

export type CompanyAdminTab = 
  | 'dashboard' 
  | 'page-post' 
  | 'activity' 
  | 'edit-page' 
  | 'jobs' 
  | 'events' 
  | 'settings';

export const CompanyPageAdminView: React.FC<CompanyPageAdminViewProps> = ({
  project: initialProject,
  currentUser,
  onBack,
  onUpdateProject,
  onSelectView,
  onToast,
  isDark = false,
  onToggleTheme,
  onAddPost,
  onAddJob,
}) => {
  const [project, setProject] = useState<Project>(initialProject);
  const [activeTab, setActiveTab] = useState<CompanyAdminTab>('dashboard');
  const [isMemberView, setIsMemberView] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(project.followersCount ?? 0);

  // Modals state
  const [isServicesModalOpen, setIsServicesModalOpen] = useState(false);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isFollowPagesModalOpen, setIsFollowPagesModalOpen] = useState(false);
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
  const [isEditPageModalOpen, setIsEditPageModalOpen] = useState(false);

  // Form states for modals
  const [newServiceText, setNewServiceText] = useState('');
  const [servicesList, setServicesList] = useState<string[]>(
    project.services || ['Enterprise Software', 'AI Solutions', 'Cloud Architecture']
  );
  const [coverInputUrl, setCoverInputUrl] = useState(
    project.coverImage || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'
  );

  // Post composer state
  const [postContent, setPostContent] = useState('');
  const [companyPosts, setCompanyPosts] = useState<Array<{ id: string; content: string; createdAt: string; likes: number }>>([]);

  // Job state & filter
  type JobFilterOption = 'all' | 'open' | 'closed' | 'drafts' | 'remote' | 'on-site';
  const [jobFilter, setJobFilter] = useState<JobFilterOption>('all');
  const [jobTitle, setJobTitle] = useState('');
  const [jobLocation, setJobLocation] = useState('Remote');
  const [jobType, setJobType] = useState<'Full-time' | 'Contract' | 'Remote' | 'Hybrid'>('Full-time');
  const [jobSalary, setJobSalary] = useState('$120k - $160k');
  const [companyJobs, setCompanyJobs] = useState<Array<{
    id: string;
    title: string;
    location: string;
    type: 'Full-time' | 'Contract' | 'Remote' | 'Hybrid';
    salary: string;
    status: 'open' | 'closed' | 'draft';
    workplace: 'remote' | 'on-site' | 'hybrid';
    applicantsCount: number;
    postedAt: string;
  }>>([]);

  // Edit Page form state
  const [editTitle, setEditTitle] = useState(project.title);
  const [editTagline, setEditTagline] = useState(project.tagline || '');
  const [editCategory, setEditCategory] = useState(project.category || 'Technology');
  const [editOrgSize, setEditOrgSize] = useState(project.orgSize || '2-10');
  const [editWebsite, setEditWebsite] = useState(project.link || '');
  const [editAbout, setEditAbout] = useState(project.description || '');

  // Peer companies for "Add Pages to Follow"
  const [peerPages, setPeerPages] = useState([
    { id: 'p1', name: 'Voxel AI Systems', category: 'Artificial Intelligence', followers: '1.2k', followed: false },
    { id: 'p2', name: 'OpenFin Labs', category: 'Fintech & Payments', followers: '840', followed: false },
    { id: 'p3', name: 'HyperScale Cloud', category: 'DevOps & Infrastructure', followers: '3.4k', followed: false },
    { id: 'p4', name: 'Starlight Studio', category: 'Design & Creative', followers: '2.1k', followed: false },
  ]);

  const handleSaveServices = () => {
    const updated = { ...project, services: servicesList };
    setProject(updated);
    onUpdateProject?.(updated);
    setIsServicesModalOpen(false);
    onToast?.('Company services updated successfully');
  };

  const handleSaveCover = (url: string) => {
    const updated = { ...project, coverImage: url };
    setProject(updated);
    onUpdateProject?.(updated);
    setIsCoverModalOpen(false);
    onToast?.('Cover image updated successfully');
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContent.trim()) return;
    const newPost = {
      id: `cp-${Date.now()}`,
      content: postContent.trim(),
      createdAt: 'Just now',
      likes: 0
    };
    setCompanyPosts([newPost, ...companyPosts]);
    onAddPost?.({
      content: postContent.trim(),
      author: {
        ...currentUser,
        name: project.title,
        handle: project.slug || project.title.toLowerCase().replace(/\s+/g, '-'),
        role: `${project.category || 'Company'} Page`,
        company: project.title,
        avatar: project.logo || currentUser.avatar,
      }
    });
    setPostContent('');
    setIsPostModalOpen(false);
    onToast?.(`Post published from ${project.title}`);
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;
    const isRemote = jobLocation.toLowerCase().includes('remote');
    const newJob = {
      id: `cj-${Date.now()}`,
      title: jobTitle.trim(),
      location: jobLocation.trim() || 'Remote',
      type: jobType,
      salary: jobSalary.trim() || '$120k - $160k',
      status: 'open' as const,
      workplace: isRemote ? ('remote' as const) : ('on-site' as const),
      applicantsCount: 0,
      postedAt: 'Just now'
    };
    setCompanyJobs([newJob, ...companyJobs]);
    onAddJob?.({
      title: jobTitle.trim(),
      company: project.title,
      companyLogo: project.logo,
      location: jobLocation.trim() || 'Remote',
      type: jobType,
      salary: jobSalary.trim() || '$120k - $160k',
      description: `Join ${project.title} as ${jobTitle.trim()}. We are building groundbreaking solutions in ${project.category || 'Technology'}.`
    });
    setJobTitle('');
    setIsJobModalOpen(false);
    onToast?.(`Job listing "${newJob.title}" posted successfully`);
  };

  const handleSavePageEdits = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Project = {
      ...project,
      title: editTitle.trim() || project.title,
      tagline: editTagline.trim() || project.tagline,
      category: editCategory.trim() || project.category,
      orgSize: editOrgSize.trim() || project.orgSize,
      link: editWebsite.trim() || project.link,
      description: editAbout.trim() || project.description,
    };
    setProject(updated);
    onUpdateProject?.(updated);
    setIsEditPageModalOpen(false);
    onToast?.('Company page details updated successfully');
  };

  const toggleFollowPeer = (id: string) => {
    setPeerPages(prev => prev.map(p => {
      if (p.id === id) {
        const next = !p.followed;
        onToast?.(next ? `Now following ${p.name}` : `Unfollowed ${p.name}`);
        return { ...p, followed: next };
      }
      return p;
    }));
  };

  const filteredCompanyJobs = companyJobs.filter((job) => {
    if (jobFilter === 'all') return true;
    if (jobFilter === 'open') return job.status === 'open';
    if (jobFilter === 'closed') return job.status === 'closed';
    if (jobFilter === 'drafts') return job.status === 'draft';
    if (jobFilter === 'remote') return job.workplace === 'remote' || job.type === 'Remote' || job.location.toLowerCase().includes('remote');
    if (jobFilter === 'on-site') return job.workplace === 'on-site' || job.type !== 'Remote';
    return true;
  });

  // ----------------------------------------------------------------------
  // PUBLIC / MEMBER VIEW (when user toggles "View as member")
  // ----------------------------------------------------------------------
  if (isMemberView) {
    return (
      <div className="w-full max-w-[1240px] mx-auto px-3 sm:px-6 py-4 space-y-6 animate-in fade-in duration-200">
        {/* Top Member Notification Bar */}
        <div className="bg-white dark:bg-[#161B22] border border-[#FFC928] dark:border-[#FFC928]/80 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200">
              You are viewing this page as a public member
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsMemberView(false)}
            className="px-4 py-1.5 rounded-full bg-[#FFC928] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
          >
            View as admin
          </button>
        </div>

        {/* Company Header Card */}
        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-xs">
          {/* Cover Image Banner */}
          <div className="h-44 sm:h-60 relative w-full bg-linear-to-r from-amber-400 via-amber-300 to-[#FFC928] overflow-hidden">
            {project.coverImage ? (
              <img src={project.coverImage} alt="Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-linear-to-r from-amber-400 via-yellow-300 to-[#FFC928] opacity-90" />
            )}
            <button
              onClick={onBack}
              className="absolute top-4 left-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Details Bar */}
          <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-0 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-4">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#185adb] dark:bg-[#1e60eb] p-1 bg-white dark:bg-[#161B22] shadow-xl ring-4 ring-white dark:ring-[#161B22] shrink-0 overflow-hidden flex items-center justify-center">
                  {project.logo ? (
                    <img src={project.logo} alt={project.title} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <svg className="w-14 h-14 text-white" viewBox="0 0 32 32" fill="currentColor">
                      <rect x="7" y="8" width="14" height="4" rx="2" />
                      <rect x="11" y="14" width="14" height="4" rx="2" />
                      <rect x="7" y="20" width="14" height="4" rx="2" />
                    </svg>
                  )}
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white flex items-center gap-2">
                    <span>{project.title}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B87A00] dark:text-[#FFC928] bg-[#FFC928]/15 px-2 py-0.5 rounded-full border border-amber-500/20">
                      {project.ventureType || 'Startup'}
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-medium mt-0.5">
                    {project.tagline || 'Leading company in ' + (project.category || 'technology')}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-neutral-500 mt-2 flex-wrap">
                    <span>{project.category || 'Technology'}</span>
                    <span>•</span>
                    <span>{project.orgSize || '2-10'} Employees</span>
                    <span>•</span>
                    <span>{followersCount} Followers</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isFollowing;
                    setIsFollowing(next);
                    setFollowersCount(prev => next ? prev + 1 : Math.max(0, prev - 1));
                    onToast?.(next ? `You followed ${project.title}` : `Unfollowed ${project.title}`);
                  }}
                  className={`px-6 py-2 rounded-full font-bold text-xs sm:text-sm cursor-pointer shadow-xs transition-all ${
                    isFollowing 
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-slate-200 dark:border-neutral-700' 
                      : 'bg-[#FFC928] hover:bg-[#FCD34D] text-neutral-950'
                  }`}
                >
                  {isFollowing ? '✓ Following' : '+ Follow'}
                </button>
                {project.link && (
                  <a
                    href={project.link.startsWith('http') ? project.link : `https://${project.link}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-full border border-slate-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {/* About Box */}
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-neutral-800 space-y-3">
              <h3 className="font-bold text-sm text-neutral-900 dark:text-white">About</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-3xl">
                {project.description || `${project.title} is an organization dedicated to innovation in the ${project.category || 'technology'} ecosystem.`}
              </p>
            </div>

            {/* Services Box */}
            {servicesList.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-neutral-800 space-y-3">
                <h3 className="font-bold text-sm text-neutral-900 dark:text-white">Services & Offerings</h3>
                <div className="flex flex-wrap gap-2">
                  {servicesList.map((srv, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-900 dark:text-amber-200 border border-amber-500/20 text-xs font-semibold"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // MAIN ADMIN DASHBOARD VIEW (Exact match to screenshot!)
  // ----------------------------------------------------------------------
  return (
    <div className="w-full max-w-[1240px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        
        {/* ========================================================
            LEFT COLUMN: Company Profile Card + Admin Menu (Sticky)
            ======================================================== */}
        <div className="w-full lg:w-[260px] xl:w-[280px] shrink-0 space-y-4 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar">
          
          {/* Company Profile Card (Matches Screenshot) */}
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs">
            {/* Top yellow banner */}
            <div className="h-16 bg-[#FFC928] relative" />
            
            {/* Centered company logo overlapping banner */}
            <div className="flex justify-center -mt-9 relative px-4">
              <div className="p-1 rounded-full bg-white dark:bg-[#161B22] shadow-md ring-2 ring-white dark:ring-[#161B22]">
                <div className="w-16 h-16 rounded-full bg-[#185adb] dark:bg-[#1e60eb] flex items-center justify-center overflow-hidden">
                  {project.logo ? (
                    <img src={project.logo} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <svg className="w-9 h-9 text-white" viewBox="0 0 32 32" fill="currentColor">
                      <rect x="7" y="8" width="14" height="4" rx="2" />
                      <rect x="11" y="14" width="14" height="4" rx="2" />
                      <rect x="7" y="20" width="14" height="4" rx="2" />
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* Company Info */}
            <div className="px-4 pt-2 pb-4 text-center">
              <h3 className="font-bold text-neutral-900 dark:text-white text-base truncate">
                {project.title}
              </h3>
              <p className="text-xs text-neutral-500 capitalize mt-0.5">
                {project.category || 'Technology'}
              </p>

              {/* Stats row */}
              <div className="flex items-center justify-around pt-3 mt-3 border-t border-slate-100 dark:border-neutral-800/80 text-center">
                <div>
                  <span className="block font-bold text-neutral-900 dark:text-white text-xs">
                    {followersCount}
                  </span>
                  <span className="text-[10px] text-neutral-500">Followers</span>
                </div>
                <div className="w-px h-6 bg-slate-200 dark:bg-neutral-800" />
                <div>
                  <span className="block font-bold text-neutral-900 dark:text-white text-xs">
                    {project.orgSize || '2-10'}
                  </span>
                  <span className="text-[10px] text-neutral-500">Employees</span>
                </div>
              </div>

              {/* + Create Button */}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateMenuOpen(true)}
                  className="w-full py-1.5 px-4 rounded-full border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#12161D] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create</span>
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Menu Card (Matches Screenshot: MAIN & ACTIONS) */}
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-2.5 shadow-xs space-y-1">
            {/* MAIN Category */}
            <div className="px-3 pt-2 pb-1 text-[10px] font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">
              MAIN
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'dashboard'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <LayoutDashboard className={`w-4 h-4 shrink-0 ${activeTab === 'dashboard' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('page-post');
                setIsPostModalOpen(true);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'page-post'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <FileText className={`w-4 h-4 shrink-0 ${activeTab === 'page-post' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
              <span>Page Post</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('activity');
                onToast?.('Showing company performance and visitor statistics');
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'activity'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <Clock className={`w-4 h-4 shrink-0 ${activeTab === 'activity' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
              <span>Activity</span>
            </button>

            {/* ACTIONS Category */}
            <div className="px-3 pt-3 pb-1 text-[10px] font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">
              ACTIONS
            </div>

            <button
              type="button"
              onClick={() => setIsEditPageModalOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition-all cursor-pointer text-left"
            >
              <Edit3 className="w-4 h-4 text-neutral-500 shrink-0" />
              <span>Edit Page</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('jobs')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'jobs'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <Briefcase className={`w-4 h-4 shrink-0 ${activeTab === 'jobs' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
              <span>Jobs</span>
            </button>

            <button
              type="button"
              onClick={() => onToast?.('Event creation module for ' + project.title)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition-all cursor-pointer text-left"
            >
              <Calendar className="w-4 h-4 text-neutral-500 shrink-0" />
              <span>Events</span>
            </button>

            <button
              type="button"
              onClick={() => onToast?.('Company security and admin management')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition-all cursor-pointer text-left"
            >
              <Settings className="w-4 h-4 text-neutral-500 shrink-0" />
              <span>Settings</span>
            </button>
          </div>

          {/* Bottom Footer & Theme Toggle */}
          <div className="flex items-center justify-between pt-2 px-1">
            <span className="text-[11px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 cursor-pointer">
              Help • Legal
            </span>
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer"
                title="Toggle Theme"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* ========================================================
            RIGHT COLUMN: Company Admin Dashboard (Screenshot layout)
            ======================================================== */}
        <div className="flex-1 w-full space-y-6">

          {activeTab === 'jobs' ? (
            /* ========================================================
               JOBS STATS & MANAGEMENT VIEW (Exact match to image_c4b3dee1.png)
               ======================================================== */
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* 1. FILTER BY Pill Bar */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-2.5 flex-wrap shadow-xs">
                <span className="text-[11px] sm:text-xs font-bold text-neutral-400 dark:text-neutral-500 tracking-wider uppercase mr-1">
                  FILTER BY:
                </span>
                {(
                  [
                    { id: 'all', label: 'All Jobs' },
                    { id: 'open', label: 'Open' },
                    { id: 'closed', label: 'Closed' },
                    { id: 'drafts', label: 'Drafts' },
                    { id: 'remote', label: 'Remote' },
                    { id: 'on-site', label: 'On-Site' },
                  ] as const
                ).map((tab) => {
                  const isActive = jobFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setJobFilter(tab.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#FFC928] text-neutral-950 font-bold shadow-xs'
                          : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* 2. 4 STAT CARDS (2x2 Grid, Matches image_c4b3dee1.png) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {/* Card 1: ACTIVE JOBS */}
                <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
                  <div>
                    <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
                      ACTIVE JOBS
                    </span>
                    <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
                      {companyJobs.filter((j) => j.status === 'open').length}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
                      <span>↑</span>
                      <span>20% from last month</span>
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-6 h-6 stroke-[2]" />
                  </div>
                </div>

                {/* Card 2: TOTAL APPLICATIONS */}
                <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
                  <div>
                    <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
                      TOTAL APPLICATIONS
                    </span>
                    <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
                      {companyJobs.reduce((acc, j) => acc + j.applicantsCount, 0)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
                      <span>↑</span>
                      <span>35% from last month</span>
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 stroke-[2]" />
                  </div>
                </div>

                {/* Card 3: INTERVIEW STAGE */}
                <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
                  <div>
                    <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
                      INTERVIEW STAGE
                    </span>
                    <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
                      18
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
                      <span>↑</span>
                      <span>12% from last week</span>
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <UserCheck className="w-6 h-6 stroke-[2]" />
                  </div>
                </div>

                {/* Card 4: AVG. TIME TO HIRE */}
                <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
                  <div>
                    <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
                      AVG. TIME TO HIRE
                    </span>
                    <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5">
                      24 days
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 mt-2">
                      <span>↓</span>
                      <span>8% from last quarter</span>
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 stroke-[2]" />
                  </div>
                </div>
              </div>

              {/* 3. Current Job Openings Card (Matches image_c4b3dee1.png) */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                    Current Job Openings
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsJobModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs shadow-xs transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Post a Job</span>
                  </button>
                </div>

                {filteredCompanyJobs.length === 0 ? (
                  <div className="py-12 sm:py-16 text-center space-y-3">
                    <div className="w-16 h-16 rounded-2xl text-slate-300 dark:text-neutral-700 mx-auto flex items-center justify-center">
                      <ShoppingBag className="w-14 h-14 stroke-[1.25]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-neutral-900 dark:text-white">
                        No Jobs Posted Yet
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
                        Create your first job posting to start receiving applications
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setIsJobModalOpen(true)}
                        className="px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 cursor-pointer inline-flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        <span>Post a Job</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 divide-y divide-slate-100 dark:divide-neutral-800">
                    {filteredCompanyJobs.map((job) => (
                      <div
                        key={job.id}
                        className="pt-3 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white">
                              {job.title}
                            </h4>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              job.status === 'open'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                            }`}>
                              {job.status.toUpperCase()}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-medium">
                              {job.type}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-500 flex items-center gap-2">
                            <span>{job.location}</span>
                            <span>•</span>
                            <span>{job.salary}</span>
                            <span>•</span>
                            <span>Posted {job.postedAt}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700">
                            {job.applicantsCount} applicants
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onToast?.(`Viewing applicants for ${job.title}`);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
                          >
                            View Applicants
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Top Admin Alert Banner */}
          <div className="bg-white dark:bg-[#161B22] border border-[#FFC928] dark:border-[#FFC928]/80 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 flex items-center justify-between shadow-xs">
            <span className="text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200">
              You are viewing this page as an admin
            </span>
            <button
              type="button"
              onClick={() => setIsMemberView(true)}
              className="px-4 py-1.5 rounded-full bg-[#FFC928] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
            >
              View as member
            </button>
          </div>

          {/* ========================================================
              SECTION 1: Tasks
              ======================================================== */}
          <div className="space-y-3">
            {/* Section Header with Yellow Bar */}
            <div className="flex items-center gap-2 pt-1">
              <div className="w-1 h-4 bg-[#FFC928] rounded-full" />
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Tasks
              </h2>
            </div>

            {/* Task Card 1: Add services */}
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                    Add services to your company page
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Showcase what you offer so potential clients can quickly understand your value.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsServicesModalOpen(true)}
                className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-colors cursor-pointer shrink-0"
              >
                Add Services
              </button>
            </div>

            {/* Task Card 2: Add cover image */}
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                    Add cover image
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Make a strong first impression with a cover image that represents your brand.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCoverModalOpen(true)}
                className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-colors cursor-pointer shrink-0"
              >
                Change Cover
              </button>
            </div>
          </div>

          {/* ========================================================
              SECTION 2: Recent Activity
              ======================================================== */}
          <div className="space-y-3">
            {/* Section Header with Yellow Bar */}
            <div className="flex items-center gap-2 pt-1">
              <div className="w-1 h-4 bg-[#FFC928] rounded-full" />
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Recent Activity
              </h2>
            </div>

            {/* Empty Recent Activity Card */}
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-8 sm:p-12 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800/60 flex items-center justify-center text-neutral-400">
                <FileText className="w-5 h-5" />
              </div>

              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                  No recent posts
                </h3>
                <p className="text-xs text-neutral-500 mt-1 max-w-sm leading-relaxed">
                  Pages that post 2× a week grow followers faster. Start a post to get going.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Start a Post</span>
              </button>

              {/* Engagement Stat Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs shadow-2xs">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Posting <span className="font-bold">2× per week</span> can increase engagement by <span className="font-bold">up to 40%</span>
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================
              SECTION 3: Hiring
              ======================================================== */}
          <div className="space-y-3">
            {/* Section Header with Yellow Bar */}
            <div className="flex items-center gap-2 pt-1">
              <div className="w-1 h-4 bg-[#FFC928] rounded-full" />
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Hiring
              </h2>
            </div>

            {/* Hiring Card */}
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-8 sm:p-12 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800/60 flex items-center justify-center text-neutral-400">
                <Briefcase className="w-5 h-5" />
              </div>

              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                  Need to hire fast?
                </h3>
                <p className="text-xs text-neutral-500 mt-1 max-w-sm leading-relaxed">
                  Get 3× more qualified applicants when you promote your job post to the right audience.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsJobModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                <span>Post a Job</span>
              </button>
            </div>
          </div>

          {/* ========================================================
              SECTION 4: Industry Conversations
              ======================================================== */}
          <div className="space-y-3">
            {/* Section Header with Yellow Bar */}
            <div className="flex items-center gap-2 pt-1">
              <div className="w-1 h-4 bg-[#FFC928] rounded-full" />
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Industry Conversations
              </h2>
            </div>

            {/* Industry Conversations Card */}
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-8 sm:p-12 shadow-xs flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-12 h-12 rounded-full border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800/60 flex items-center justify-center text-neutral-400">
                <MessageSquare className="w-5 h-5" />
              </div>

              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                  Join the conversation
                </h3>
                <p className="text-xs text-neutral-500 mt-1 max-w-sm leading-relaxed">
                  Build brand awareness by engaging with recent conversations in your industry.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Start a Post</span>
              </button>

              {/* Dashed Sub-card: Your feed is empty */}
              <div className="w-full max-w-md border border-dashed border-slate-200 dark:border-neutral-700 rounded-xl p-6 text-center space-y-2 bg-neutral-50/50 dark:bg-neutral-900/30">
                <h4 className="font-bold text-xs sm:text-sm text-neutral-900 dark:text-white">
                  Your feed is empty
                </h4>
                <p className="text-xs text-neutral-500">
                  Follow other pages in your industry to get content inspiration.
                </p>
                <button
                  type="button"
                  onClick={() => setIsFollowPagesModalOpen(true)}
                  className="text-xs font-bold text-neutral-900 dark:text-white hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-colors cursor-pointer pt-1"
                >
                  Add Pages to Follow
                </button>
              </div>
            </div>
          </div>
            </>
          )}

        </div>

      </div>

      {/* ========================================================
          MODAL 1: Add Services Modal
          ======================================================== */}
      {isServicesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                Add Company Services
              </h3>
              <button
                onClick={() => setIsServicesModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. AI Strategy, Custom Software, UX Audit"
                  value={newServiceText}
                  onChange={(e) => setNewServiceText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (newServiceText.trim()) {
                        setServicesList([...servicesList, newServiceText.trim()]);
                        setNewServiceText('');
                      }
                    }
                  }}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newServiceText.trim()) {
                      setServicesList([...servicesList, newServiceText.trim()]);
                      setNewServiceText('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FFC928] font-bold text-xs text-neutral-950 cursor-pointer"
                >
                  Add
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pt-2">
                {servicesList.map((srv, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-100 dark:border-neutral-800 text-xs"
                  >
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{srv}</span>
                    <button
                      onClick={() => setServicesList(servicesList.filter((_, i) => i !== idx))}
                      className="text-neutral-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setIsServicesModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveServices}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs"
              >
                Save Services
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: Change Cover Modal
          ======================================================== */}
      {isCoverModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                Update Cover Image
              </h3>
              <button
                onClick={() => setIsCoverModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Preset Cover Options
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
                  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
                  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
                  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
                ].map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCoverInputUrl(img)}
                    className={`h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      coverInputUrl === img ? 'border-[#FFC928] ring-2 ring-[#FFC928]/40' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="cover" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Or Paste Custom Image URL
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={coverInputUrl}
                  onChange={(e) => setCoverInputUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setIsCoverModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveCover(coverInputUrl)}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs"
              >
                Set Cover
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3: Start a Post Modal
          ======================================================== */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#185adb] flex items-center justify-center text-white font-bold text-xs">
                  {project.title.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                    Post as {project.title}
                  </h3>
                  <p className="text-[10px] text-neutral-500">Visible to network & company followers</p>
                </div>
              </div>
              <button
                onClick={() => setIsPostModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <textarea
              rows={4}
              placeholder="What's new with your company? Share updates, milestones, or launches..."
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none"
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatePost}
                disabled={!postContent.trim()}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs disabled:opacity-50 cursor-pointer"
              >
                Publish Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 4: Post a Job Modal
          ======================================================== */}
      {isJobModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928]" />
                <span>Post a Job at {project.title}</span>
              </h3>
              <button
                onClick={() => setIsJobModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Type
                  </label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Salary / Compensation
                </label>
                <input
                  type="text"
                  placeholder="e.g. $130,000 - $170,000 + Equity"
                  value={jobSalary}
                  onChange={(e) => setJobSalary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setIsJobModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateJob}
                disabled={!jobTitle.trim()}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs disabled:opacity-50 cursor-pointer"
              >
                Publish Job
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 5: Add Pages to Follow Modal
          ======================================================== */}
      {isFollowPagesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                Discover Industry Pages
              </h3>
              <button
                onClick={() => setIsFollowPagesModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {peerPages.map((page) => (
                <div
                  key={page.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-100 dark:border-neutral-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] font-bold text-xs flex items-center justify-center">
                      {page.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-neutral-900 dark:text-white">
                        {page.name}
                      </h4>
                      <p className="text-[10px] text-neutral-500">
                        {page.category} • {page.followers} followers
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFollowPeer(page.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      page.followed
                        ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                        : 'bg-[#FFC928] text-neutral-950 font-bold hover:bg-[#FCD34D]'
                    }`}
                  >
                    {page.followed ? 'Following' : '+ Follow'}
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setIsFollowPagesModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 6: Quick Create Action Menu Modal
          ======================================================== */}
      {isCreateMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-xs w-full shadow-2xl overflow-hidden p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                Create for {project.title}
              </h3>
              <button onClick={() => setIsCreateMenuOpen(false)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => {
                setIsCreateMenuOpen(false);
                setIsPostModalOpen(true);
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left text-xs font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Create a Page Post</span>
            </button>
            <button
              onClick={() => {
                setIsCreateMenuOpen(false);
                setIsJobModalOpen(true);
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left text-xs font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <Briefcase className="w-4 h-4 text-blue-500" />
              <span>Post a Job Listing</span>
            </button>
            <button
              onClick={() => {
                setIsCreateMenuOpen(false);
                setIsServicesModalOpen(true);
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left text-xs font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-500" />
              <span>Add Company Services</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 7: Edit Page Modal
          ======================================================== */}
      {isEditPageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#FFC928]" />
                <span>Edit Organization Details</span>
              </h3>
              <button
                onClick={() => setIsEditPageModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePageEdits} className="space-y-3 max-h-[70vh] overflow-y-auto px-1">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Company Size
                  </label>
                  <input
                    type="text"
                    value={editOrgSize}
                    onChange={(e) => setEditOrgSize(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Website URL
                </label>
                <input
                  type="text"
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  About / Description
                </label>
                <textarea
                  rows={3}
                  value={editAbout}
                  onChange={(e) => setEditAbout(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsEditPageModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
