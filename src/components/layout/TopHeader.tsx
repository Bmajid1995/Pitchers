import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  Mail,
  Check, 
  ExternalLink, 
  User as UserIcon, 
  LogOut, 
  Moon, 
  Sun,
  X,
  Box,
  Briefcase,
  PenLine,
  PenTool,
  ArrowRight,
  Star,
  ChevronDown,
  Settings,
  Rocket,
  Building2
} from 'lucide-react';
import { 
  FeedTab, 
  User, 
  NotificationItem, 
  Conversation,
  ViewType, 
  SearchFilterType, 
  Project, 
  Job, 
  Article, 
  Post 
} from '../../types';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { InteractiveSearchBar } from '../search/InteractiveSearchBar';

interface TopHeaderProps {
  currentView: ViewType;
  feedTab: FeedTab;
  onSelectFeedTab: (tab: FeedTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (filter?: SearchFilterType) => void;
  activeSearchFilter?: SearchFilterType;
  onActiveSearchFilterChange?: (filter: SearchFilterType) => void;
  currentUser: User;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  conversations?: Conversation[];
  onMarkConversationRead?: (conversationId: string) => void;
  onMarkAllMessagesRead?: () => void;
  onSelectConversation?: (conversationId: string) => void;
  onSelectView: (view: ViewType) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenEditProfile?: () => void;
  onToggleViewAs?: () => void;
  isPublicView?: boolean;
  onToast?: (msg: string) => void;
  networkRequestsCount?: number;
  users?: User[];
  projects?: Project[];
  jobs?: Job[];
  articles?: Article[];
  posts?: Post[];
  onSelectUser?: (user: User) => void;
  onSelectProject?: (project: Project) => void;
  onSelectJob?: (job: Job) => void;
  onSelectArticle?: (article: Article) => void;
  onOpenSettings?: () => void;
  onOpenCreateStartup?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentView,
  feedTab,
  onSelectFeedTab,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  activeSearchFilter = 'people',
  onActiveSearchFilterChange,
  currentUser,
  notifications,
  onMarkNotificationsRead,
  conversations = [],
  onMarkConversationRead,
  onMarkAllMessagesRead,
  onSelectConversation,
  onSelectView,
  isDark,
  onToggleTheme,
  onOpenEditProfile,
  onToggleViewAs,
  isPublicView,
  onToast,
  networkRequestsCount = 2,
  users = [],
  projects = [],
  jobs = [],
  articles = [],
  posts = [],
  onSelectUser,
  onSelectProject,
  onSelectJob,
  onSelectArticle,
  onOpenSettings,
  onOpenCreateStartup,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [internalFilter, setInternalFilter] = useState<SearchFilterType>(activeSearchFilter);

  const activeFilter = onActiveSearchFilterChange ? activeSearchFilter : internalFilter;

  const handleFilterChange = (filter: SearchFilterType) => {
    if (onActiveSearchFilterChange) {
      onActiveSearchFilterChange(filter);
    } else {
      setInternalFilter(filter);
    }
  };

  const notifRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchPaletteRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const unreadMessagesCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  const sortedConversations = [...conversations].sort(
    (a, b) => (b.unreadCount > 0 ? 1 : 0) - (a.unreadCount > 0 ? 1 : 0)
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (messagesRef.current && !messagesRef.current.contains(event.target as Node)) {
        setShowMessages(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (searchPaletteRef.current && !searchPaletteRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut to close search on Escape or open on Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen]);

  const handleExecuteSearch = () => {
    setIsSearchOpen(false);
    onSearchSubmit(activeFilter);
  };

  const tabs: { id: FeedTab; label: string; count: number }[] = [
    { id: 'newest', label: 'Newest', count: 4 },
    { id: 'trending', label: 'Trending', count: 12 },
    { id: 'following', label: 'Following', count: 3 },
  ];

  // Live filter counts
  const q = searchQuery.trim().toLowerCase();
  const matchingUsers = q
    ? users.filter((u) => u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q) || u.role.toLowerCase().includes(q))
    : users.slice(0, 4);

  const matchingProjects = q
    ? projects.filter((p) => p.title.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q)))
    : projects.slice(0, 4);

  const matchingJobs = q
    ? jobs.filter((j) => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q))
    : jobs.slice(0, 4);

  const matchingPosts = q
    ? posts.filter((p) => p.content.toLowerCase().includes(q) || p.author.name.toLowerCase().includes(q))
    : posts.slice(0, 4);

  const matchingArticles = q
    ? articles.filter((a) => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q))
    : articles.slice(0, 4);

  const filterCounts: Partial<Record<SearchFilterType, number>> = {
    people: matchingUsers.length,
    projects: matchingProjects.length,
    jobs: matchingJobs.length,
    posts: matchingPosts.length,
    articles: matchingArticles.length,
  };

  return (
    <header className="sticky top-0 z-[45] w-full bg-white/95 dark:bg-[#121316]/95 backdrop-blur-md border-b border-gray-200/90 dark:border-neutral-800 transition-colors">
      <div className="max-w-[1266px] w-full mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4 relative">
        
        {/* Left Side: Uploaded Pitchers Logo aligned with left sidebar */}
        <div className="flex items-center shrink-0 md:w-[230px]">
          <button
            type="button"
            onClick={() => {
              onSelectView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center focus:outline-none cursor-pointer group"
            aria-label="Pitchers Home"
          >
            <div className="h-11 sm:h-12 overflow-hidden flex items-center rounded-lg dark:bg-white dark:px-2 transition-transform group-hover:scale-[1.02]">
              <img
                src="/assets/aistudio/Final_a05925f9.png"
                alt="Pitchers"
                className="h-[60px] sm:h-[72px] w-auto max-w-none object-contain select-none -ml-2"
              />
            </div>
          </button>
        </div>

        {/* Center: 3 Segmented Buttons (Home page only) */}
        <div className="flex-1 flex items-center justify-center min-w-0 z-10">
          {currentView === 'home' && (
            <nav
              className="inline-flex items-center h-10 p-0.5 rounded-full bg-neutral-100/90 dark:bg-[#0D1015] border border-gray-200/90 dark:border-neutral-800 shadow-2xs backdrop-blur-xs transition-all shrink-0"
              aria-label="Feed filter"
            >
              {/* Button 1: NEWEST */}
              <button
                type="button"
                onClick={() => {
                  onSelectFeedTab('newest');
                }}
                className={`relative h-full px-2.5 sm:px-4 rounded-full flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer select-none ${
                  feedTab === 'newest'
                    ? 'text-[#B87A00] dark:text-[#FFC928] bg-white dark:bg-[#161B22] shadow-xs ring-1 ring-[#FFC928]/40 dark:ring-[#FFC928]/60'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span>NEWEST</span>
                <span
                  className={`px-1 sm:px-1.5 min-w-[16px] sm:min-w-[17px] h-[16px] sm:h-[17px] rounded-full font-black text-[9px] sm:text-[10px] inline-flex items-center justify-center transition-all ${
                    feedTab === 'newest'
                      ? 'bg-[#FFC928] text-neutral-950 scale-105 shadow-xs'
                      : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-400'
                  }`}
                >
                  4
                </span>
              </button>

              {/* Divider 1 */}
              <div className="h-4 w-px bg-gray-200 dark:bg-neutral-800 shrink-0" />

              {/* Button 2: TRENDING with badge 2 matching Screenshot_10.png */}
              <button
                type="button"
                onClick={() => {
                  onSelectFeedTab('trending');
                }}
                className={`relative h-full px-2.5 sm:px-4 rounded-full flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer select-none group ${
                  feedTab === 'trending'
                    ? 'text-[#B87A00] dark:text-[#FFC928] bg-white dark:bg-[#161B22] shadow-xs ring-1 ring-[#FFC928]/40 dark:ring-[#FFC928]/60'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span>TRENDING</span>
                <span
                  className="px-1 sm:px-1.5 min-w-[16px] sm:min-w-[18px] h-[16px] sm:h-[18px] rounded-full bg-white text-neutral-950 font-black text-[9.5px] sm:text-[10.5px] inline-flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
                >
                  2
                </span>
              </button>

              {/* Divider 2 */}
              <div className="h-4 w-px bg-gray-200 dark:bg-neutral-800 shrink-0" />

              {/* Button 3: FOLLOWING */}
              <button
                type="button"
                onClick={() => {
                  onSelectFeedTab('following');
                }}
                className={`relative h-full px-2.5 sm:px-4 rounded-full flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer select-none ${
                  feedTab === 'following'
                    ? 'text-[#B87A00] dark:text-[#FFC928] bg-white dark:bg-[#161B22] shadow-xs ring-1 ring-[#FFC928]/40 dark:ring-[#FFC928]/60'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span>FOLLOWING</span>
                <span
                  className={`px-1 sm:px-1.5 min-w-[16px] sm:min-w-[17px] h-[16px] sm:h-[17px] rounded-full font-black text-[9px] sm:text-[10px] inline-flex items-center justify-center transition-all ${
                    feedTab === 'following'
                      ? 'bg-[#FFC928] text-neutral-950 scale-105 shadow-xs'
                      : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-400'
                  }`}
                >
                  3
                </span>
              </button>
            </nav>
          )}
        </div>

        {/* Right Side: Search Launcher, Theme Toggle, Notifications, User Avatar */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 shrink-0 z-10 min-w-0">

          {/* Quick Search Launch Bar - Smaller, Sleek & Non-overlapping */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center justify-between gap-2 w-9 sm:w-36 md:w-40 lg:w-44 xl:w-48 h-9 px-2 sm:px-3 text-xs bg-neutral-100/90 dark:bg-neutral-900/90 border border-gray-200/90 dark:border-neutral-800 rounded-xl text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-150 text-left group focus:outline-none focus:ring-1 focus:ring-[#FFC928] cursor-pointer shadow-2xs active:scale-[0.98]"
              aria-label="Open search directory"
              title="Search directory (⌘K)"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-200 shrink-0 transition-transform group-active:scale-110" />
                <span className="hidden sm:inline truncate text-xs text-neutral-400 dark:text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-200 font-normal">
                  {searchQuery ? searchQuery : 'Search...'}
                </span>
              </div>
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-neutral-400 dark:text-neutral-500 bg-neutral-200/70 dark:bg-neutral-800 rounded-md border border-neutral-300/60 dark:border-neutral-700/60 shrink-0">
                ⌘K
              </kbd>
            </button>

            {/* EXPANDED INTERACTIVE SEARCH BAR OVERLAY (Completely clear background with no blur) */}
            {isSearchOpen && (
              <div 
                className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-3 bg-transparent"
                onClick={() => setIsSearchOpen(false)}
              >
                <div 
                  ref={searchPaletteRef}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl bg-[#14171C] border border-neutral-800/90 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.35),0_0_25px_rgba(255,201,40,0.15)] ring-1 ring-[#FFC928]/35 overflow-hidden space-y-3 p-3.5 animate-in fade-in-0 zoom-in-95 slide-in-from-top-3 duration-250 ease-out"
                >
                  {/* Top Bar with Screenshot Filter Layout */}
                  <InteractiveSearchBar
                    query={searchQuery}
                    onQueryChange={onSearchChange}
                    activeFilter={activeFilter}
                    onFilterChange={handleFilterChange}
                    onSubmit={handleExecuteSearch}
                    counts={filterCounts}
                    autoFocus
                  />

                  {/* Instant Results or Quick Suggestions below search bar */}
                  <div className="px-2 pt-1 pb-2 max-h-80 overflow-y-auto space-y-2 text-xs divide-y divide-neutral-800/60">
                    {/* Live matching results for active filter */}
                    {activeFilter === 'people' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1 font-semibold uppercase tracking-wider">
                          <span>People ({matchingUsers.length})</span>
                          <span className="text-[10px] text-neutral-500 lowercase">Press Enter to view all</span>
                        </div>
                        {matchingUsers.map((user) => (
                          <div
                            key={user.id}
                            onClick={() => {
                              onSelectUser?.(user);
                              setIsSearchOpen(false);
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-neutral-800/60 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <Avatar src={user.avatar} name={user.name} size="sm" />
                              <div>
                                <p className="font-semibold text-white">{user.name}</p>
                                <p className="text-[11px] text-neutral-400">{user.role} · @{user.handle}</p>
                              </div>
                            </div>
                            <span className="text-neutral-400 text-xs hover:text-white">Profile →</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeFilter === 'projects' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1 font-semibold uppercase tracking-wider">
                          <span>Startups ({matchingProjects.length})</span>
                          <span className="text-[10px] text-neutral-500 lowercase">Press Enter to view all</span>
                        </div>
                        {matchingProjects.map((proj) => (
                          <div
                            key={proj.id}
                            onClick={() => {
                              onSelectProject?.(proj);
                              setIsSearchOpen(false);
                              onSearchSubmit('projects');
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-neutral-800/60 cursor-pointer transition-colors"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white">{proj.title}</span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#FFC928]/15 text-[#FFC928]">
                                  {proj.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-400 line-clamp-1">{proj.tagline}</p>
                            </div>
                            <span className="text-xs text-neutral-400 flex items-center gap-1">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              <span>{proj.starsCount}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeFilter === 'jobs' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1 font-semibold uppercase tracking-wider">
                          <span>Jobs ({matchingJobs.length})</span>
                          <span className="text-[10px] text-neutral-500 lowercase">Press Enter to view all</span>
                        </div>
                        {matchingJobs.map((job) => (
                          <div
                            key={job.id}
                            onClick={() => {
                              onSelectJob?.(job);
                              setIsSearchOpen(false);
                              onSearchSubmit('jobs');
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-neutral-800/60 cursor-pointer transition-colors"
                          >
                            <div>
                              <p className="font-semibold text-white">{job.title}</p>
                              <p className="text-[11px] text-neutral-400">{job.company} · {job.location}</p>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-neutral-800 text-[10px] text-neutral-300 font-semibold">
                              {job.type}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeFilter === 'posts' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1 font-semibold uppercase tracking-wider">
                          <span>Pitches & Posts ({matchingPosts.length})</span>
                          <span className="text-[10px] text-neutral-500 lowercase">Press Enter to view all</span>
                        </div>
                        {matchingPosts.map((post) => (
                          <div
                            key={post.id}
                            onClick={() => {
                              setIsSearchOpen(false);
                              onSearchSubmit('posts');
                            }}
                            className="p-2 rounded-xl hover:bg-neutral-800/60 cursor-pointer transition-colors space-y-0.5"
                          >
                            <p className="font-semibold text-neutral-300 text-xs">@{post.author.handle} · {post.createdAt}</p>
                            <p className="text-neutral-400 text-xs line-clamp-1">{post.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeFilter === 'articles' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1 font-semibold uppercase tracking-wider">
                          <span>Articles ({matchingArticles.length})</span>
                          <span className="text-[10px] text-neutral-500 lowercase">Press Enter to view all</span>
                        </div>
                        {matchingArticles.map((art) => (
                          <div
                            key={art.id}
                            onClick={() => {
                              onSelectArticle?.(art);
                              setIsSearchOpen(false);
                            }}
                            className="p-2 rounded-xl hover:bg-neutral-800/60 cursor-pointer transition-colors space-y-0.5"
                          >
                            <span className="text-[10px] text-[#FFC928] font-semibold">{art.category}</span>
                            <p className="font-semibold text-white text-xs">{art.title}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Palette Footer Tip */}
                  <div className="px-3 pt-2 border-t border-neutral-800/60 flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Press <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono text-[10px]">Enter</kbd> or click green arrow to search</span>
                    <button
                      onClick={() => setIsSearchOpen(false)}
                      className="text-neutral-400 hover:text-white transition-colors"
                    >
                      Close [Esc]
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Messages Dropdown */}
          <div className="relative" ref={messagesRef}>
            <button
              type="button"
              onClick={() => {
                setShowNotifications(false);
                setShowUserMenu(false);
                setIsSearchOpen(false);
                setShowMessages((prev) => !prev);
              }}
              className="p-2 rounded-lg border border-gray-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors focus:outline-none relative cursor-pointer"
              aria-label="View messages"
              title="Messages"
            >
              <Mail className="w-4 h-4" />
              {unreadMessagesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FFC928] ring-2 ring-white dark:ring-[#121316]" />
              )}
            </button>

            {showMessages && (
              <div className="absolute right-0 mt-2 w-80 sm:w-92 bg-white dark:bg-[#161B22] border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between px-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                      New Messages
                    </span>
                    {unreadMessagesCount > 0 && (
                      <Badge count={unreadMessagesCount} variant="accent" size="xs" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadMessagesCount > 0 && onMarkAllMessagesRead && (
                      <button
                        type="button"
                        onClick={onMarkAllMessagesRead}
                        className="text-[11px] font-medium text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                    <span className="text-[11px] text-neutral-400">
                      {unreadMessagesCount > 0
                        ? `${unreadMessagesCount} unread`
                        : `${conversations.length} chats`}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-neutral-100 dark:divide-neutral-800/60 max-h-72 overflow-y-auto pt-1">
                  {sortedConversations.length > 0 ? (
                    sortedConversations.map((conv) => {
                      const isUnread = conv.unreadCount > 0;
                      const isGroup = Boolean(conv.isGroup && conv.participants && conv.participants.length > 1);
                      const displayName = isGroup
                        ? conv.groupTitle || conv.participants!.map((p) => p.name.split(' ')[0]).join(', ')
                        : conv.participant.name;
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => {
                            setShowMessages(false);
                            if (isUnread) {
                              onMarkConversationRead?.(conv.id);
                            }
                            if (onSelectConversation) {
                              onSelectConversation(conv.id);
                            } else {
                              onSelectView('messages');
                            }
                          }}
                          className={`w-full text-left py-2.5 px-2 rounded-xl transition-colors flex items-start gap-2.5 cursor-pointer ${
                            isUnread
                              ? 'bg-[#FFC928]/10 hover:bg-[#FFC928]/15 dark:bg-[#FFC928]/10 dark:hover:bg-[#FFC928]/15'
                              : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                          }`}
                        >
                          <div className="relative shrink-0">
                            <Avatar src={conv.participant.avatar} name={displayName} size="sm" />
                            {isGroup && (
                              <span className="absolute -bottom-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-neutral-900 dark:bg-white text-[#FFC928] dark:text-neutral-900 text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#161B22]">
                                {conv.participants!.length}
                              </span>
                            )}
                            {isUnread && (
                              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FFC928] ring-2 ring-white dark:ring-[#161B22]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="font-semibold text-neutral-900 dark:text-white truncate">
                                {displayName}
                              </strong>
                              <span className="text-[10px] text-neutral-400 shrink-0 tabular-nums">
                                {conv.lastMessageTime}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300 truncate mt-0.5">
                              {conv.lastMessageSubject || 'No subject'}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="py-6 text-center text-xs text-neutral-400">
                      No new messages right now
                    </div>
                  )}
                </div>

                <div className="pt-2 mt-1 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMessages(false);
                      onSelectView('messages');
                    }}
                    className="w-full py-1.5 px-2 rounded-lg text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Open all messages</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setShowMessages(false);
                setShowUserMenu(false);
                setIsSearchOpen(false);
                setShowNotifications(!showNotifications);
                if (!showNotifications && unreadCount > 0) {
                  onMarkNotificationsRead();
                }
              }}
              className="p-2 rounded-lg border border-gray-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors focus:outline-none relative cursor-pointer"
              aria-label="View notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FFC928] ring-2 ring-white dark:ring-[#121316]" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-92 bg-white dark:bg-[#161B22] border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between px-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <Badge count={unreadCount} variant="accent" size="xs" />
                    )}
                  </div>
                  <span className="text-[11px] text-neutral-400">
                    {notifications.length} updates
                  </span>
                </div>
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800/60 max-h-72 overflow-y-auto pt-1">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 px-2 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-xl transition-colors flex items-start gap-2.5"
                    >
                      <Avatar src={item.user.avatar} name={item.user.name} size="sm" />
                      <div className="flex-1 min-w-0 text-xs">
                        <p className="text-neutral-800 dark:text-neutral-200 leading-snug">
                          <strong className="font-semibold text-neutral-900 dark:text-white">
                            {item.user.name}
                          </strong>{' '}
                          {item.actionText}
                        </p>
                        {item.targetText && (
                          <p className="text-neutral-500 dark:text-neutral-400 truncate mt-0.5 text-[11px]">
                            {item.targetText}
                          </p>
                        )}
                        <span className="text-[10px] text-neutral-400 mt-1 block">
                          {item.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar with Dropdown Menu (matching screenshot) */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => {
                setShowNotifications(false);
                setShowMessages(false);
                setIsSearchOpen(false);
                setShowUserMenu((prev) => !prev);
              }}
              className="flex items-center gap-1.5 p-1 pl-1 pr-2.5 rounded-xl border border-gray-200 dark:border-neutral-800 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors focus:outline-none cursor-pointer shadow-2xs"
              aria-label="User account menu"
            >
              <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" className="w-7 h-7 rounded-full object-cover" />
              <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
            </button>

            {showUserMenu && (
              <div
                onMouseDown={(e) => e.stopPropagation()}
                className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    onSelectView('profile');
                  }}
                  className="w-full px-3 py-2 border-b border-neutral-100 dark:border-neutral-800/80 mb-1 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 rounded-t-xl transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-neutral-500 truncate">
                    @{currentUser.handle}
                  </p>
                </button>

                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onSelectView('profile');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <UserIcon className="w-3.5 h-3.5 text-neutral-500" />
                      <span>View Profile</span>
                    </span>
                    <Badge count={currentUser.postsCount ?? 21} variant="neutral" size="xs" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onSelectView('network');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-500" />
                      <span>My Network</span>
                    </span>
                    {networkRequestsCount > 0 && (
                      <Badge count={networkRequestsCount} variant="accent" size="xs" pulse />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onToggleTheme();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      {isDark ? <Sun className="w-3.5 h-3.5 text-[#FFC928]" /> : <Moon className="w-3.5 h-3.5 text-neutral-500" />}
                      <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onOpenCreateStartup) {
                        onOpenCreateStartup();
                      }
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#B87A00] dark:text-[#FFC928] hover:bg-[#FFC928]/10 dark:hover:bg-[#FFC928]/15 rounded-lg transition-colors text-left font-semibold group cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Rocket className="w-3.5 h-3.5 text-[#FFC928] group-hover:scale-110 transition-transform" />
                      <span>Create a Startup</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] font-bold">
                      New
                    </span>
                  </button>

                  {(() => {
                    const managedCount = projects.filter(
                      (c) => c.creator?.id === currentUser.id || c.creator?.handle === currentUser.handle || c.id === 'proj_testing_startup_flow'
                    ).length || 1;
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          onSelectView('my-companies');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-left font-medium cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Building2 className="w-3.5 h-3.5 text-neutral-500" />
                          <span>My Company</span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FFC928] text-neutral-950 font-bold">
                          {managedCount}
                        </span>
                      </button>
                    );
                  })()}

                  {onOpenSettings && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenSettings();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Settings className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Settings</span>
                      </span>
                    </button>
                  )}
                </div>

                <div className="pt-1 mt-1 border-t border-neutral-100 dark:border-neutral-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onToast) {
                        onToast('Signed out of Pitchers demo session');
                      }
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
