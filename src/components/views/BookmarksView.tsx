import React, { useState, useMemo } from 'react';
import { 
  Bookmark, 
  X, 
  Search, 
  Heart, 
  MessageSquare, 
  Share2, 
  ExternalLink, 
  Trash2, 
  Sparkles, 
  FileCode, 
  Image as ImageIcon,
  CheckCircle2,
  Repeat2,
  Briefcase,
  MapPin,
  DollarSign,
  BookOpen,
  Clock
} from 'lucide-react';
import { Post, User, Job, Article } from '../../types';
import { Avatar } from '../common/Avatar';

export type BookmarkFilterType = 'all' | 'jobs' | 'posts' | 'articles' | 'media' | 'code';

interface BookmarksViewProps {
  bookmarkedPosts: Post[];
  bookmarkedJobs?: Job[];
  bookmarkedArticles?: Article[];
  onToggleBookmark: (postId: string) => void;
  onToggleSaveJob?: (jobId: string) => void;
  onToggleSaveArticle?: (articleId: string) => void;
  onLikePost: (postId: string) => void;
  onSelectPost?: (postId: string) => void;
  onSelectJob?: (job: Job) => void;
  onSelectArticle?: (article: Article) => void;
  onSelectUser?: (user: User) => void;
  onSharePost?: (post: Post) => void;
  onExploreFeed?: () => void;
  onToast?: (msg: string) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarkedPosts,
  bookmarkedJobs = [],
  bookmarkedArticles = [],
  onToggleBookmark,
  onToggleSaveJob,
  onToggleSaveArticle,
  onLikePost,
  onSelectPost,
  onSelectJob,
  onSelectArticle,
  onSelectUser,
  onSharePost,
  onExploreFeed,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<BookmarkFilterType>('all');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const totalCount = bookmarkedPosts.length + bookmarkedJobs.length + bookmarkedArticles.length;

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'jobs' || activeFilter === 'articles') return [];

    return bookmarkedPosts.filter((post) => {
      if (activeFilter === 'media' && !post.mediaUrl) return false;
      if (activeFilter === 'code' && !post.codeData) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesContent = post.content.toLowerCase().includes(q);
        const matchesAuthor =
          post.author.name.toLowerCase().includes(q) ||
          post.author.handle.toLowerCase().includes(q);
        const matchesCode = post.codeData
          ? (post.codeData.filename?.toLowerCase().includes(q) || post.codeData.language.toLowerCase().includes(q))
          : false;
        const matchesPoll = post.poll ? post.poll.question.toLowerCase().includes(q) : false;
        const matchesCategory = post.categoryTag?.toLowerCase().includes(q) || false;
        return matchesContent || matchesAuthor || matchesCode || matchesPoll || matchesCategory;
      }
      return true;
    });
  }, [bookmarkedPosts, activeFilter, searchQuery]);

  const filteredJobs = useMemo(() => {
    if (activeFilter === 'posts' || activeFilter === 'articles' || activeFilter === 'media' || activeFilter === 'code') {
      return [];
    }

    return bookmarkedJobs.filter((job) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = job.title.toLowerCase().includes(q);
        const matchesCompany = job.company.toLowerCase().includes(q);
        const matchesLocation = job.location.toLowerCase().includes(q);
        const matchesDescription = job.description.toLowerCase().includes(q);
        const matchesTags = job.tags.some((t) => t.toLowerCase().includes(q));
        return matchesTitle || matchesCompany || matchesLocation || matchesDescription || matchesTags;
      }
      return true;
    });
  }, [bookmarkedJobs, activeFilter, searchQuery]);

  const filteredArticles = useMemo(() => {
    if (activeFilter === 'jobs' || activeFilter === 'posts' || activeFilter === 'media' || activeFilter === 'code') {
      return [];
    }

    return bookmarkedArticles.filter((article) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = article.title.toLowerCase().includes(q);
        const matchesExcerpt = article.excerpt.toLowerCase().includes(q);
        const matchesAuthor = article.author.name.toLowerCase().includes(q);
        const matchesCategory = article.category.toLowerCase().includes(q);
        return matchesTitle || matchesExcerpt || matchesAuthor || matchesCategory;
      }
      return true;
    });
  }, [bookmarkedArticles, activeFilter, searchQuery]);

  const totalFilteredCount = filteredPosts.length + filteredJobs.length + filteredArticles.length;

  const handleClearAll = () => {
    bookmarkedPosts.forEach((post) => {
      onToggleBookmark(post.id);
    });
    if (onToggleSaveJob) {
      bookmarkedJobs.forEach((job) => {
        onToggleSaveJob(job.id);
      });
    }
    if (onToggleSaveArticle) {
      bookmarkedArticles.forEach((article) => {
        onToggleSaveArticle(article.id);
      });
    }
    setConfirmClearAll(false);
    onToast?.('All bookmarks removed');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Header, Search & Filters Card */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5 fill-[#FFC928]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-tight">
                  Saved Bookmarks
                </h1>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#FFC928] text-neutral-950 tabular-nums">
                  {totalCount}
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Quick access to saved jobs, founder posts, articles, and code
              </p>
            </div>
          </div>

          {totalCount > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 border border-slate-200/80 dark:border-neutral-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="Clear all bookmarks"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          )}
        </div>

        {/* Clear All Confirmation Banner */}
        {confirmClearAll && (
          <div className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-between gap-3 text-xs text-red-600 dark:text-red-400 animate-in fade-in duration-150">
            <span>Are you sure you want to remove all {totalCount} saved bookmarks?</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="px-2.5 py-1 rounded-lg text-neutral-600 dark:text-neutral-300 hover:underline cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold shadow-xs hover:bg-red-700 cursor-pointer"
              >
                Remove all
              </button>
            </div>
          </div>
        )}

        {/* Search & Filter Tabs */}
        {totalCount > 0 && (
          <div className="space-y-3 pt-1">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job title, company, author, keyword, or code..."
                className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1 cursor-pointer"
                  aria-label="Clear bookmark search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  activeFilter === 'all'
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/70 hover:bg-neutral-200/80 dark:hover:bg-neutral-800'
                }`}
              >
                <span>All</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeFilter === 'all'
                      ? 'bg-neutral-700 dark:bg-neutral-200 text-white dark:text-neutral-900'
                      : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {totalCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('jobs')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  activeFilter === 'jobs'
                    ? 'bg-[#FFC928] text-neutral-950 font-bold shadow-xs ring-1 ring-[#FFC928]'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/70 hover:bg-neutral-200/80 dark:hover:bg-neutral-800'
                }`}
              >
                <Briefcase className={`w-3.5 h-3.5 ${activeFilter === 'jobs' ? 'text-neutral-950' : 'text-amber-500'}`} />
                <span>Jobs</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeFilter === 'jobs'
                      ? 'bg-neutral-950 text-[#FFC928]'
                      : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {bookmarkedJobs.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('posts')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  activeFilter === 'posts'
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/70 hover:bg-neutral-200/80 dark:hover:bg-neutral-800'
                }`}
              >
                <MessageSquare className={`w-3.5 h-3.5 ${activeFilter === 'posts' ? '' : 'text-blue-500'}`} />
                <span>Posts</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeFilter === 'posts'
                      ? 'bg-neutral-700 dark:bg-neutral-200 text-white dark:text-neutral-900'
                      : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {bookmarkedPosts.length}
                </span>
              </button>

              {bookmarkedArticles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('articles')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                    activeFilter === 'articles'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/70 hover:bg-neutral-200/80 dark:hover:bg-neutral-800'
                  }`}
                >
                  <BookOpen className={`w-3.5 h-3.5 ${activeFilter === 'articles' ? '' : 'text-emerald-500'}`} />
                  <span>Articles</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      activeFilter === 'articles'
                        ? 'bg-neutral-700 dark:bg-neutral-200 text-white dark:text-neutral-900'
                        : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {bookmarkedArticles.length}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveFilter('media')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  activeFilter === 'media'
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/70 hover:bg-neutral-200/80 dark:hover:bg-neutral-800'
                }`}
              >
                <ImageIcon className={`w-3.5 h-3.5 ${activeFilter === 'media' ? '' : 'text-purple-500'}`} />
                <span>Media</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('code')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  activeFilter === 'code'
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/70 hover:bg-neutral-200/80 dark:hover:bg-neutral-800'
                }`}
              >
                <FileCode className={`w-3.5 h-3.5 ${activeFilter === 'code' ? '' : 'text-teal-500'}`} />
                <span>Code</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bookmarks Content Sections */}
      {totalCount === 0 ? (
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl py-16 px-6 text-center flex flex-col items-center justify-center space-y-3.5 shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-[#FFC928]/15 border border-[#FFC928]/30 flex items-center justify-center text-[#B87A00] dark:text-[#FFC928]">
            <Bookmark className="w-8 h-8 stroke-[1.8]" />
          </div>
          <div className="max-w-xs space-y-1">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              No saved bookmarks yet
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Click the bookmark icon on any job opportunity, founder pitch, or article to save it here for fast access.
            </p>
          </div>
          {onExploreFeed && (
            <button
              type="button"
              onClick={onExploreFeed}
              className="mt-2 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore the Platform</span>
            </button>
          )}
        </div>
      ) : totalFilteredCount === 0 ? (
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl py-14 px-6 text-center text-xs text-neutral-400 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 mx-auto flex items-center justify-center text-neutral-400">
            <Search className="w-5 h-5" />
          </div>
          <p className="font-semibold text-neutral-800 dark:text-neutral-200">
            No matching bookmarks found
          </p>
          <p className="text-neutral-500 max-w-xs mx-auto">
            No saved items match &ldquo;{searchQuery}&rdquo; in the selected filter ({activeFilter}). Try clearing search or selecting &ldquo;All&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('all');
            }}
            className="mt-2 text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* SAVED JOBS SECTION */}
          {filteredJobs.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
                  <Briefcase className="w-3.5 h-3.5 text-amber-500" />
                  <span>Saved Jobs ({filteredJobs.length})</span>
                </div>
                <span className="text-[11px] text-neutral-400">Roles you saved to apply</span>
              </div>

              <div className="space-y-3">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:border-[#FFC928]/60 dark:hover:border-[#FFC928]/40 hover:shadow-md transition-all group cursor-pointer shadow-xs"
                    onClick={() => onSelectJob?.(job)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap text-xs mb-1">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            Job Opening
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                            {job.type}
                          </span>
                          <span className="text-neutral-400">·</span>
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                            {job.company}
                          </span>
                        </div>

                        <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors leading-snug">
                          {job.title}
                        </h2>

                        <div className="flex items-center gap-3 text-[11px] text-neutral-500 dark:text-neutral-400 mt-1.5 flex-wrap">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-neutral-400" />
                            <span>{job.location}</span>
                          </span>
                          <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                            <DollarSign className="w-3 h-3" />
                            <span>{job.salary}</span>
                          </span>
                          <span className="text-neutral-400">·</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-neutral-400" />
                            <span>Posted {job.postedAt}</span>
                          </span>
                        </div>

                        <p className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2 mt-2 leading-relaxed">
                          {job.description}
                        </p>

                        <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                          {job.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                        {onToggleSaveJob && (
                          <button
                            type="button"
                            onClick={() => onToggleSaveJob(job.id)}
                            className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-[#B87A00] dark:text-[#FFC928] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
                            title="Remove job bookmark"
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-[#FFC928]" />
                            <span className="hidden sm:inline text-[11px]">Saved</span>
                          </button>
                        )}

                        {onSelectJob && (
                          <button
                            type="button"
                            onClick={() => onSelectJob(job)}
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                            title="View job details"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SAVED ARTICLES SECTION */}
          {filteredArticles.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Saved Articles ({filteredArticles.length})</span>
                </div>
                <span className="text-[11px] text-neutral-400">Long-form editorial</span>
              </div>

              <div className="space-y-3">
                {filteredArticles.map((article) => (
                  <div
                    key={article.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:border-[#FFC928]/60 dark:hover:border-[#FFC928]/40 hover:shadow-md transition-all group cursor-pointer shadow-xs"
                    onClick={() => onSelectArticle?.(article)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs mb-1">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            Article
                          </span>
                          <span className="text-[11px] text-neutral-400 font-medium">
                            {article.category} · {article.readTime}
                          </span>
                        </div>
                        <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors leading-snug">
                          {article.title}
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-1">
                          {article.excerpt}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-[11px] text-neutral-400">
                          <span>By {article.author.name}</span>
                          <span>·</span>
                          <span>{article.publishedAt}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        {onToggleSaveArticle && (
                          <button
                            type="button"
                            onClick={() => onToggleSaveArticle(article.id)}
                            className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-[#B87A00] dark:text-[#FFC928] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
                            title="Remove article bookmark"
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-[#FFC928]" />
                            <span className="hidden sm:inline text-[11px]">Saved</span>
                          </button>
                        )}
                        {onSelectArticle && (
                          <button
                            type="button"
                            onClick={() => onSelectArticle(article)}
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                            title="Read article"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SAVED POSTS & PITCHES SECTION */}
          {filteredPosts.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                  <span>Saved Posts & Pitches ({filteredPosts.length})</span>
                </div>
                <span className="text-[11px] text-neutral-400">Founder feed insights</span>
              </div>

              <div className="space-y-3">
                {filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:border-[#FFC928]/50 transition-all space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectUser?.(post.author)}
                        className="flex items-center gap-2.5 text-left hover:opacity-95 cursor-pointer min-w-0"
                      >
                        <Avatar src={post.author.avatar} name={post.author.name} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-xs sm:text-sm text-neutral-900 dark:text-white truncate hover:underline">
                              {post.author.name}
                            </span>
                            {post.author.isVerified && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#FFC928] shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-neutral-400 truncate">
                            @{post.author.handle} · {post.createdAt}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(post.id)}
                          className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-[#B87A00] dark:text-[#FFC928] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
                          title="Remove bookmark"
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-[#FFC928]" />
                          <span className="hidden sm:inline text-[11px]">Saved</span>
                        </button>
                        {onSelectPost && (
                          <button
                            type="button"
                            onClick={() => onSelectPost(post.id)}
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                            title="View post in feed"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {post.categoryTag && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        {post.categoryTag}
                      </div>
                    )}

                    <p className="text-xs sm:text-[13.5px] text-neutral-800 dark:text-neutral-200 leading-relaxed whitespace-pre-line">
                      {post.content}
                    </p>

                    {post.mediaUrl && (
                      <div className="relative rounded-xl overflow-hidden max-h-64 border border-slate-200 dark:border-neutral-800 bg-neutral-900/10">
                        <img
                          src={post.mediaUrl}
                          alt="Post media attachment"
                          className="w-full h-full object-cover max-h-64"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {post.codeData && (
                      <div className="px-3 py-2 rounded-xl bg-neutral-900 text-neutral-200 border border-neutral-800 flex items-center justify-between text-xs font-mono max-w-md">
                        <div className="flex items-center gap-2 truncate">
                          <FileCode className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                          <span className="truncate">{post.codeData.filename || 'snippet.ts'}</span>
                        </div>
                        <span className="text-[10px] text-teal-300 font-bold uppercase">{post.codeData.language}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-xs text-neutral-400 pt-1">
                      <button
                        type="button"
                        onClick={() => onLikePost(post.id)}
                        className={`flex items-center gap-1 transition-colors hover:text-rose-500 cursor-pointer ${
                          post.isLiked ? 'text-rose-500 font-semibold' : ''
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${post.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span className="tabular-nums">{post.likesCount}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{post.commentsCount}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Repeat2 className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{post.repostsCount}</span>
                      </div>

                      {onSharePost && (
                        <button
                          type="button"
                          onClick={() => onSharePost(post)}
                          className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-white transition-colors cursor-pointer ml-auto"
                          title="Share post"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
