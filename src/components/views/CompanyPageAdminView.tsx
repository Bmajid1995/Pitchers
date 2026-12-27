import React, { useState } from 'react';
import { createPortal } from 'react-dom';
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
  UserCheck,
  Search,
  PlayCircle,
  BarChart2,
  Code2,
  Camera,
  Mail,
  Layers,
  Upload,
  AtSign,
  Copy
} from 'lucide-react';
import { Project, User, Job, Post, ComposerMode } from '../../types';
import { StartupsSidebarWidget } from '../sidebar/StartupsSidebarWidget';
import { PostCard } from '../feed/PostCard';
import { CreatePostModal } from '../feed/CreatePostModal';
import { CompanyEventsTab } from './CompanyEventsTab';
import { CompanySettingsTab } from './CompanySettingsTab';
import { CompanyPostJobModal, CompanyJobPayload } from './CompanyPostJobModal';
import {
  CompanyJobApplicant,
  CompanyJobRecord,
  CandidateStage,
  CompanyJobApplicantsView,
  MessageCandidateModal,
  loadCompanyJobs,
  saveCompanyJobs,
} from './CompanyJobsApplicantsSection';
import {
  CompanyMailTab,
  CompanyMailThread,
  formatApplicationSubject,
  loadCompanyMailThreads,
  saveCompanyMailThreads,
} from './CompanyMailTab';

interface CompanyPageAdminViewProps {
  project: Project;
  currentUser: User;
  allProjects?: Project[];
  posts?: Post[];
  onBack: () => void;
  onUpdateProject?: (updated: Project) => void;
  onSelectCompany?: (project: Project) => void;
  onToggleFollowProject?: (projectId: string) => void;
  onSelectView?: (view: any) => void;
  onToast?: (msg: string) => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onAddPost?: (post: Partial<Post>) => void;
  onAddJob?: (job: Partial<Job>) => void;
  onLikePost?: (postId: string) => void;
  onBookmarkPost?: (postId: string) => void;
  onRepost?: (postId: string) => void;
  onAddComment?: (postId: string, text: string, replyToCommentId?: string, replyToUser?: string, imageUrl?: string, authorOverride?: User) => void;
  onSharePost?: (post: Post) => void;
  onDeletePost?: (postId: string) => void;
  onAuthorClick?: (user: User) => void;
  onHashtagClick?: (tag: string) => void;
  onSendCandidateMessage?: (recipient: User, subject: string, body: string) => void;
}

export type CompanyAdminTab = 
  | 'dashboard' 
  | 'page-post' 
  | 'activity' 
  | 'edit-page' 
  | 'jobs' 
  | 'mail'
  | 'events' 
  | 'settings';

export const CompanyPageAdminView: React.FC<CompanyPageAdminViewProps> = ({
  project: initialProject,
  currentUser,
  allProjects = [],
  posts = [],
  onBack,
  onUpdateProject,
  onSelectCompany,
  onToggleFollowProject,
  onSelectView,
  onToast,
  isDark = false,
  onToggleTheme,
  onAddPost,
  onAddJob,
  onLikePost,
  onBookmarkPost,
  onRepost,
  onAddComment,
  onSharePost,
  onDeletePost,
  onAuthorClick,
  onHashtagClick,
  onSendCandidateMessage,
}) => {
  const [project, setProject] = useState<Project>(initialProject);
  const [activeTab, setActiveTab] = useState<CompanyAdminTab>('dashboard');
  const [activityFilter, setActivityFilter] = useState<'all' | 'updates' | 'launches'>('all');
  const [activitySearch, setActivitySearch] = useState('');
  const [isMemberView, setIsMemberView] = useState(false);
  const [isFollowing, setIsFollowing] = useState(Boolean(initialProject.isFollowing));
  const [followersCount, setFollowersCount] = useState(project.followersCount ?? 0);

  const similarStartups = allProjects.filter((p) => p.id !== project.id);

  // Match all posts published on/for this company page
  const pagePosts = React.useMemo(() => {
    const titleLower = project.title.trim().toLowerCase();
    const slugLower = (project.slug || '').trim().toLowerCase();

    return posts.filter((post) => {
      const authorName = (post.author?.name || '').trim().toLowerCase();
      const authorCompany = (post.author?.company || '').trim().toLowerCase();
      const authorHandle = (post.author?.handle || '').trim().toLowerCase();
      const postTitle = (post.title || '').toLowerCase();
      const isStartupLaunch = (post.categoryTag || '').toLowerCase().includes('launch');

      return (
        authorName === titleLower ||
        authorCompany === titleLower ||
        (Boolean(slugLower) && authorHandle === slugLower) ||
        (isStartupLaunch && postTitle.includes(titleLower))
      );
    });
  }, [posts, project.title, project.slug]);

  const primaryMentionHandle = React.useMemo(() => {
    const cleanSlug = (project.slug || '').trim().replace(/^@/, '');
    if (cleanSlug) return cleanSlug;
    return project.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'company';
  }, [project.slug, project.title]);

  const companyMentionData = React.useMemo(() => {
    const rawTitle = project.title.trim();
    const rawSlug = (project.slug || '').trim().replace(/^@/, '');
    const lowerTitle = rawTitle.toLowerCase();
    const compactTitle = lowerTitle.replace(/[^a-z0-9]+/g, '');
    const hyphenTitle = lowerTitle.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const underscoreTitle = lowerTitle.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

    const variants = Array.from(
      new Set(
        [rawSlug.toLowerCase(), lowerTitle, compactTitle, hyphenTitle, underscoreTitle].filter(
          (v) => v.length >= 2
        )
      )
    ).sort((a, b) => b.length - a.length);

    if (variants.length === 0) return [];

    const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(
      `(?:^|[\\s([{"'.,!?;:])(@(?:${variants.map(escapeRegex).join('|')}))(?=$|[\\s)\\]}"'.,!?;:/])`,
      'i'
    );

    const results: Array<{
      post: Post;
      matchedTag: string;
      source: 'post' | 'comment' | 'both';
      matchedComment?: { authorName: string; content: string; tag: string };
    }> = [];

    posts.forEach((post) => {
      const postText = `${post.title || ''}\n${post.content || ''}`;
      const postMatch = pattern.exec(postText);

      let commentMatch: { authorName: string; content: string; tag: string } | undefined;
      for (const comment of post.comments || []) {
        const cm = pattern.exec(comment.content || '');
        if (cm) {
          commentMatch = {
            authorName: comment.author?.name || 'Someone',
            content: comment.content,
            tag: cm[1],
          };
          break;
        }
        for (const reply of comment.replies || []) {
          const rm = pattern.exec(reply.content || '');
          if (rm) {
            commentMatch = {
              authorName: reply.author?.name || 'Someone',
              content: reply.content,
              tag: rm[1],
            };
            break;
          }
        }
        if (commentMatch) break;
      }

      if (postMatch || commentMatch) {
        results.push({
          post,
          matchedTag: postMatch?.[1] || commentMatch!.tag,
          source: postMatch && commentMatch ? 'both' : postMatch ? 'post' : 'comment',
          matchedComment: commentMatch,
        });
      }
    });

    return results;
  }, [posts, project.title, project.slug]);

  const [mentionsFilter, setMentionsFilter] = useState<'all' | 'post' | 'comment'>('all');

  const filteredCompanyMentions = React.useMemo(() => {
    if (mentionsFilter === 'all') return companyMentionData;
    if (mentionsFilter === 'post') {
      return companyMentionData.filter((m) => m.source === 'post' || m.source === 'both');
    }
    return companyMentionData.filter((m) => m.source === 'comment' || m.source === 'both');
  }, [companyMentionData, mentionsFilter]);

  const handleCopyMentionTag = () => {
    const tag = `@${primaryMentionHandle}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tag).catch(() => {});
    }
    onToast?.(`Copied ${tag}`);
  };

  const filteredActivityPosts = React.useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return pagePosts.filter((post) => {
      const tag = (post.categoryTag || '').toLowerCase();
      const matchesFilter =
        activityFilter === 'all'
          ? true
          : activityFilter === 'launches'
          ? tag.includes('launch')
          : !tag.includes('launch');

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        (post.content || '').toLowerCase().includes(q) ||
        (post.title || '').toLowerCase().includes(q) ||
        (post.author?.name || '').toLowerCase().includes(q)
      );
    });
  }, [pagePosts, activityFilter, activitySearch]);

  const formattedOrgSize = (() => {
    const raw = (project.orgSize || '2-10').trim();
    return /employee/i.test(raw) ? raw : `${raw} Employees`;
  })();

  // Modals state
  const [isServicesModalOpen, setIsServicesModalOpen] = useState(false);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postComposerMode, setPostComposerMode] = useState<ComposerMode>('photo');
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  const openPostComposer = (mode: ComposerMode = 'photo') => {
    setPostComposerMode(mode);
    setIsPostModalOpen(true);
  };

  const companyAuthorUser: User = React.useMemo(
    () => ({
      ...currentUser,
      id: `company_${project.id}`,
      name: project.title,
      handle: project.slug || project.title.toLowerCase().replace(/\s+/g, '-'),
      role: `${project.category || 'Company'} Page`,
      company: project.title,
      avatar: project.logo || '',
    }),
    [currentUser, project.id, project.title, project.slug, project.category, project.logo]
  );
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
  const [companyJobs, setCompanyJobs] = useState<CompanyJobRecord[]>(() =>
    loadCompanyJobs(initialProject.id, initialProject.title)
  );
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [messagingApplicant, setMessagingApplicant] = useState<{
    jobId: string;
    jobTitle: string;
    applicant: CompanyJobApplicant;
  } | null>(null);

  // Company HR <-> Candidate Mail state
  const [mailThreads, setMailThreads] = useState<CompanyMailThread[]>(() =>
    loadCompanyMailThreads(initialProject.id, initialProject.title, loadCompanyJobs(initialProject.id, initialProject.title))
  );
  const [activeMailThreadId, setActiveMailThreadId] = useState<string>('');

  const unreadMailCount = React.useMemo(
    () => mailThreads.reduce((sum, t) => sum + (t.unreadCount > 0 ? t.unreadCount : 0), 0),
    [mailThreads]
  );

  const upsertCompanyMailThread = (
    jobId: string,
    jobTitle: string,
    candidate: User,
    subject: string,
    body: string,
    attachmentName?: string
  ): string => {
    const cleanSubject = subject.trim() || formatApplicationSubject(jobTitle, candidate.name);
    const existing = mailThreads.find(
      (t) => t.jobId === jobId && t.candidate.id === candidate.id
    );
    const threadId = existing?.id || `${project.id}_mail_${jobId}_${candidate.id}`;
    const newMsg = {
      id: `cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: 'hr' as const,
      senderName: `${project.title} HR`,
      text: body,
      timestamp: 'Just now',
      attachmentName,
    };

    setMailThreads((prev) => {
      const idx = prev.findIndex((t) => t.id === threadId);
      let next: CompanyMailThread[];
      if (idx >= 0) {
        const updatedThread: CompanyMailThread = {
          ...prev[idx],
          subject: prev[idx].subject || cleanSubject,
          lastMessageTime: 'Just now',
          unreadCount: 0,
          messages: [...prev[idx].messages, newMsg],
        };
        next = [updatedThread, ...prev.filter((_, i) => i !== idx)];
      } else {
        const createdThread: CompanyMailThread = {
          id: threadId,
          jobId,
          jobTitle,
          candidate,
          subject: cleanSubject,
          lastMessageTime: 'Just now',
          unreadCount: 0,
          messages: [newMsg],
        };
        next = [createdThread, ...prev];
      }
      saveCompanyMailThreads(project.id, next);
      return next;
    });

    setActiveMailThreadId(threadId);
    return threadId;
  };

  // Edit Page form state
  const [editTitle, setEditTitle] = useState(project.title);
  const [editTagline, setEditTagline] = useState(project.tagline || '');
  const [editCategory, setEditCategory] = useState(project.category || 'Technology');
  const [editOrgSize, setEditOrgSize] = useState(project.orgSize || '2-10 employees');
  const [editStage, setEditStage] = useState(project.stage || 'Early Stage');
  const [editOrgType, setEditOrgType] = useState(project.orgType || 'Privately Held');
  const [editSlug, setEditSlug] = useState(
    project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  );
  const [editEmail, setEditEmail] = useState(project.companyEmail || '');
  const [editWebsite, setEditWebsite] = useState(project.link || '');
  const [editAbout, setEditAbout] = useState(project.description || '');
  const [editLogo, setEditLogo] = useState(project.logo || '');
  const [editCover, setEditCover] = useState(project.coverImage || '');
  const editLogoInputRef = React.useRef<HTMLInputElement>(null);
  const editCoverInputRef = React.useRef<HTMLInputElement>(null);

  const openEditPageModal = () => {
    setEditTitle(project.title);
    setEditTagline(project.tagline || '');
    setEditCategory(project.category || 'Technology');
    setEditOrgSize(project.orgSize || '2-10 employees');
    setEditStage(project.stage || 'Early Stage');
    setEditOrgType(project.orgType || 'Privately Held');
    setEditSlug(
      project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    );
    setEditEmail(project.companyEmail || '');
    setEditWebsite(project.link || '');
    setEditAbout(project.description || '');
    setEditLogo(project.logo || '');
    setEditCover(project.coverImage || '');
    setIsEditPageModalOpen(true);
  };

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

  const handleSaveCompanyJob = (payload: CompanyJobPayload) => {
    const newJob: CompanyJobRecord = {
      id: `cj-${Date.now()}`,
      title: payload.title,
      location: payload.location,
      type: payload.type,
      salary: payload.salary,
      status: payload.status,
      workplace: payload.workplace,
      applicantsCount: 0,
      postedAt: 'Just now',
      description: payload.description,
      skills: payload.skills,
      department: payload.department,
      experienceLevel: payload.experienceLevel,
      deadline: payload.deadline || undefined,
      applicants: [],
    };
    setCompanyJobs((prev) => {
      const next = [newJob, ...prev];
      saveCompanyJobs(project.id, next);
      return next;
    });

    if (payload.status === 'open') {
      onAddJob?.({
        title: payload.title,
        company: project.title,
        companyLogo: project.logo,
        location: payload.location,
        type: payload.type,
        salary: payload.salary,
        description: payload.description,
        aboutRole: payload.description,
        tags: payload.skills,
        experienceLevel: payload.experienceLevel,
        requirements: payload.requirements.length > 0 ? payload.requirements : undefined,
        benefits: payload.benefits.length > 0 ? payload.benefits : undefined,
      });
    }

    setIsJobModalOpen(false);
    onToast?.(
      payload.status === 'open'
        ? `Job listing "${newJob.title}" published successfully`
        : `Job listing "${newJob.title}" saved as draft`
    );
  };

  const handleSavePageEdits = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = editSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const updated: Project = {
      ...project,
      title: editTitle.trim() || project.title,
      tagline: editTagline.trim() || project.tagline,
      category: editCategory.trim() || project.category,
      orgSize: editOrgSize.trim() || project.orgSize,
      stage: editStage.trim() || project.stage,
      orgType: editOrgType.trim() || project.orgType,
      slug: cleanSlug || project.slug,
      companyEmail: editEmail.trim() || undefined,
      link: editWebsite.trim() || project.link,
      description: editAbout.trim() || project.description,
      logo: editLogo.trim() || undefined,
      coverImage: editCover.trim() || undefined,
    };
    setProject(updated);
    onUpdateProject?.(updated);
    setIsEditPageModalOpen(false);
    onToast?.('Company page details updated successfully');
  };

  const toggleFollowPeer = (id: string) => {
    const target = peerPages.find(p => p.id === id);
    if (!target) return;
    const next = !target.followed;
    setPeerPages(prev => prev.map(p => (p.id === id ? { ...p, followed: next } : p)));
    onToast?.(next ? `Now following ${target.name}` : `Unfollowed ${target.name}`);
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
      <div className="w-full max-w-[1320px] mx-auto px-3 sm:px-6 py-4 space-y-5 animate-in fade-in duration-200">
        {/* Top Member Notification Bar */}
        <div className="bg-white dark:bg-[#161B22] border border-[#FFC928] dark:border-[#FFC928]/80 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">
              You are viewing this page as a public member
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsMemberView(false)}
            className="px-4 py-1.5 rounded-full bg-[#FFC928] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs transition-colors cursor-pointer shadow-2xs shrink-0"
          >
            View as admin
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* Main Company Page Column */}
          <div className="flex-1 min-w-0 w-full">
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-xs">
              {/* Cover Image Banner — NO text overlays on banner */}
              <div className="h-44 sm:h-56 relative w-full bg-linear-to-r from-amber-400 via-amber-300 to-[#FFC928] overflow-hidden">
                {project.coverImage ? (
                  <img
                    src={project.coverImage}
                    alt="Cover"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-r from-amber-400 via-yellow-300 to-[#FFC928] opacity-90" />
                )}
                <button
                  type="button"
                  onClick={onBack}
                  className="absolute top-4 left-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors cursor-pointer"
                  aria-label="Go back"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Details Section — only logo overlaps the banner; all text sits cleanly below it */}
              <div className="px-6 sm:px-8 pb-6 sm:pb-8 relative">
                {/* Row 1: Overlapping Logo (left) + Action Buttons (right, below banner) */}
                <div className="flex items-end justify-between gap-4">
                  <div className="-mt-12 sm:-mt-14 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-1.5 bg-white dark:bg-[#161B22] shadow-xl ring-4 ring-white dark:ring-[#161B22] shrink-0">
                    <div className="w-full h-full rounded-xl bg-[#185adb] dark:bg-[#1e60eb] overflow-hidden flex items-center justify-center">
                      {project.logo ? (
                        <img
                          src={project.logo}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg className="w-12 h-12 sm:w-14 sm:h-14 text-white" viewBox="0 0 32 32" fill="currentColor">
                          <rect x="7" y="8" width="14" height="4" rx="2" />
                          <rect x="11" y="14" width="14" height="4" rx="2" />
                          <rect x="7" y="20" width="14" height="4" rx="2" />
                        </svg>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isFollowing;
                        setIsFollowing(next);
                        setFollowersCount((prev) => (next ? prev + 1 : Math.max(0, prev - 1)));
                        onToggleFollowProject?.(project.id);
                        if (!onToggleFollowProject) {
                          onToast?.(next ? `You followed ${project.title}` : `Unfollowed ${project.title}`);
                        }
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

                {/* Row 2: Company Name, Tagline & Meta — completely below the banner */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                      {project.title}
                    </h1>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B87A00] dark:text-[#FFC928] bg-[#FFC928]/15 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                      {project.ventureType || 'Startup'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-medium">
                    {project.tagline || 'Leading company in ' + (project.category || 'technology')}
                  </p>
                  <div className="flex items-center gap-2.5 text-xs text-neutral-500 dark:text-neutral-400 pt-1 flex-wrap">
                    <span>{project.category || 'Technology'}</span>
                    <span>•</span>
                    <span>{formattedOrgSize}</span>
                    <span>•</span>
                    <span>{followersCount} Followers</span>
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

          {/* Right Sidebar: Similar startups */}
          {similarStartups.length > 0 && (
            <aside className="w-full lg:w-[300px] shrink-0 lg:sticky lg:top-20 self-start">
              <StartupsSidebarWidget
                title="Similar startups"
                startups={similarStartups}
                onToggleFollow={(id) => onToggleFollowProject?.(id)}
                onSelectStartup={(startup) => {
                  onSelectCompany?.(startup);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </aside>
          )}
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // MAIN ADMIN DASHBOARD VIEW
  // ----------------------------------------------------------------------
  return (
    <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] gap-5 lg:gap-6 items-start">
        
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
              onClick={() => setActiveTab('activity')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'activity'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Clock className={`w-4 h-4 shrink-0 ${activeTab === 'activity' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
                <span>Activity</span>
              </span>
              {pagePosts.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC928]/25 text-neutral-900 dark:text-[#FFC928] tabular-nums shrink-0">
                  {pagePosts.length}
                </span>
              )}
            </button>

            {/* ACTIONS Category */}
            <div className="px-3 pt-3 pb-1 text-[10px] font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">
              ACTIONS
            </div>

            <button
              type="button"
              onClick={openEditPageModal}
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
              onClick={() => setActiveTab('mail')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'mail'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Mail className={`w-4 h-4 shrink-0 ${activeTab === 'mail' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
                <span>Mail</span>
              </span>
              {unreadMailCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC928]/25 text-neutral-900 dark:text-[#FFC928] tabular-nums shrink-0">
                  {unreadMailCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'events'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <Calendar className={`w-4 h-4 shrink-0 ${activeTab === 'events' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
              <span>Events</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeTab === 'settings'
                  ? 'bg-[#FFC928]/25 text-neutral-900 dark:text-white font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
              }`}
            >
              <Settings className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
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
            MIDDLE COLUMN: Company Admin Dashboard
            ======================================================== */}
        <div className="flex-1 min-w-0 w-full space-y-6">

          {activeTab === 'activity' ? (
            /* ========================================================
               ALL POSTS / ACTIVITY VIEW
               ======================================================== */
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Header Bar */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <div className="w-1 h-5 bg-[#FFC928] rounded-full" />
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-tight flex items-center gap-2">
                        <span>All Posts</span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 tabular-nums">
                          {pagePosts.length}
                        </span>
                      </h2>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                        Every post published on {project.title}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPostComposer('photo')}
                    className="px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>New Post</span>
                  </button>
                </div>

                {/* Homepage-style quick post options */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap pt-1 border-t border-slate-100 dark:border-neutral-800/80">
                  {(
                    [
                      { mode: 'photo' as ComposerMode, label: 'Photo', icon: ImageIcon },
                      { mode: 'video' as ComposerMode, label: 'Video', icon: PlayCircle },
                      { mode: 'article' as ComposerMode, label: 'Article', icon: FileText },
                      { mode: 'event' as ComposerMode, label: 'Event', icon: Calendar },
                      { mode: 'poll' as ComposerMode, label: 'Poll', icon: BarChart2 },
                      { mode: 'code' as ComposerMode, label: 'Code', icon: Code2 },
                    ]
                  ).map(({ mode, label, icon: Icon }) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => openPostComposer(mode)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900/70 hover:bg-[#FFC928]/20 hover:text-neutral-900 dark:hover:text-[#FFC928] border border-slate-200/80 dark:border-neutral-800 transition-colors cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                {/* Quick Stats Row */}
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/70 dark:border-neutral-800 px-3 py-2.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Posts
                    </span>
                    <span className="block text-base sm:text-lg font-extrabold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                      {pagePosts.length}
                    </span>
                  </div>
                  <div className="rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/70 dark:border-neutral-800 px-3 py-2.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Likes
                    </span>
                    <span className="block text-base sm:text-lg font-extrabold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                      {pagePosts.reduce((sum, p) => sum + (p.likesCount || 0), 0)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/70 dark:border-neutral-800 px-3 py-2.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Comments
                    </span>
                    <span className="block text-base sm:text-lg font-extrabold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                      {pagePosts.reduce((sum, p) => sum + (p.commentsCount || p.comments?.length || 0), 0)}
                    </span>
                  </div>
                </div>

                {/* Search & Filter Row */}
                {pagePosts.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={activitySearch}
                        onChange={(e) => setActivitySearch(e.target.value)}
                        placeholder={`Search posts on ${project.title}...`}
                        className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                      {activitySearch && (
                        <button
                          type="button"
                          onClick={() => setActivitySearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'updates', label: 'Updates' },
                          { id: 'launches', label: 'Launches' },
                        ] as const
                      ).map((chip) => {
                        const isActive = activityFilter === chip.id;
                        return (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={() => setActivityFilter(chip.id)}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-neutral-900 text-white dark:bg-[#FFC928] dark:text-neutral-950'
                                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                            }`}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Posts Feed */}
              {filteredActivityPosts.length > 0 ? (
                <div className="space-y-4">
                  {filteredActivityPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      currentUser={companyAuthorUser}
                      onLike={(id) => onLikePost?.(id)}
                      onBookmark={(id) => onBookmarkPost?.(id)}
                      onRepost={(id) => onRepost?.(id)}
                      onAddComment={(postId, text, replyId, replyUser, img) =>
                        onAddComment?.(postId, text, replyId, replyUser, img, companyAuthorUser)
                      }
                      onShare={(p) => onSharePost?.(p)}
                      onDelete={onDeletePost}
                      onAuthorClick={onAuthorClick}
                      onHashtagClick={onHashtagClick}
                      onToast={onToast}
                    />
                  ))}
                </div>
              ) : pagePosts.length > 0 ? (
                <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-10 text-center space-y-2 shadow-xs">
                  <Search className="w-7 h-7 text-neutral-300 dark:text-neutral-700 mx-auto" />
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    No matching posts
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Try clearing your search or switching the filter.
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-10 sm:p-14 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-12 h-12 rounded-full border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800/60 flex items-center justify-center text-neutral-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                      No posts on {project.title} yet
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1 max-w-sm leading-relaxed">
                      Share your first update, announcement, or milestone with your followers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Start a Post</span>
                  </button>
                </div>
              )}
            </div>
          ) : activeTab === 'jobs' ? (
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
                      {companyJobs.reduce(
                        (acc, j) =>
                          acc + j.applicants.filter((a) => a.stage === 'interview').length,
                        0
                      )}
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

              {/* 3. Current Job Openings OR Selected Job Applicants List */}
              {(() => {
                const selectedJob = selectedJobId
                  ? companyJobs.find((j) => j.id === selectedJobId) || null
                  : null;

                if (selectedJob) {
                  return (
                    <CompanyJobApplicantsView
                      job={selectedJob}
                      companyName={project.title}
                      onBack={() => setSelectedJobId(null)}
                      onUpdateApplicantStage={(jobId, applicantId, nextStage) => {
                        setCompanyJobs((prev) => {
                          const next = prev.map((j) =>
                            j.id !== jobId
                              ? j
                              : {
                                  ...j,
                                  applicants: j.applicants.map((a) =>
                                    a.id === applicantId ? { ...a, stage: nextStage } : a
                                  ),
                                }
                          );
                          saveCompanyJobs(project.id, next);
                          return next;
                        });
                        onToast?.(`Updated candidate stage to ${nextStage.replace('-', ' ')}`);
                      }}
                      onMessageApplicant={(applicant) => {
                        setMessagingApplicant({
                          jobId: selectedJob.id,
                          jobTitle: selectedJob.title,
                          applicant,
                        });
                      }}
                      onAuthorClick={onAuthorClick}
                      onOpenInbox={() => setActiveTab('mail')}
                    />
                  );
                }

                return (
                  <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                          Current Job Openings ({filteredCompanyJobs.length})
                        </h2>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          Click any job post to view applied candidates and message them directly
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsJobModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs shadow-xs transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer shrink-0"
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
                            No Jobs Match This Filter
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
                            Try switching filters or post a new role to start receiving applications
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
                      <div className="space-y-3">
                        {filteredCompanyJobs.map((job) => (
                          <div
                            key={job.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedJobId(job.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedJobId(job.id);
                              }
                            }}
                            className="group rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-neutral-50/40 dark:bg-[#12161D] hover:border-[#FFC928] dark:hover:border-[#FFC928]/60 hover:bg-amber-50/20 dark:hover:bg-neutral-800/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC928]/50"
                          >
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                                  {job.title}
                                </h4>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    job.status === 'open'
                                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                      : job.status === 'draft'
                                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                      : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                                  }`}
                                >
                                  {job.status.toUpperCase()}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-medium">
                                  {job.type}
                                </span>
                                {job.department && (
                                  <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 text-[10px] font-medium">
                                    {job.department}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-neutral-500 flex items-center gap-2 flex-wrap">
                                <span>{job.location}</span>
                                <span>•</span>
                                <span>{job.salary}</span>
                                {job.experienceLevel && (
                                  <>
                                    <span>•</span>
                                    <span>{job.experienceLevel}</span>
                                  </>
                                )}
                                <span>•</span>
                                <span>Posted {job.postedAt}</span>
                              </p>
                              {job.description && (
                                <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 max-w-2xl">
                                  {job.description.replace(/##\s*/g, '').replace(/\*\*/g, '')}
                                </p>
                              )}
                              {job.skills && job.skills.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {job.skills.slice(0, 6).map((skill) => (
                                    <span
                                      key={skill}
                                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-slate-200/80 dark:border-neutral-700"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                  {job.skills.length > 6 && (
                                    <span className="text-[10px] text-neutral-400 self-center">
                                      +{job.skills.length - 6} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 tabular-nums">
                                {job.applicants.length} {job.applicants.length === 1 ? 'applicant' : 'applicants'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedJobId(job.id);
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
                );
              })()}

              {/* Direct Candidate Mail Modal */}
              <MessageCandidateModal
                applicant={messagingApplicant?.applicant || null}
                jobTitle={messagingApplicant?.jobTitle || ''}
                companyName={project.title}
                onClose={() => setMessagingApplicant(null)}
                onSend={(recipient, subject, body) => {
                  if (!messagingApplicant) return;
                  upsertCompanyMailThread(
                    messagingApplicant.jobId,
                    messagingApplicant.jobTitle,
                    recipient,
                    subject,
                    body
                  );
                  if (onSendCandidateMessage) {
                    onSendCandidateMessage(recipient, subject, body);
                  } else {
                    onToast?.(`Message sent to ${recipient.name}'s mail inbox`);
                  }
                  setCompanyJobs((prev) => {
                    const next = prev.map((j) =>
                      j.id !== messagingApplicant.jobId
                        ? j
                        : {
                            ...j,
                            applicants: j.applicants.map((a) =>
                              a.id === messagingApplicant.applicant.id
                                ? { ...a, messagedAt: 'Just now' }
                                : a
                            ),
                          }
                    );
                    saveCompanyJobs(project.id, next);
                    return next;
                  });
                }}
              />
            </div>
          ) : activeTab === 'mail' ? (
            <CompanyMailTab
              companyName={project.title}
              threads={mailThreads}
              jobs={companyJobs}
              activeThreadId={activeMailThreadId}
              onSelectThread={(threadId) => setActiveMailThreadId(threadId)}
              onSendReply={(threadId, text, attachmentName) => {
                const target = mailThreads.find((t) => t.id === threadId);
                if (!target) return;
                const formattedBody = attachmentName
                  ? text
                    ? `${text}\n📎 Attachment: ${attachmentName}`
                    : `📎 Attachment: ${attachmentName}`
                  : text;
                upsertCompanyMailThread(
                  target.jobId,
                  target.jobTitle,
                  target.candidate,
                  target.subject,
                  text || (attachmentName ? `Shared attachment: ${attachmentName}` : ''),
                  attachmentName
                );
                if (onSendCandidateMessage) {
                  onSendCandidateMessage(target.candidate, target.subject, formattedBody);
                } else {
                  onToast?.(`Reply sent to ${target.candidate.name}`);
                }
                setCompanyJobs((prev) => {
                  const next = prev.map((j) =>
                    j.id !== target.jobId
                      ? j
                      : {
                          ...j,
                          applicants: j.applicants.map((a) =>
                            a.user.id === target.candidate.id
                              ? { ...a, messagedAt: 'Just now' }
                              : a
                          ),
                        }
                  );
                  saveCompanyJobs(project.id, next);
                  return next;
                });
              }}
              onCreateThread={(jobId, jobTitle, candidate, subject, text) => {
                const threadId = upsertCompanyMailThread(jobId, jobTitle, candidate, subject, text);
                if (onSendCandidateMessage) {
                  onSendCandidateMessage(candidate, subject, text);
                } else {
                  onToast?.(`Mail sent to ${candidate.name}`);
                }
                setCompanyJobs((prev) => {
                  const next = prev.map((j) =>
                    j.id !== jobId
                      ? j
                      : {
                          ...j,
                          applicants: j.applicants.map((a) =>
                            a.user.id === candidate.id ? { ...a, messagedAt: 'Just now' } : a
                          ),
                        }
                  );
                  saveCompanyJobs(project.id, next);
                  return next;
                });
                return threadId;
              }}
              onMarkThreadRead={(threadId) => {
                setMailThreads((prev) => {
                  const next = prev.map((t) =>
                    t.id === threadId ? { ...t, unreadCount: 0 } : t
                  );
                  saveCompanyMailThreads(project.id, next);
                  return next;
                });
              }}
              onMarkThreadUnread={(threadId) => {
                setMailThreads((prev) => {
                  const next = prev.map((t) =>
                    t.id === threadId ? { ...t, unreadCount: Math.max(1, t.unreadCount) } : t
                  );
                  saveCompanyMailThreads(project.id, next);
                  return next;
                });
                onToast?.('Marked conversation as unread');
              }}
              onOpenJobApplicants={(jobId) => {
                setSelectedJobId(jobId);
                setActiveTab('jobs');
              }}
              onAuthorClick={onAuthorClick}
              onToast={onToast}
            />
          ) : activeTab === 'events' ? (
            <CompanyEventsTab
              project={project}
              onToast={onToast}
            />
          ) : activeTab === 'settings' ? (
            <CompanySettingsTab
              project={project}
              currentUser={currentUser}
              onUpdateProject={(updated) => {
                setProject(updated);
                onUpdateProject?.(updated);
              }}
              onToast={onToast}
              onDeletePage={onBack}
            />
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
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-[#FFC928] rounded-full" />
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  Recent Activity
                </h2>
              </div>
              {pagePosts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                >
                  See all ({pagePosts.length})
                </button>
              )}
            </div>

            {pagePosts.length > 0 ? (
              <div className="space-y-3">
                {pagePosts.slice(0, 2).map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={companyAuthorUser}
                    onLike={(id) => onLikePost?.(id)}
                    onBookmark={(id) => onBookmarkPost?.(id)}
                    onRepost={(id) => onRepost?.(id)}
                    onAddComment={(postId, text, replyId, replyUser, img) =>
                      onAddComment?.(postId, text, replyId, replyUser, img, companyAuthorUser)
                    }
                    onShare={(p) => onSharePost?.(p)}
                    onDelete={onDeletePost}
                    onAuthorClick={onAuthorClick}
                    onHashtagClick={onHashtagClick}
                    onToast={onToast}
                  />
                ))}
              </div>
            ) : (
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
            )}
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
              SECTION 4: Recent Mentions (@companyname tags from posts)
              ======================================================== */}
          <div className="space-y-3">
            {/* Section Header with Yellow Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-[#FFC928] rounded-full" />
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  Recent Mentions
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] tabular-nums">
                  {companyMentionData.length}{' '}
                  {companyMentionData.length === 1 ? 'mention' : 'mentions'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyMentionTag}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] hover:border-[#FFC928] text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 transition-colors cursor-pointer"
                title={`Copy @${primaryMentionHandle}`}
              >
                <AtSign className="w-3 h-3 text-[#D99B00] dark:text-[#FFC928]" />
                <span>@{primaryMentionHandle}</span>
                <Copy className="w-3 h-3 text-neutral-400" />
              </button>
            </div>

            {companyMentionData.length > 0 ? (
              <div className="space-y-3">
                {/* Filter Strip */}
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'post', label: 'In Posts' },
                      { id: 'comment', label: 'In Comments' },
                    ] as const
                  ).map((tab) => {
                    const isActive = mentionsFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMentionsFilter(tab.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950'
                            : 'bg-white dark:bg-[#161B22] border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {filteredCompanyMentions.length > 0 ? (
                  <div className="space-y-4">
                    {filteredCompanyMentions.map((item) => (
                      <div key={item.post.id} className="space-y-1.5">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFC928]/10 border border-[#FFC928]/25 text-[11px] font-medium text-neutral-700 dark:text-neutral-200">
                          <AtSign className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928] shrink-0" />
                          <span className="truncate">
                            {item.source === 'comment' && item.matchedComment ? (
                              <>
                                <strong>{item.matchedComment.authorName}</strong> mentioned{' '}
                                <strong className="text-[#B87A00] dark:text-[#FFC928]">
                                  {item.matchedTag}
                                </strong>{' '}
                                in a comment: &ldquo;{item.matchedComment.content}&rdquo;
                              </>
                            ) : (
                              <>
                                <strong>{item.post.author?.name || 'Someone'}</strong> tagged{' '}
                                <strong className="text-[#B87A00] dark:text-[#FFC928]">
                                  {item.matchedTag}
                                </strong>{' '}
                                in this post
                              </>
                            )}
                          </span>
                        </div>

                        <PostCard
                          post={item.post}
                          currentUser={companyAuthorUser}
                          onLike={(id) => onLikePost?.(id)}
                          onBookmark={(id) => onBookmarkPost?.(id)}
                          onRepost={(id) => onRepost?.(id)}
                          onAddComment={(postId, text, replyId, replyUser, img) =>
                            onAddComment?.(postId, text, replyId, replyUser, img, companyAuthorUser)
                          }
                          onShare={(p) => onSharePost?.(p)}
                          onDelete={onDeletePost}
                          onAuthorClick={onAuthorClick}
                          onHashtagClick={onHashtagClick}
                          onToast={onToast}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 text-center text-xs text-neutral-500">
                    No mentions found in this filter.
                  </div>
                )}
              </div>
            ) : (
              /* Empty State Card */
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-8 sm:p-12 shadow-xs flex flex-col items-center justify-center text-center space-y-5">
                <div className="w-12 h-12 rounded-full border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800/60 flex items-center justify-center text-[#D99B00] dark:text-[#FFC928]">
                  <AtSign className="w-5 h-5" />
                </div>

                <div>
                  <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                    No recent mentions yet
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1 max-w-sm leading-relaxed">
                    Anyone tagging{' '}
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                      @{primaryMentionHandle}
                    </span>{' '}
                    or{' '}
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                      @{project.title}
                    </span>{' '}
                    in a post or comment will automatically show up here.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyMentionTag}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-[#FFC928] text-neutral-800 dark:text-neutral-200 font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy @{primaryMentionHandle}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Start a Post</span>
                  </button>
                </div>
              </div>
            )}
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
          MODAL 3: Full Homepage-Style Post Composer Modal
          ======================================================== */}
      <CreatePostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        currentUser={companyAuthorUser}
        initialMode={postComposerMode}
        isCompanyPost
        contextLabel={`Posting as ${project.title}`}
        onPublish={(postData) => {
          onAddPost?.({
            ...postData,
            author: companyAuthorUser,
          });
          setIsPostModalOpen(false);
          onToast?.(`Post published from ${project.title}`);
        }}
      />

      {/* ========================================================
          MODAL 4: Redesigned Post a Job Modal
          ======================================================== */}
      {isJobModalOpen && (
        <CompanyPostJobModal
          project={project}
          onClose={() => setIsJobModalOpen(false)}
          onSubmit={handleSaveCompanyJob}
        />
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
          MODAL 7: Edit Page Modal (Redesigned)
          ======================================================== */}
      {isEditPageModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
            onClick={() => setIsEditPageModalOpen(false)}
          >
            <form
              onSubmit={handleSavePageEdits}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Top Bar */}
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <Edit3 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white leading-tight truncate">
                      Edit Organization Details
                    </h3>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      Update how your company page appears across Pitchers
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditPageModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                  aria-label="Close edit modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto">
                {/* Live Mini Cover & Logo Preview */}
                <div className="border-b border-slate-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/30">
                  <div className="h-28 sm:h-32 relative w-full bg-linear-to-r from-amber-400 via-yellow-300 to-[#FFC928] overflow-hidden">
                    {editCover ? (
                      <img
                        src={editCover}
                        alt="Cover preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-r from-amber-400 via-yellow-300 to-[#FFC928]" />
                    )}

                    <input
                      ref={editCoverInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') setEditCover(reader.result);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />

                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {editCover && (
                        <button
                          type="button"
                          onClick={() => setEditCover('')}
                          className="px-2.5 py-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white text-[11px] font-semibold backdrop-blur-md transition-colors cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => editCoverInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white text-[11px] font-semibold backdrop-blur-md transition-colors cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Change Cover</span>
                      </button>
                    </div>
                  </div>

                  {/* Overlapping Logo + Clean Text Below Banner */}
                  <div className="px-5 sm:px-6 pb-4">
                    <div className="flex items-end justify-between gap-3">
                      <div className="-mt-10 relative group shrink-0">
                        <input
                          ref={editLogoInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') setEditLogo(reader.result);
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => editLogoInputRef.current?.click()}
                          className="w-20 h-20 rounded-2xl p-1 bg-white dark:bg-[#161B22] shadow-lg ring-2 ring-white dark:ring-[#161B22] block cursor-pointer relative overflow-hidden"
                          title="Upload organization logo"
                        >
                          <div className="w-full h-full rounded-xl bg-[#185adb] dark:bg-[#1e60eb] flex items-center justify-center overflow-hidden">
                            {editLogo ? (
                              <img
                                src={editLogo}
                                alt="Logo preview"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <svg className="w-10 h-10 text-white" viewBox="0 0 32 32" fill="currentColor">
                                <rect x="7" y="8" width="14" height="4" rx="2" />
                                <rect x="11" y="14" width="14" height="4" rx="2" />
                                <rect x="7" y="20" width="14" height="4" rx="2" />
                              </svg>
                            )}
                          </div>
                          <span className="absolute inset-1 rounded-xl bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <Upload className="w-4 h-4" />
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 pt-2 flex-wrap justify-end">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mr-1">
                          Presets:
                        </span>
                        {[
                          { label: 'Gold', url: '' },
                          {
                            label: 'Studio',
                            url: '/src/assets/images/post_workspace_minimal_1790534763053.jpg',
                          },
                          {
                            label: 'Tech',
                            url: '/src/assets/images/post_collaborative_tech_1790534782537.jpg',
                          },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setEditCover(preset.url)}
                            className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-colors cursor-pointer ${
                              editCover === preset.url
                                ? 'bg-neutral-900 text-white dark:bg-[#FFC928] dark:text-neutral-950'
                                : 'bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2.5">
                      <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                        {editTitle || 'Organization Name'}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                        {editTagline || 'Short tagline describing what you build'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Structured Form Fields */}
                <div className="p-5 sm:p-6 space-y-6">
                  {/* Section 1: Identity */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-4 bg-[#FFC928] rounded-full" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Identity
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Organization Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Building2 className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            required
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            placeholder="e.g. Testing Startup Flow"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] font-medium text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Tagline
                        </label>
                        <input
                          type="text"
                          maxLength={120}
                          value={editTagline}
                          onChange={(e) => setEditTagline(e.target.value)}
                          placeholder="What does your startup do?"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                        Public Page Handle
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 overflow-hidden focus-within:ring-2 focus-within:ring-[#FFC928]/40 focus-within:border-[#FFC928] transition-all">
                        <span className="px-3 py-2.5 text-[11px] font-medium text-neutral-400 bg-neutral-100/80 dark:bg-neutral-800/70 border-r border-slate-200 dark:border-neutral-700/80 select-none shrink-0">
                          pitchers.com/company/
                        </span>
                        <input
                          type="text"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          placeholder="your-company"
                          className="flex-1 min-w-0 px-3 py-2.5 bg-transparent text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Company Details */}
                  <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-neutral-800">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-4 bg-[#FFC928] rounded-full" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Organization Profile
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Industry
                        </label>
                        <div className="relative">
                          <Layers className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            placeholder="e.g. Creative Atelier, Fintech"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Company Size
                        </label>
                        <div className="relative">
                          <Users className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <select
                            value={editOrgSize}
                            onChange={(e) => setEditOrgSize(e.target.value)}
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all cursor-pointer"
                          >
                            <option value="1 employee">1 employee (Solo)</option>
                            <option value="2-10 employees">2-10 employees</option>
                            <option value="11-50 employees">11-50 employees</option>
                            <option value="51-200 employees">51-200 employees</option>
                            <option value="201-500 employees">201-500 employees</option>
                            <option value="500+ employees">500+ employees</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Stage
                        </label>
                        <select
                          value={editStage}
                          onChange={(e) => setEditStage(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all cursor-pointer"
                        >
                          <option value="Idea Stage">Idea Stage</option>
                          <option value="Early Stage">Early Stage</option>
                          <option value="Pre-Seed">Pre-Seed</option>
                          <option value="Series Seed">Series Seed</option>
                          <option value="Public Beta">Public Beta</option>
                          <option value="Series A+">Series A+</option>
                          <option value="Established">Established</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Organization Type
                        </label>
                        <select
                          value={editOrgType}
                          onChange={(e) => setEditOrgType(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all cursor-pointer"
                        >
                          <option value="Privately Held">Privately Held</option>
                          <option value="Startup">Startup</option>
                          <option value="Public Company">Public Company</option>
                          <option value="Open Source">Open Source</option>
                          <option value="Nonprofit">Nonprofit</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Links & About */}
                  <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-neutral-800">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-4 bg-[#FFC928] rounded-full" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Contact & Overview
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Website URL
                        </label>
                        <div className="relative">
                          <Globe className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={editWebsite}
                            onChange={(e) => setEditWebsite(e.target.value)}
                            placeholder="https://yourcompany.com"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Contact Email
                        </label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            placeholder="hello@yourcompany.com"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                          About / Description
                        </label>
                        <span className="text-[10.5px] text-neutral-400 tabular-nums">
                          {editAbout.length}/500
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        maxLength={500}
                        value={editAbout}
                        onChange={(e) => setEditAbout(e.target.value)}
                        placeholder="Describe your mission, what you're building, and who you serve..."
                        className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900/70 text-xs sm:text-[13px] leading-relaxed text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] transition-all resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 flex items-center justify-between gap-3 shrink-0">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 hidden sm:inline">
                  Changes apply across your public & admin page
                </span>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setIsEditPageModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>,
          document.body
        )}

    </div>
  );
};
