import React, { useState } from 'react';
import { 
  Camera, 
  Edit, 
  MoreHorizontal, 
  Share2, 
  Download, 
  Plus, 
  Check, 
  Mail, 
  Phone, 
  Globe, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Eye, 
  MessageSquare, 
  UserPlus, 
  CheckCircle2, 
  ExternalLink,
  Trash2,
  Rocket,
  Star
} from 'lucide-react';
import { User, Post, Article, ExperienceItem, EducationItem, SkillItem, Project, RepostSnapshot } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { PostCard } from '../feed/PostCard';
import { EditProfileModal } from '../profile/EditProfileModal';
import { ExperienceModal } from '../profile/ExperienceModal';
import { SkillModal } from '../profile/SkillModal';
import { EducationModal } from '../profile/EducationModal';
import { ExportModal } from '../profile/ExportModal';
import { CoverModal } from '../profile/CoverModal';
import { ProfileCoverArtwork } from '../profile/ProfileCoverArtwork';
import { ShareProfileModal } from '../profile/ShareProfileModal';
import { ChangePhotoModal } from '../profile/ChangePhotoModal';

interface ProfileViewProps {
  user: User;
  posts: Post[];
  articles: Article[];
  currentUser: User;
  projects?: Project[];
  onOpenCreateStartup?: () => void;
  onUpdateProfile: (updated: Partial<User>) => void;
  onLikePost: (postId: string) => void;
  onBookmarkPost: (postId: string) => void;
  onRepostPost: (postId: string) => void;
  onAddComment: (postId: string, text: string, replyToCommentId?: string, replyToUser?: string, imageUrl?: string) => void;
  onSharePost: (post: Post) => void;
  onDeletePost?: (postId: string) => void;
  onUserClick?: (user: User) => void;
  onHashtagClick?: (tag: string) => void;
  onOpenJob?: (source: Post | RepostSnapshot) => void;
  onOpenEvent?: (source: Post | RepostSnapshot) => void;
  onSelectArticle?: (article: Article) => void;
  onNavigateToMessages?: (targetUser: User) => void;
  onToast?: (msg: string) => void;
  onOpenCompanyAdmin?: (project: Project) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  posts,
  articles,
  currentUser,
  projects = [],
  onOpenCreateStartup,
  onOpenCompanyAdmin,
  onUpdateProfile,
  onLikePost,
  onBookmarkPost,
  onRepostPost,
  onAddComment,
  onSharePost,
  onDeletePost,
  onUserClick,
  onHashtagClick,
  onOpenJob,
  onOpenEvent,
  onSelectArticle,
  onNavigateToMessages,
  onToast,
}) => {
  // Navigation tabs: Overview | Startups | Activity | Articles | Connections
  const [activeTab, setActiveTab] = useState<'overview' | 'startups' | 'activity' | 'articles' | 'connections'>('overview');
  
  // Public vs Owner "View As" toggle
  const [isPublicView, setIsPublicView] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  // Modals state
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isExperienceModalOpen, setIsExperienceModalOpen] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceItem | null>(null);
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [isEducationModalOpen, setIsEducationModalOpen] = useState(false);
  const [selectedEducation, setSelectedEducation] = useState<EducationItem | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  const isOwner = user.id === currentUser.id && !isPublicView;

  // Filter posts authored by this user
  const userPosts = posts.filter(
    (p) => p.author?.id === user.id || (Boolean(user.handle) && p.author?.handle === user.handle)
  );

  const userArticles = articles.filter(
    (a) => a.author?.id === user.id || (Boolean(user.handle) && a.author?.handle === user.handle)
  );

  const userStartups = projects.filter(
    (p) => p.creator?.id === user.id || (Boolean(user.handle) && p.creator?.handle === user.handle)
  );

  const [connectedViewedIds, setConnectedViewedIds] = useState<Record<string, boolean>>({});

  // Profiles shown in the "People also viewed" right sidebar
  const peopleAlsoViewed = Object.values(MOCK_USERS)
    .filter((u) => u.id !== user.id && u.id !== currentUser.id)
    .slice(0, 5);

  const handleToggleConnectViewed = (person: User) => {
    const next = !connectedViewedIds[person.id];
    setConnectedViewedIds((prev) => ({ ...prev, [person.id]: next }));
    onToast?.(next ? `Connection request sent to ${person.name}` : `Removed request for ${person.name}`);
  };

  // Handlers for Experiences
  const handleSaveExperience = (exp: ExperienceItem) => {
    const currentList = user.experiences || [];
    const index = currentList.findIndex((item) => item.id === exp.id);
    let updated: ExperienceItem[];
    if (index >= 0) {
      updated = [...currentList];
      updated[index] = exp;
    } else {
      updated = [exp, ...currentList];
    }
    onUpdateProfile({ experiences: updated });
  };

  const handleDeleteExperience = (id: string) => {
    const updated = (user.experiences || []).filter((item) => item.id !== id);
    onUpdateProfile({ experiences: updated });
  };

  // Handlers for Skills
  const handleAddSkill = (skillName: string) => {
    const currentList = user.skills || [];
    const newSkill: SkillItem = {
      id: `sk_${Date.now()}`,
      name: skillName,
      endorsements: 1,
    };
    onUpdateProfile({ skills: [...currentList, newSkill] });
  };

  const handleDeleteSkill = (id: string) => {
    const updated = (user.skills || []).filter((item) => item.id !== id);
    onUpdateProfile({ skills: updated });
  };

  // Handlers for Education
  const handleSaveEducation = (edu: EducationItem) => {
    const currentList = user.education || [];
    const index = currentList.findIndex((item) => item.id === edu.id);
    let updated: EducationItem[];
    if (index >= 0) {
      updated = [...currentList];
      updated[index] = edu;
    } else {
      updated = [edu, ...currentList];
    }
    onUpdateProfile({ education: updated });
  };

  const handleDeleteEducation = (id: string) => {
    const updated = (user.education || []).filter((item) => item.id !== id);
    onUpdateProfile({ education: updated });
  };

  // Share Profile Modal trigger
  const handleShareProfile = () => {
    setIsShareModalOpen(true);
  };

  return (
    <div className="space-y-5 max-w-full">
      
      {/* "View As" Banner Indicator if Public Mode is active */}
      {isPublicView && (
        <div className="bg-[#FFC928]/20 border border-[#FFC928]/50 rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs text-neutral-900 dark:text-white">
          <span className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
            <span>Viewing as: <strong>Public Visitor</strong></span>
          </span>
          <button
            onClick={() => setIsPublicView(false)}
            className="px-3 py-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold rounded-lg hover:opacity-90 transition-opacity"
          >
            Exit Public View
          </button>
        </div>
      )}

      {/* ==========================================================
          1. MAIN HERO PROFILE CARD (Screenshot matched)
          ========================================================== */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs">
        
        {/* Yellow Cover Header with Minimal Artwork & Click-to-Change */}
        <div
          onClick={isOwner ? () => setIsCoverModalOpen(true) : undefined}
          className={`relative h-44 sm:h-56 w-full overflow-hidden transition-all select-none ${
            isOwner ? 'cursor-pointer group' : ''
          }`}
          style={{ backgroundColor: user.coverColor || '#FFC928' }}
        >
          {/* Custom Uploaded Image or Signature Minimal Artwork */}
          {user.coverImage ? (
            <img
              src={user.coverImage}
              alt="Profile cover banner"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <ProfileCoverArtwork
              artworkId={user.coverArtwork || 'signature'}
              color={user.coverColor || '#FFC928'}
            />
          )}

          {/* Owner Hover Hint & Camera Action Button */}
          {isOwner && (
            <>
              {/* Subtle hover overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 backdrop-blur-[0.5px]">
                <div className="px-4 py-2 rounded-full bg-black/75 text-white text-xs font-bold backdrop-blur-md shadow-xl flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                  <Camera className="w-3.5 h-3.5 text-[#FFC928]" />
                  <span>Click to change cover artwork</span>
                </div>
              </div>

              {/* Camera Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCoverModalOpen(true);
                }}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-xs transition-transform active:scale-95 shadow-md z-10 cursor-pointer"
                title="Change cover artwork"
                aria-label="Change cover banner artwork"
              >
                <Camera className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Profile Card Body */}
        <div className="px-6 pb-6 pt-0 relative">
          
          {/* Overlapping Avatar Row with Right Actions Safely Below Banner */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
            
            {/* Avatar & Target / Edit Badge */}
            <div className="relative inline-block self-start sm:self-auto -mt-16 sm:-mt-20 shrink-0">
              <div 
                onClick={isOwner ? () => setIsPhotoModalOpen(true) : undefined}
                className={`p-1 rounded-full bg-white dark:bg-[#12161D] shadow-md ring-4 ring-white dark:ring-[#12161D] transition-transform ${
                  isOwner ? 'cursor-pointer hover:scale-[1.02] group' : ''
                }`}
                title={isOwner ? "Click to change profile photo" : undefined}
              >
                <Avatar
                  src={user.avatar}
                  name={user.name}
                  size="xl"
                  className="w-28 h-28 sm:w-32 sm:h-32 text-2xl"
                />
              </div>

              {isOwner && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPhotoModalOpen(true);
                  }}
                  className="absolute bottom-2 right-2 p-2 rounded-full bg-[#12161D] hover:bg-neutral-800 text-white ring-2 ring-white dark:ring-[#12161D] shadow-sm transition-transform active:scale-90 cursor-pointer"
                  title="Change profile photo"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right Action Buttons (positioned cleanly below banner) */}
            <div className="flex flex-col items-start sm:items-end gap-2.5 sm:pt-4">
              
              {/* Top Row: Edit Profile or Connect + More */}
              <div className="flex items-center gap-2">
                {isOwner ? (
                  <>
                    <button
                      onClick={() => setIsEditProfileOpen(true)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors shadow-2xs"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>

                    <div className="relative">
                      <button
                        onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                        className="p-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors shadow-2xs"
                        aria-label="More profile options"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {isMoreMenuOpen && (
                        <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-xl shadow-lg p-1.5 z-20 text-xs">
                          <button
                            onClick={() => {
                              setIsPublicView(true);
                              setIsMoreMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Public Profile</span>
                          </button>
                          <button
                            onClick={() => {
                              handleShareProfile();
                              setIsMoreMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Copy Profile Link</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        if (onToast) {
                          onToast(`Connection request sent to ${user.name}`);
                        }
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-semibold shadow-xs"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Connect</span>
                    </button>
                    {onNavigateToMessages && (
                      <button
                        onClick={() => onNavigateToMessages(user)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Bottom Row: Share + Export Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleShareProfile}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors shadow-2xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>

                <button
                  onClick={() => setIsExportModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
              </div>

            </div>

          </div>

          {/* User Name & Location (exact like screenshot) */}
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white leading-tight">
              {user.name}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 capitalize">
              {user.location || 'california'}
            </p>
          </div>

          {/* Metric Stats Row (Connections, Followers, Following, Posts) */}
          <div className="flex items-center gap-5 sm:gap-7 text-xs pt-4 mt-2 border-t border-slate-100 dark:border-neutral-800/80">
            <div>
              <strong className="font-bold text-neutral-900 dark:text-white tabular-nums text-sm">
                {user.connectionsCount ?? 3}
              </strong>{' '}
              <span className="text-neutral-500">Connections</span>
            </div>

            <div>
              <strong className="font-bold text-neutral-900 dark:text-white tabular-nums text-sm">
                {user.followersCount ?? 0}
              </strong>{' '}
              <span className="text-neutral-500">Followers</span>
            </div>

            <div>
              <strong className="font-bold text-neutral-900 dark:text-white tabular-nums text-sm">
                {user.followingCount ?? 1}
              </strong>{' '}
              <span className="text-neutral-500">Following</span>
            </div>

            <div>
              <strong className="font-bold text-neutral-900 dark:text-white tabular-nums text-sm">
                {userPosts.length}
              </strong>{' '}
              <span className="text-neutral-500">Posts</span>
            </div>
          </div>

        </div>
      </div>

      {/* ==========================================================
          2. PROFILE TABS (Overview, Startups, Activity, Articles, Connections)
          ========================================================== */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-1.5 shadow-2xs">
        <nav className="flex items-center gap-1 overflow-x-auto select-none">
          {(
            [
              { id: 'overview', label: 'Overview', count: (user.experiences?.length || 0) + (user.skills?.length || 0) },
              { id: 'startups', label: 'Startups & Ventures', count: userStartups.length },
              { id: 'activity', label: 'Activity', count: userPosts.length },
              { id: 'articles', label: 'Articles', count: userArticles.length },
              { id: 'connections', label: 'Connections', count: user.connectionsCount ?? 3 },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#FFC928] text-neutral-950 font-bold shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100/70 dark:hover:bg-neutral-800/60'
                }`}
              >
                <span>{tab.label}</span>
                <Badge
                  count={tab.count}
                  variant={isActive ? 'dark' : 'neutral'}
                  size="xs"
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* ==========================================================
          3. TAB CONTENT
          ========================================================== */}

      {/* TAB 1: OVERVIEW (Main column + People also viewed sidebar) */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* MAIN COLUMN: About, Experience, Skills, Education, Contact (8 of 12 cols) */}
          <div className="lg:col-span-8 space-y-5">
            
            {/* ABOUT CARD */}
            <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800/80">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  About
                </h3>
                {isOwner && (
                  <button
                    onClick={() => setIsEditProfileOpen(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              <div className="text-xs sm:text-[13px] text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                {user.about || user.bio || (
                  <span className="text-neutral-400 italic">
                    Add a professional summary highlighting your career milestones, core strengths, and startup experience.
                  </span>
                )}
              </div>
            </div>

            {/* EXPERIENCE CARD */}
            <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800/80">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Experience
                </h3>
                {isOwner && (
                  <button
                    onClick={() => {
                      setSelectedExperience(user.experiences?.[0] || null);
                      setIsExperienceModalOpen(true);
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {/* Experience Items List */}
              <div className="space-y-4">
                {(user.experiences || []).map((exp) => (
                  <div key={exp.id} className="flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-neutral-900 dark:text-white text-sm">
                          {exp.title}
                        </h4>
                        {exp.current && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-neutral-700 dark:text-neutral-300">
                        {exp.company} {exp.location && `· ${exp.location}`}
                      </p>
                      <p className="text-[11px] text-neutral-400 tabular-nums">
                        {exp.startDate} – {exp.endDate || 'Present'}
                      </p>
                      {exp.description && (
                        <p className="text-neutral-600 dark:text-neutral-400 pt-1 leading-relaxed">
                          {exp.description}
                        </p>
                      )}
                    </div>

                    {isOwner && (
                      <button
                        onClick={() => {
                          setSelectedExperience(exp);
                          setIsExperienceModalOpen(true);
                        }}
                        className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Add Experience Dashed Button */}
              {isOwner && (
                <button
                  onClick={() => {
                    setSelectedExperience(null);
                    setIsExperienceModalOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 hover:border-neutral-400 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 text-neutral-500" />
                  <span>Add Experience</span>
                </button>
              )}
            </div>

            {/* SKILLS CARD */}
            <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800/80">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Skills
                </h3>
                {isOwner && (
                  <button
                    onClick={() => setIsSkillModalOpen(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {/* Skills Pill Badges */}
              <div className="flex flex-wrap gap-2">
                {(user.skills || []).map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800/70 border border-slate-200/60 dark:border-neutral-700/60 text-xs font-medium text-neutral-800 dark:text-neutral-200"
                  >
                    <span>{skill.name}</span>
                    <span className="text-[10px] text-neutral-400 tabular-nums">
                      · {skill.endorsements}
                    </span>
                  </div>
                ))}
              </div>

              {/* Add Skill Dashed Button */}
              {isOwner && (
                <button
                  onClick={() => setIsSkillModalOpen(true)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 hover:border-neutral-400 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 text-neutral-500" />
                  <span>Add Skill</span>
                </button>
              )}
            </div>

            {/* EDUCATION CARD */}
            <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800/80">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Education
                </h3>
                {isOwner && (
                  <button
                    onClick={() => {
                      setSelectedEducation(user.education?.[0] || null);
                      setIsEducationModalOpen(true);
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {/* Education List */}
              <div className="space-y-3">
                {(user.education || []).map((edu) => (
                  <div key={edu.id} className="text-xs space-y-1">
                    <h4 className="font-bold text-neutral-900 dark:text-white">
                      {edu.degree}
                    </h4>
                    <p className="text-neutral-700 dark:text-neutral-300">
                      {edu.school}
                    </p>
                    <p className="text-[11px] text-neutral-400 tabular-nums">
                      {edu.startDate} – {edu.endDate || 'Present'}
                    </p>
                  </div>
                ))}
              </div>

              {/* Add Education Dashed Button */}
              {isOwner && (
                <button
                  onClick={() => {
                    setSelectedEducation(null);
                    setIsEducationModalOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 hover:border-neutral-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-neutral-500" />
                  <span>Add Education</span>
                </button>
              )}
            </div>

            {/* CONTACT CARD */}
            <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800/80">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Contact
                </h3>
                {isOwner && (
                  <button
                    onClick={() => setIsEditProfileOpen(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit in Settings</span>
                  </button>
                )}
              </div>

              {/* Contact methods with soft yellow icon squares */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Email */}
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-slate-100 dark:border-neutral-800/60 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/70 transition-colors min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      EMAIL
                    </span>
                    <a
                      href={`mailto:${user.email || 'nauman.za01@gmail.com'}`}
                      className="text-xs font-semibold text-neutral-900 dark:text-white truncate block hover:underline"
                    >
                      {user.email || 'nauman.za01@gmail.com'}
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-slate-100 dark:border-neutral-800/60 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/70 transition-colors min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      PHONE
                    </span>
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate block">
                      {user.phone && user.phone !== '—' ? user.phone : '—'}
                    </span>
                  </div>
                </div>

                {/* Website */}
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-slate-100 dark:border-neutral-800/60 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/70 transition-colors min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      WEBSITE
                    </span>
                    {user.website && user.website !== '—' ? (
                      <a
                        href={user.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-[#D99B00] dark:text-[#FFC928] truncate block hover:underline"
                      >
                        {user.website.replace('https://', '')}
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate block">
                        —
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Privacy Footnote */}
              <p className="text-[10.5px] text-neutral-400 dark:text-neutral-500 pt-2 border-t border-slate-100 dark:border-neutral-800/80 leading-relaxed">
                Who sees email, phone, and website is controlled in <strong>Settings → Safety & Privacy</strong>. Use <strong>Account Settings</strong> to change the values.
              </p>
            </div>

          </div>

          {/* RIGHT COLUMN: People also viewed (4 of 12 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-neutral-800/80">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
                  <span>People also viewed</span>
                </h3>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-neutral-800/70">
                {peopleAlsoViewed.map((person) => {
                  const isConnected = Boolean(connectedViewedIds[person.id]);
                  return (
                    <div
                      key={person.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onUserClick?.(person)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left group cursor-pointer"
                      >
                        <Avatar
                          src={person.avatar}
                          name={person.name}
                          size="sm"
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-neutral-900 dark:text-white truncate group-hover:underline">
                              {person.name}
                            </span>
                            {person.isVerified && (
                              <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shrink-0">
                                <Check className="w-2 h-2 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                            {person.role || person.company || `@${person.handle}`}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleConnectViewed(person)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer ${
                          isConnected
                            ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                            : 'border border-slate-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#FFC928] hover:bg-[#FFC928]/10'
                        }`}
                      >
                        {isConnected ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Sent</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3 h-3" />
                            <span>Connect</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

        </div>
      )}

      {/* TAB: STARTUPS & VENTURES */}
      {activeTab === 'startups' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between text-xs">
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <span>Startups & Ventures</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] font-bold">
                  {userStartups.length}
                </span>
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Ventures founded, backed, or engineered by {user.name}
              </p>
            </div>
            {isOwner && onOpenCreateStartup && (
              <button
                onClick={onOpenCreateStartup}
                className="px-3.5 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#e0b023] text-neutral-950 font-bold transition-all shadow-xs flex items-center gap-1.5 text-xs active:scale-95 cursor-pointer"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>Create a Startup</span>
              </button>
            )}
          </div>

          {userStartups.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center mx-auto">
                <Rocket className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  No Startups Listed Yet
                </p>
                <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                  Showcase early-stage projects, SaaS ventures, open-source tools, or investment syndicates.
                </p>
              </div>
              {isOwner && onOpenCreateStartup && (
                <button
                  onClick={onOpenCreateStartup}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#e0b023] text-neutral-950 font-bold text-xs transition-all shadow-xs cursor-pointer"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Launch Your First Startup</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {userStartups.map((startup) => (
                <div
                  key={startup.id}
                  className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-3 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928]">
                        {startup.category}
                      </span>
                      <span className="text-xs font-semibold text-neutral-500 flex items-center gap-1 shrink-0">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{startup.starsCount}</span>
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                      {startup.title}
                    </h4>

                    <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed font-medium">
                      {startup.tagline}
                    </p>

                    {startup.description && startup.description !== startup.tagline && (
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2">
                        {startup.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1 pt-1">
                      {startup.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-medium"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-neutral-800/80 text-xs">
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10">
                      {startup.stage}
                    </span>

                    <div className="flex items-center gap-2">
                      {isOwner && onOpenCompanyAdmin && (
                        <button
                          type="button"
                          onClick={() => onOpenCompanyAdmin(startup)}
                          className="px-2.5 py-1 rounded-lg bg-[#FFC928]/15 hover:bg-[#FFC928]/30 text-[#B87A00] dark:text-[#FFC928] font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Manage Page</span>
                        </button>
                      )}
                      {startup.link && (
                        <a
                          href={startup.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline flex items-center gap-1"
                        >
                          <span>Visit Site</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVITY (21 Posts) */}
      {activeTab === 'activity' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 shadow-xs flex items-center justify-between text-xs">
            <span className="font-bold text-neutral-900 dark:text-white">
              All Activity & Pitches ({userPosts.length > 0 ? userPosts.length : 21})
            </span>
            <span className="text-neutral-400">
              Showing newest posts
            </span>
          </div>

          {userPosts.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-2">
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                21 Posts on Pitchers
              </p>
              <p className="text-xs text-neutral-400">
                Ch Nouman has published 21 design systems, founder pitches, and architectural memos.
              </p>
            </div>
          ) : (
            userPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={currentUser}
                onLike={onLikePost}
                onBookmark={onBookmarkPost}
                onRepost={onRepostPost}
                onAddComment={onAddComment}
                onShare={onSharePost}
                onDelete={onDeletePost}
                onAuthorClick={onUserClick}
                onHashtagClick={onHashtagClick}
                onOpenJob={onOpenJob}
                onOpenEvent={onOpenEvent}
                onToast={onToast}
              />
            ))
          )}
        </div>
      )}

      {/* TAB 3: ARTICLES */}
      {activeTab === 'articles' && (
        <div className="space-y-4">
          {userArticles.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-2">
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                No long-form articles published yet
              </p>
              <p className="text-xs text-neutral-400">
                Published editorial perspectives and essays will appear here.
              </p>
            </div>
          ) : (
            userArticles.map((article) => (
              <div
                key={article.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectArticle?.(article)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectArticle?.(article);
                  }
                }}
                className="group bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 hover:border-[#FFC928]/70 dark:hover:border-[#FFC928]/50 hover:shadow-sm rounded-2xl p-5 shadow-xs space-y-2 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
              >
                <span className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928]">
                  {article.category} · {article.readTime}
                </span>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                  {article.title}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {article.excerpt}
                </p>
                <span className="inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928]">
                  <span>Read article</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: CONNECTIONS */}
      {activeTab === 'connections' && (
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Connections ({user.connectionsCount ?? 3})
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                id: 'user_sophie',
                name: 'Sophie Clarke',
                handle: 'sophieclarke',
                role: 'Executive Editor at Business Daily UK',
                avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
                mutual: 34,
                followersCount: 1240,
                followingCount: 310,
                postsCount: 42,
              },
              {
                id: 'user_umar',
                name: 'Muhammad Umar',
                handle: 'mumar_dev',
                role: 'Staff Systems Engineer at Voxel Dynamics',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
                mutual: 12,
                followersCount: 840,
                followingCount: 195,
                postsCount: 18,
              },
              {
                id: 'user_noah',
                name: 'Noah Tremblay',
                handle: 'noahtremblay',
                role: 'Founder & Angel Investor at Maple Ventures',
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
                mutual: 27,
                followersCount: 2350,
                followingCount: 410,
                postsCount: 64,
              }
            ].map((conn) => {
              const connUser: User = {
                id: conn.id,
                name: conn.name,
                handle: conn.handle,
                role: conn.role,
                company: conn.role.split(' at ')[1] || 'Pitchers Network',
                avatar: conn.avatar,
                bio: conn.role,
                followersCount: conn.followersCount,
                followingCount: conn.followingCount,
                postsCount: conn.postsCount,
                connectionsCount: conn.mutual * 10,
                mutualConnections: conn.mutual,
              };
              return (
                <div
                  key={conn.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between gap-3 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => onUserClick?.(connUser)}
                    className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer flex-1"
                  >
                    <Avatar src={conn.avatar} name={conn.name} size="md" />
                    <div className="min-w-0">
                      <h4 className="font-bold text-neutral-900 dark:text-white truncate group-hover:underline">
                        {conn.name}
                      </h4>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {conn.role}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateToMessages) {
                        onNavigateToMessages(connUser);
                      } else {
                        onToast?.(`Opening messages with ${conn.name}`);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 cursor-pointer shrink-0"
                  >
                    Message
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==========================================================
          MODALS
          ========================================================== */}
      
      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        user={user}
        onSave={onUpdateProfile}
        onOpenChangePhoto={() => setIsPhotoModalOpen(true)}
      />

      {/* Experience Add/Edit Modal */}
      <ExperienceModal
        isOpen={isExperienceModalOpen}
        onClose={() => {
          setIsExperienceModalOpen(false);
          setSelectedExperience(null);
        }}
        initialExperience={selectedExperience}
        onSave={handleSaveExperience}
        onDelete={handleDeleteExperience}
      />

      {/* Skills Modal */}
      <SkillModal
        isOpen={isSkillModalOpen}
        onClose={() => setIsSkillModalOpen(false)}
        skills={user.skills || []}
        onAddSkill={handleAddSkill}
        onDeleteSkill={handleDeleteSkill}
      />

      {/* Education Modal */}
      <EducationModal
        isOpen={isEducationModalOpen}
        onClose={() => {
          setIsEducationModalOpen(false);
          setSelectedEducation(null);
        }}
        initialEducation={selectedEducation}
        onSave={handleSaveEducation}
        onDelete={handleDeleteEducation}
      />

      {/* Export Resume / Profile Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        user={user}
      />

      {/* Cover Artwork & Theme Customization Modal */}
      <CoverModal
        isOpen={isCoverModalOpen}
        onClose={() => setIsCoverModalOpen(false)}
        currentColor={user.coverColor || '#FFC928'}
        currentArtwork={user.coverArtwork || 'signature'}
        currentImage={user.coverImage}
        onSelectArtwork={(artworkId, color, customImage) => {
          onUpdateProfile({
            coverArtwork: artworkId,
            coverColor: color,
            coverImage: customImage || undefined,
          });
          onToast?.('Updated profile cover banner');
        }}
      />

      {/* Interactive Share Profile Modal Popup */}
      <ShareProfileModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        user={user}
        onToast={onToast}
      />

      {/* Change Profile Photo & Minimal Emoji Modal */}
      <ChangePhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        currentAvatar={user.avatar}
        userName={user.name}
        onSave={(newAvatarUrl) => {
          onUpdateProfile({ avatar: newAvatarUrl });
        }}
        onToast={onToast}
      />

    </div>
  );
};
