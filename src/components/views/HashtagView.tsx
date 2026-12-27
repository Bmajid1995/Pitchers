import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Hash,
  Share2,
  Check,
  Search,
  Sparkles,
  Clock,
  Image as ImageIcon,
  PenSquare,
  Plus,
  Heart,
  MessageSquare,
} from 'lucide-react';
import { Post, RepostSnapshot, User } from '../../types';
import { PostCard } from '../feed/PostCard';

interface HashtagViewProps {
  tag: string;
  posts: Post[];
  currentUser: User;
  availableUsers?: User[];
  followedTags: string[];
  onToggleFollowTag: (tag: string) => void;
  onSelectTag: (tag: string) => void;
  onBack: () => void;
  onLike: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onRepost: (postId: string) => void;
  onAddComment: (
    postId: string,
    text: string,
    replyToCommentId?: string,
    replyToUser?: string,
    imageUrl?: string
  ) => void;
  onShare: (post: Post) => void;
  onDelete?: (postId: string) => void;
  onAuthorClick?: (user: User) => void;
  onOpenJob?: (source: Post | RepostSnapshot) => void;
  onOpenEvent?: (source: Post | RepostSnapshot) => void;
  onCreatePostWithTag?: (tag: string) => void;
  onToast?: (msg: string) => void;
}

type HashtagSortTab = 'top' | 'latest' | 'media';

const extractHashtags = (text?: string): string[] => {
  if (!text) return [];
  const matches = text.match(/#[a-zA-Z0-9_]+/g) || [];
  return matches.map((m) => m.slice(1));
};

const parsePostTimestamp = (createdAt: string): number => {
  const s = createdAt.trim().toLowerCase();
  const now = Date.now();
  if (s === 'just now' || s === 'now') return now;

  const relMatch = s.match(/^(\d+)\s*(m|min|mins|h|hr|hrs|d|day|days|w|wk|wks)(?:\s+ago)?$/);
  if (relMatch) {
    const num = Number(relMatch[1]);
    const unit = relMatch[2];
    const mult = unit.startsWith('m')
      ? 60 * 1000
      : unit.startsWith('h')
      ? 60 * 60 * 1000
      : unit.startsWith('d')
      ? 24 * 60 * 60 * 1000
      : 7 * 24 * 60 * 60 * 1000;
    return now - num * mult;
  }

  // DD/MM/YYYY format used in mockData
  const dmyMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]) - 1;
    const year = Number(dmyMatch[3]);
    return new Date(year, month, day).getTime();
  }

  const parsed = Date.parse(createdAt);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const getEngagementScore = (post: Post): number =>
  post.likesCount + post.commentsCount * 2 + post.repostsCount * 2;

const getTopicKeywords = (rawTag: string): string[] => {
  const normalized = rawTag.toLowerCase();
  const keywordMap: Record<string, string[]> = {
    productdesign: [
      'product design',
      'product designer',
      'design system',
      'minimalist',
      'interface',
      'ui',
      'ux',
      'onboarding',
      'restraint',
    ],
    onboarding: [
      'onboarding',
      'sign-up',
      'signup',
      'completion',
      'user',
      'product design',
      'flow',
      'retention',
      'activation',
    ],
    uxresearch: [
      'research',
      'ux',
      'feedback',
      'metric',
      'interview',
      'pilot',
      'cohort',
      'user',
      'insight',
      'breakdown',
    ],
    designsystems: [
      'design system',
      'token',
      'component',
      'ui',
      'product designer',
      'figma',
    ],
    startups: [
      'startup',
      'founder',
      'seed',
      'pre-seed',
      'pitch',
      'angel',
      'venture',
      'round',
    ],
    hiring: [
      'hiring',
      'role',
      'position',
      'apply',
      'remote',
      'team',
      'analyst',
      'designer',
    ],
  };

  if (keywordMap[normalized]) {
    return keywordMap[normalized];
  }

  const splitWords = rawTag
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  return [normalized, ...splitWords];
};

const DEFAULT_DISCOVER_TAGS = [
  'ProductDesign',
  'Onboarding',
  'UXResearch',
  'DesignSystems',
  'Startups',
  'Hiring',
];

export const HashtagView: React.FC<HashtagViewProps> = ({
  tag,
  posts,
  currentUser,
  availableUsers,
  followedTags,
  onToggleFollowTag,
  onSelectTag,
  onBack,
  onLike,
  onBookmark,
  onRepost,
  onAddComment,
  onShare,
  onDelete,
  onAuthorClick,
  onOpenJob,
  onOpenEvent,
  onCreatePostWithTag,
  onToast,
}) => {
  const [sortTab, setSortTab] = useState<HashtagSortTab>('top');
  const [filterQuery, setFilterQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const cleanTag = tag.replace(/^#/, '').trim();
  const normalizedTag = cleanTag.toLowerCase();
  const isFollowing = followedTags.some((t) => t.toLowerCase() === normalizedTag);

  const { exactIds, combinedPosts } = useMemo(() => {
    const exact: Post[] = [];
    const related: Post[] = [];
    const exactIdSet = new Set<string>();
    const keywords = getTopicKeywords(cleanTag);

    posts.forEach((post) => {
      const tagSet = new Set<string>();
      extractHashtags(post.content).forEach((t) => tagSet.add(t.toLowerCase()));
      extractHashtags(post.title).forEach((t) => tagSet.add(t.toLowerCase()));
      extractHashtags(post.categoryTag).forEach((t) => tagSet.add(t.toLowerCase()));
      post.comments?.forEach((c) => {
        extractHashtags(c.content).forEach((t) => tagSet.add(t.toLowerCase()));
        c.replies?.forEach((r) => {
          extractHashtags(r.content).forEach((t) => tagSet.add(t.toLowerCase()));
        });
      });

      if (tagSet.has(normalizedTag)) {
        exact.push(post);
        exactIdSet.add(post.id);
        return;
      }

      const searchable = [
        post.content,
        post.title || '',
        post.categoryTag || '',
        post.author.role || '',
        post.jobData?.title || '',
        post.poll?.question || '',
        post.eventData?.title || '',
      ]
        .join(' ')
        .toLowerCase();

      if (keywords.some((kw) => searchable.includes(kw))) {
        related.push(post);
      }
    });

    return { exactIds: exactIdSet, combinedPosts: [...exact, ...related] };
  }, [posts, cleanTag, normalizedTag]);

  const searchedPosts = useMemo(() => {
    if (!filterQuery.trim()) return combinedPosts;
    const q = filterQuery.trim().toLowerCase();
    return combinedPosts.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        (p.title && p.title.toLowerCase().includes(q)) ||
        p.author.name.toLowerCase().includes(q) ||
        p.author.handle.toLowerCase().includes(q)
    );
  }, [combinedPosts, filterQuery]);

  const tabCounts = useMemo(
    () => ({
      top: searchedPosts.length,
      latest: searchedPosts.length,
      media: searchedPosts.filter((p) => Boolean(p.mediaUrl)).length,
    }),
    [searchedPosts]
  );

  const visiblePosts = useMemo(() => {
    if (sortTab === 'top') {
      return [...searchedPosts].sort((a, b) => getEngagementScore(b) - getEngagementScore(a));
    }
    if (sortTab === 'latest') {
      return [...searchedPosts].sort((a, b) => {
        const diff = parsePostTimestamp(b.createdAt) - parsePostTimestamp(a.createdAt);
        if (diff !== 0) return diff;
        return 0;
      });
    }
    // media
    return searchedPosts
      .filter((p) => Boolean(p.mediaUrl))
      .sort((a, b) => parsePostTimestamp(b.createdAt) - parsePostTimestamp(a.createdAt));
  }, [searchedPosts, sortTab]);

  const relatedHashtags = useMemo(() => {
    const counts = new Map<string, { label: string; count: number; coOccur: boolean }>();

    const register = (t: string, coOccur: boolean) => {
      const key = t.toLowerCase();
      if (key === normalizedTag) return;
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
        existing.coOccur = existing.coOccur || coOccur;
      } else {
        counts.set(key, { label: t, count: 1, coOccur });
      }
    };

    posts.forEach((p) => {
      const isCo = exactIds.has(p.id);
      extractHashtags(p.content).forEach((t) => register(t, isCo));
      extractHashtags(p.title).forEach((t) => register(t, isCo));
      p.comments?.forEach((c) => extractHashtags(c.content).forEach((t) => register(t, isCo)));
    });

    DEFAULT_DISCOVER_TAGS.forEach((t) => {
      const key = t.toLowerCase();
      if (key !== normalizedTag && !counts.has(key)) {
        counts.set(key, { label: t, count: 0, coOccur: false });
      }
    });

    return Array.from(counts.values())
      .sort((a, b) => {
        if (a.coOccur !== b.coOccur) return a.coOccur ? -1 : 1;
        return b.count - a.count;
      })
      .slice(0, 8);
  }, [posts, exactIds, normalizedTag]);

  const stats = useMemo(() => {
    const exactPosts = combinedPosts.filter((p) => exactIds.has(p.id));
    const allAuthors = new Set(exactPosts.map((p) => p.author.id));
    const totalImpressions = exactPosts.reduce((sum, p) => sum + (p.views || 0), 0);
    return {
      totalCount: combinedPosts.length,
      exactCount: exactPosts.length,
      contributors: allAuthors.size,
      totalImpressions,
    };
  }, [combinedPosts, exactIds]);

  const handleCopyTagLink = () => {
    const shareUrl = `${window.location.origin}/#tag-${encodeURIComponent(cleanTag)}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    onToast?.(`Copied link for #${cleanTag}`);
    setTimeout(() => setCopied(false), 1800);
  };

  const scrollToPost = (postId: string) => {
    const el = document.getElementById(`hashtag-post-${postId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const sectionLabel =
    sortTab === 'top'
      ? `Top posts in #${cleanTag}`
      : sortTab === 'latest'
      ? `Latest posts in #${cleanTag}`
      : `Media in #${cleanTag}`;

  const sectionHint =
    sortTab === 'top'
      ? 'Ranked by engagement'
      : sortTab === 'latest'
      ? 'Sorted newest first'
      : 'Photos & videos only';

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
      {/* Top Header Card */}
      <section className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
        {/* Back Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-1.5 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyTagLink}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-neutral-700/80 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              title={`Share #${cleanTag}`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleFollowTag(cleanTag)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                isFollowing
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white border border-gray-200 dark:border-neutral-700 hover:bg-neutral-200/70 dark:hover:bg-neutral-700'
                  : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs'
              }`}
            >
              {isFollowing ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Follow</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Hashtag Identity */}
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFC928]/15 dark:bg-[#FFC928]/15 border border-[#FFC928]/35 flex items-center justify-center shrink-0">
            <Hash className="w-6 h-6 sm:w-7 sm:h-7 text-[#D97706] dark:text-[#FFC928] stroke-[2.4]" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-950 dark:text-white break-words">
                #{cleanTag}
              </h1>
              {stats.exactCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/50 text-[#B87A00] dark:text-[#FFC928] border border-[#FFC928]/30">
                  Trending Topic
                </span>
              )}
            </div>
            <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                {stats.totalCount}
              </span>{' '}
              {stats.totalCount === 1 ? 'post' : 'posts'} in this topic
              {stats.contributors > 0 && (
                <>
                  {' '}·{' '}
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                    {stats.contributors}
                  </span>{' '}
                  {stats.contributors === 1 ? 'creator' : 'creators'} tagged
                </>
              )}
              {stats.totalImpressions > 0 && (
                <>
                  {' '}·{' '}
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                    {stats.totalImpressions.toLocaleString()}
                  </span>{' '}
                  impressions
                </>
              )}
            </p>
          </div>
        </div>

        {/* Related Hashtags */}
        {relatedHashtags.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-neutral-800/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Related Hashtags
              </span>
              {onCreatePostWithTag && (
                <button
                  type="button"
                  onClick={() => onCreatePostWithTag(cleanTag)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                >
                  <PenSquare className="w-3 h-3" />
                  <span>Post with #{cleanTag}</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {relatedHashtags.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSelectTag(item.label)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                    item.coOccur
                      ? 'bg-[#FFC928]/10 hover:bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] border-[#FFC928]/35'
                      : 'bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-gray-200 dark:border-neutral-800'
                  }`}
                >
                  #{item.label}
                  {item.count > 0 && (
                    <span className="ml-1 text-[10px] opacity-70 tabular-nums">{item.count}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-2.5 sm:px-3.5 shadow-2xs">
        <div
          className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-neutral-100 dark:bg-neutral-900/90 border border-gray-200/70 dark:border-neutral-800 self-start"
          role="tablist"
          aria-label="Filter hashtag posts"
        >
          {[
            { id: 'top' as HashtagSortTab, label: 'Top', icon: Sparkles, count: tabCounts.top },
            { id: 'latest' as HashtagSortTab, label: 'Latest', icon: Clock, count: tabCounts.latest },
            { id: 'media' as HashtagSortTab, label: 'Media', icon: ImageIcon, count: tabCounts.media },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = sortTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSortTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#1D2026] text-[#B87A00] dark:text-[#FFC928] shadow-xs ring-1 ring-[#FFC928]/45'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                    active
                      ? 'bg-[#FFC928] text-neutral-950'
                      : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 sm:max-w-[240px]">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder={`Search in #${cleanTag}...`}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
          />
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          {sectionLabel} ({visiblePosts.length})
        </h2>
        <span className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
          {sectionHint}
        </span>
      </div>

      {/* Media Gallery Preview Grid when Media tab is active */}
      {sortTab === 'media' && visiblePosts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 animate-in fade-in duration-150">
          {visiblePosts.map((post) => (
            <button
              key={`grid-${post.id}`}
              type="button"
              onClick={() => scrollToPost(post.id)}
              className="group relative aspect-square rounded-2xl overflow-hidden border border-gray-200/90 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#FFC928]"
            >
              {post.mediaType === 'video' ? (
                <video
                  src={post.mediaUrl}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={post.mediaUrl}
                  alt={post.author.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5 text-white">
                <p className="text-[11px] font-semibold truncate">{post.author.name}</p>
                <div className="flex items-center gap-2.5 text-[10px] text-neutral-200 mt-0.5 tabular-nums">
                  <span className="inline-flex items-center gap-0.5">
                    <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
                    {post.likesCount}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <MessageSquare className="w-3 h-3" />
                    {post.commentsCount}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Active Feed Posts */}
      {visiblePosts.length > 0 ? (
        <div className="space-y-4">
          {visiblePosts.map((post) => {
            const isExactTag = exactIds.has(post.id);
            return (
              <div key={`${sortTab}-${post.id}`} id={`hashtag-post-${post.id}`} className="relative">
                {!isExactTag && (
                  <div className="mb-1.5 px-1 flex items-center gap-1.5 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                    <span>Related topic match</span>
                  </div>
                )}
                <PostCard
                  post={post}
                  currentUser={currentUser}
                  onLike={onLike}
                  onBookmark={onBookmark}
                  onRepost={onRepost}
                  onAddComment={onAddComment}
                  onShare={onShare}
                  onDelete={onDelete}
                  onAuthorClick={onAuthorClick}
                  onHashtagClick={onSelectTag}
                  onOpenJob={onOpenJob}
                  onOpenEvent={onOpenEvent}
                  onToast={onToast}
                  availableUsers={availableUsers}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-10 text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto">
            {sortTab === 'media' ? (
              <ImageIcon className="w-6 h-6 text-neutral-400" />
            ) : (
              <Hash className="w-6 h-6 text-neutral-400" />
            )}
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              {sortTab === 'media'
                ? `No media posts found for #${cleanTag}`
                : `No posts found for #${cleanTag}`}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
              {filterQuery
                ? 'Try clearing your search filter to see all posts in this topic.'
                : sortTab === 'media'
                ? 'Switch to Top or Latest to see all text discussions in this topic.'
                : 'Be the first to start a conversation using this hashtag.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            {filterQuery ? (
              <button
                type="button"
                onClick={() => setFilterQuery('')}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
              >
                Clear filter
              </button>
            ) : sortTab === 'media' ? (
              <button
                type="button"
                onClick={() => setSortTab('top')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs cursor-pointer"
              >
                View all posts
              </button>
            ) : (
              onCreatePostWithTag && (
                <button
                  type="button"
                  onClick={() => onCreatePostWithTag(cleanTag)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs cursor-pointer"
                >
                  Write the first post
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
