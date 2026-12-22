import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  UsersRound,
  Plus,
  Search,
  Lock,
  Globe,
  ArrowLeft,
  Send,
  Heart,
  MessageSquare,
  LogOut,
  Check,
  X,
  Trash2,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { GroupItem, User } from '../../types';
import { Avatar } from '../common/Avatar';

interface GroupsViewProps {
  groups: GroupItem[];
  currentUser: User;
  availableUsers: User[];
  onCreateGroup: (newGroup: GroupItem) => void;
  onToggleJoinGroup: (groupId: string) => void;
  onAddGroupPost: (groupId: string, content: string) => void;
  onToggleLikeGroupPost: (groupId: string, postId: string) => void;
  onDeleteGroupPost: (groupId: string, postId: string) => void;
  onUserClick?: (user: User) => void;
  onToast?: (msg: string) => void;
}

const GROUP_CATEGORIES = [
  'Design & UX',
  'Founders & Startups',
  'Engineering',
  'Leadership',
  'Product',
  'Marketing & Growth',
  'Investing',
];

const ACCENT_OPTIONS = [
  { color: '#FFC928', label: 'Amber' },
  { color: '#1E293B', label: 'Slate' },
  { color: '#0F766E', label: 'Teal' },
  { color: '#7C3AED', label: 'Violet' },
  { color: '#D97706', label: 'Bronze' },
  { color: '#2563EB', label: 'Blue' },
];

const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'GR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const isLightColor = (hex: string): boolean => hex.toUpperCase() === '#FFC928';

export const GroupsView: React.FC<GroupsViewProps> = ({
  groups,
  currentUser,
  availableUsers,
  onCreateGroup,
  onToggleJoinGroup,
  onAddGroupPost,
  onToggleLikeGroupPost,
  onDeleteGroupPost,
  onUserClick,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<'joined' | 'discover'>('joined');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [postDraft, setPostDraft] = useState('');

  // Create group modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupCategory, setGroupCategory] = useState(GROUP_CATEGORIES[0]);
  const [groupPrivacy, setGroupPrivacy] = useState<'public' | 'private'>('public');
  const [groupColor, setGroupColor] = useState(ACCENT_OPTIONS[0].color);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  const joinedGroups = useMemo(() => groups.filter((g) => g.isJoined), [groups]);
  const discoverGroups = useMemo(() => groups.filter((g) => !g.isJoined), [groups]);

  const activeGroup = useMemo(
    () => (activeGroupId ? groups.find((g) => g.id === activeGroupId) || null : null),
    [groups, activeGroupId]
  );

  const visibleGroups = useMemo(() => {
    const base = activeTab === 'joined' ? joinedGroups : discoverGroups;
    if (!searchQuery.trim()) return base;
    const q = searchQuery.trim().toLowerCase();
    return base.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [activeTab, joinedGroups, discoverGroups, searchQuery]);

  const inviteCandidates = useMemo(
    () => availableUsers.filter((u) => u.id !== currentUser.id),
    [availableUsers, currentUser.id]
  );

  const resetCreateForm = () => {
    setGroupName('');
    setGroupDesc('');
    setGroupCategory(GROUP_CATEGORIES[0]);
    setGroupPrivacy('public');
    setGroupColor(ACCENT_OPTIONS[0].color);
    setSelectedMemberIds([]);
  };

  const handleToggleMember = (userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = groupName.trim();
    if (!trimmedName) return;

    const invitedMembers = inviteCandidates.filter((u) => selectedMemberIds.includes(u.id));
    const members = [currentUser, ...invitedMembers];

    const newGroup: GroupItem = {
      id: `grp_${Date.now()}`,
      name: trimmedName,
      description:
        groupDesc.trim() ||
        `A focused ${groupCategory.toLowerCase()} group for discussions, feedback, and collaboration.`,
      category: groupCategory,
      privacy: groupPrivacy,
      accentColor: groupColor,
      initials: getInitials(trimmedName),
      membersCount: members.length,
      members,
      isJoined: true,
      isAdmin: true,
      lastActivity: 'Just now',
      unreadCount: 0,
      posts: [],
    };

    onCreateGroup(newGroup);
    setShowCreateModal(false);
    resetCreateForm();
    setActiveTab('joined');
    setActiveGroupId(newGroup.id);
    onToast?.(`Created group "${newGroup.name}"`);
  };

  const handleSubmitGroupPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup || !postDraft.trim()) return;
    onAddGroupPost(activeGroup.id, postDraft.trim());
    setPostDraft('');
  };

  // =========================================================
  // GROUP DETAIL VIEW
  // =========================================================
  if (activeGroup) {
    return (
      <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
        {/* Header Card */}
        <section className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveGroupId(null)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-1.5 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All groups</span>
            </button>

            <div className="flex items-center gap-2">
              {activeGroup.isJoined ? (
                <button
                  type="button"
                  onClick={() => {
                    onToggleJoinGroup(activeGroup.id);
                    setActiveGroupId(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/60 hover:bg-red-50/70 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Leave group</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleJoinGroup(activeGroup.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Join group</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-extrabold text-base sm:text-lg shrink-0 shadow-xs ${
                isLightColor(activeGroup.accentColor) ? 'text-neutral-950' : 'text-white'
              }`}
              style={{ backgroundColor: activeGroup.accentColor }}
            >
              {activeGroup.initials}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
                  {activeGroup.name}
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                  {activeGroup.privacy === 'private' ? (
                    <Lock className="w-3 h-3" />
                  ) : (
                    <Globe className="w-3 h-3" />
                  )}
                  {activeGroup.privacy === 'private' ? 'Private' : 'Public'}
                </span>
                {activeGroup.isAdmin && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928]">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {activeGroup.description}
              </p>
              <div className="flex items-center gap-3 pt-1 flex-wrap text-xs text-neutral-500 dark:text-neutral-400">
                <div className="flex items-center -space-x-2">
                  {activeGroup.members.slice(0, 4).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUserClick?.(m)}
                      className="rounded-full ring-2 ring-white dark:ring-[#16171B] cursor-pointer"
                      title={m.name}
                    >
                      <Avatar src={m.avatar} name={m.name} size="xs" className="w-6 h-6 rounded-full object-cover" />
                    </button>
                  ))}
                </div>
                <span>
                  <strong className="text-neutral-800 dark:text-neutral-200 tabular-nums">
                    {activeGroup.membersCount}
                  </strong>{' '}
                  members
                </span>
                <span>·</span>
                <span>{activeGroup.category}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Active {activeGroup.lastActivity}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Composer inside Group */}
        {activeGroup.isJoined ? (
          <form
            onSubmit={handleSubmitGroupPost}
            className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 shadow-2xs space-y-3"
          >
            <div className="flex items-start gap-3">
              <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
              <textarea
                rows={2}
                value={postDraft}
                onChange={(e) => setPostDraft(e.target.value)}
                placeholder={`Share an update or ask ${activeGroup.name}...`}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200/90 dark:border-neutral-800 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none"
              />
            </div>
            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={!postDraft.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post to group</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-[#FFC928]/35 rounded-2xl p-4 flex items-center justify-between gap-3">
            <p className="text-xs sm:text-[13px] text-neutral-800 dark:text-neutral-200">
              Join <strong>{activeGroup.name}</strong> to post updates and participate in discussions.
            </p>
            <button
              type="button"
              onClick={() => onToggleJoinGroup(activeGroup.id)}
              className="px-3.5 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shrink-0 cursor-pointer"
            >
              Join
            </button>
          </div>
        )}

        {/* Group Posts Feed */}
        <div className="space-y-3">
          <div className="px-1 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Group discussions ({activeGroup.posts.length})
            </h2>
          </div>

          {activeGroup.posts.length > 0 ? (
            activeGroup.posts.map((post) => {
              const isMine = post.author.id === currentUser.id;
              return (
                <article
                  key={post.id}
                  className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onUserClick?.(post.author)}
                      className="flex items-center gap-2.5 text-left group cursor-pointer"
                    >
                      <Avatar src={post.author.avatar} name={post.author.name} size="sm" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white group-hover:underline">
                            {post.author.name}
                          </span>
                          <span className="text-[11px] text-neutral-400">· {post.createdAt}</span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {post.author.role}
                        </p>
                      </div>
                    </button>

                    {isMine && (
                      <button
                        type="button"
                        onClick={() => onDeleteGroupPost(activeGroup.id, post.id)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                        title="Delete post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs sm:text-[13.5px] text-neutral-800 dark:text-neutral-200 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>

                  <div className="flex items-center gap-5 pt-2 border-t border-slate-100 dark:border-neutral-800/80 text-xs text-neutral-500 dark:text-neutral-400">
                    <button
                      type="button"
                      onClick={() => onToggleLikeGroupPost(activeGroup.id, post.id)}
                      className={`inline-flex items-center gap-1.5 py-1 px-2 -ml-2 rounded-lg transition-colors cursor-pointer ${
                        post.isLiked
                          ? 'text-rose-500 font-semibold bg-rose-50/70 dark:bg-rose-950/20'
                          : 'hover:text-rose-500 hover:bg-rose-50/50 dark:hover:bg-rose-950/20'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${post.isLiked ? 'fill-rose-500' : ''}`} />
                      <span className="tabular-nums">{post.likesCount}</span>
                    </button>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{post.commentsCount}</span>
                    </span>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-10 text-center space-y-2 shadow-2xs">
              <div className="w-11 h-11 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto">
                <MessageSquare className="w-5 h-5 text-neutral-400" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                No discussions yet
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Kick things off by posting the first update to {activeGroup.name}.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================
  // GROUPS LIST VIEW (JOINED + DISCOVER + CREATE NEW GROUP)
  // =========================================================
  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
      {/* Header Card */}
      <section className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFC928]/15 border border-[#FFC928]/35 flex items-center justify-center shrink-0">
              <UsersRound className="w-5 h-5 text-[#D97706] dark:text-[#FFC928]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
                Groups
              </h1>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {joinedGroups.length} joined · Connect in focused founder & design circles
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create new group</span>
          </button>
        </div>

        {/* Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-neutral-800/80">
          <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-gray-200/70 dark:border-neutral-800 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('joined')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'joined'
                  ? 'bg-white dark:bg-[#1D2026] text-[#B87A00] dark:text-[#FFC928] shadow-xs ring-1 ring-[#FFC928]/40'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <span>Joined</span>
              <span
                className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                  activeTab === 'joined'
                    ? 'bg-[#FFC928] text-neutral-950'
                    : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {joinedGroups.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'discover'
                  ? 'bg-white dark:bg-[#1D2026] text-[#B87A00] dark:text-[#FFC928] shadow-xs ring-1 ring-[#FFC928]/40'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <span>Discover</span>
              <span
                className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                  activeTab === 'discover'
                    ? 'bg-[#FFC928] text-neutral-950'
                    : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {discoverGroups.length}
              </span>
            </button>
          </div>

          <div className="relative flex-1 sm:max-w-[230px]">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search groups..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>
        </div>
      </section>

      {/* Group Cards List */}
      {visibleGroups.length > 0 ? (
        <div className="space-y-3">
          {visibleGroups.map((group) => (
            <div
              key={group.id}
              onClick={() => setActiveGroupId(group.id)}
              className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs hover:border-[#FFC928]/60 dark:hover:border-[#FFC928]/50 transition-all cursor-pointer group"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 shadow-xs transition-transform group-hover:scale-105 ${
                    isLightColor(group.accentColor) ? 'text-neutral-950' : 'text-white'
                  }`}
                  style={{ backgroundColor: group.accentColor }}
                >
                  {group.initials}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-[15px] font-bold text-neutral-900 dark:text-white truncate group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                          {group.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 shrink-0">
                          {group.privacy === 'private' ? (
                            <Lock className="w-2.5 h-2.5" />
                          ) : (
                            <Globe className="w-2.5 h-2.5" />
                          )}
                          {group.privacy === 'private' ? 'Private' : 'Public'}
                        </span>
                        {group.isAdmin && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] shrink-0">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-neutral-400 mt-0.5">
                        {group.category} · <span className="tabular-nums">{group.membersCount}</span> members · Active {group.lastActivity}
                      </p>
                    </div>

                    {group.isJoined ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {group.unreadCount && group.unreadCount > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC928] text-neutral-950 tabular-nums">
                            {group.unreadCount} new
                          </span>
                        ) : null}
                        <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-[#FFC928] transition-colors" />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleJoinGroup(group.id);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
                      >
                        Join
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-2">
                    {group.description}
                  </p>

                  <div className="flex items-center justify-between pt-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center -space-x-2">
                        {group.members.slice(0, 4).map((m) => (
                          <div
                            key={m.id}
                            className="rounded-full ring-2 ring-white dark:ring-[#16171B]"
                          >
                            <Avatar src={m.avatar} name={m.name} size="xs" className="w-5 h-5 rounded-full object-cover" />
                          </div>
                        ))}
                      </div>
                      <span className="text-[11px] text-neutral-400">
                        {group.posts.length} {group.posts.length === 1 ? 'post' : 'posts'}
                      </span>
                    </div>

                    {group.isJoined && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleJoinGroup(group.id);
                        }}
                        className="text-[11px] font-medium text-neutral-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        Leave
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-10 text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto">
            <UsersRound className="w-6 h-6 text-neutral-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              {activeTab === 'joined' ? 'No joined groups yet' : 'No more groups to discover'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
              {searchQuery
                ? 'Try a different search keyword to find your group.'
                : activeTab === 'joined'
                ? 'Join a group from Discover or create your own community.'
                : 'You have already joined all available groups.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            {activeTab === 'joined' && (
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
              >
                Browse Discover
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs cursor-pointer"
            >
              Create new group
            </button>
          </div>
        </div>
      )}

      {/* Create New Group Modal */}
      {showCreateModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setShowCreateModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-[#16171B] border border-gray-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs shadow-xs ${
                      isLightColor(groupColor) ? 'text-neutral-950' : 'text-white'
                    }`}
                    style={{ backgroundColor: groupColor }}
                  >
                    {getInitials(groupName || 'New Group')}
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                      Create new group
                    </h2>
                    <p className="text-[11px] text-neutral-400">
                      Bring founders, designers, or peers together
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Group name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="e.g. AI Product Builders"
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs sm:text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Category
                    </label>
                    <select
                      value={groupCategory}
                      onChange={(e) => setGroupCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    >
                      {GROUP_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Privacy
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGroupPrivacy('public')}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          groupPrivacy === 'public'
                            ? 'border-[#FFC928] bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928]'
                            : 'border-gray-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Public</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGroupPrivacy('private')}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          groupPrivacy === 'private'
                            ? 'border-[#FFC928] bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928]'
                            : 'border-gray-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Private</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={groupDesc}
                    onChange={(e) => setGroupDesc(e.target.value)}
                    placeholder="What will members discuss and share in this group?"
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Group badge color
                  </label>
                  <div className="flex items-center gap-2">
                    {ACCENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.color}
                        type="button"
                        onClick={() => setGroupColor(opt.color)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                          groupColor === opt.color
                            ? 'ring-2 ring-offset-2 ring-[#FFC928] dark:ring-offset-[#16171B] scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: opt.color }}
                        title={opt.label}
                      >
                        {groupColor === opt.color && (
                          <Check
                            className={`w-3.5 h-3.5 stroke-[3] ${
                              isLightColor(opt.color) ? 'text-neutral-950' : 'text-white'
                            }`}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Invite members ({selectedMemberIds.length} selected)
                  </label>
                  <div className="max-h-36 overflow-y-auto divide-y divide-gray-100 dark:divide-neutral-800/70 rounded-xl border border-gray-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40">
                    {inviteCandidates.map((user) => {
                      const selected = selectedMemberIds.includes(user.id);
                      return (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => handleToggleMember(user.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#FFC928]/15 dark:bg-[#FFC928]/10'
                              : 'hover:bg-neutral-100/70 dark:hover:bg-neutral-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar src={user.avatar} name={user.name} size="xs" />
                            <div className="min-w-0">
                              <p className="font-semibold text-neutral-900 dark:text-white truncate">
                                {user.name}
                              </p>
                              <p className="text-[10px] text-neutral-400 truncate">
                                {user.role}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950'
                                : 'border-neutral-300 dark:border-neutral-600'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!groupName.trim()}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
                  >
                    Create group
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
