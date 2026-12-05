import React, { useState } from 'react';
import { 
  LayoutGrid, 
  BookOpen, 
  Briefcase, 
  Palette, 
  Rocket, 
  Bookmark, 
  TrendingUp, 
  Sparkles, 
  ThumbsUp, 
  Clock, 
  Feather, 
  Mail, 
  Check, 
  ArrowRight,
  Flame
} from 'lucide-react';
import { Article, User } from '../../types';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

interface ArticlesSidebarWidgetProps {
  articles: Article[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  savedCount: number;
  onSelectArticle: (article: Article) => void;
  onAuthorClick?: (user: User) => void;
  onToast?: (msg: string) => void;
}

export const ArticlesSidebarWidget: React.FC<ArticlesSidebarWidgetProps> = ({
  articles,
  selectedCategory,
  onSelectCategory,
  savedCount,
  onSelectArticle,
  onAuthorClick,
  onToast,
}) => {
  const [subscribed, setSubscribed] = useState(false);

  const categories = [
    {
      id: 'All',
      label: 'All Articles',
      count: articles.length,
      icon: BookOpen,
      iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      description: 'Complete publication library',
      fullWidth: true,
    },
    {
      id: 'Leadership & Ops',
      label: 'Leadership & Ops',
      count: articles.filter((a) => a.category === 'Leadership & Ops').length,
      icon: Briefcase,
      iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      id: 'Product Design',
      label: 'Product Design',
      count: articles.filter((a) => a.category === 'Product Design').length,
      icon: Palette,
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'Venture & Pitching',
      label: 'Venture & Pitching',
      count: articles.filter((a) => a.category === 'Venture & Pitching').length,
      icon: Rocket,
      iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
    {
      id: 'Saved',
      label: 'Saved',
      count: savedCount,
      icon: Bookmark,
      iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    },
  ];

  // Unique authors who wrote articles
  const authorsMap = new Map<string, { user: User; articleCount: number }>();
  articles.forEach((art) => {
    const existing = authorsMap.get(art.author.id);
    if (existing) {
      existing.articleCount += 1;
    } else {
      authorsMap.set(art.author.id, { user: art.author, articleCount: 1 });
    }
  });
  const editorialAuthors = Array.from(authorsMap.values());

  // Sort articles by claps for trending
  const trendingArticles = [...articles].sort(
    (a, b) => b.clapsCount - a.clapsCount
  );

  const [followedAuthors, setFollowedAuthors] = useState<Record<string, boolean>>({});

  const handleToggleFollowAuthor = (authorId: string, authorName: string) => {
    setFollowedAuthors((prev) => {
      const nextState = !prev[authorId];
      if (onToast) {
        onToast(
          nextState
            ? `Now following ${authorName} for new articles`
            : `Unfollowed ${authorName}`
        );
      }
      return { ...prev, [authorId]: nextState };
    });
  };

  const handleSubscribeNewsletter = () => {
    setSubscribed(true);
    if (onToast) {
      onToast('📬 Subscribed to The Pitchers Dispatch! Weekly issues delivered to your inbox.');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* 1. ARTICLE CATEGORIES GRID WIDGET (Replaces top pills in right-side grid) */}
      <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 shadow-2xs transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gray-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-2">
            <div className="w-5.5 h-5.5 rounded-lg bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
              <LayoutGrid className="w-3 h-3" />
            </div>
            <h3 className="text-[13.5px] font-bold text-neutral-900 dark:text-white tracking-tight">
              Article Categories
            </h3>
          </div>
          <span className="text-[10.5px] font-medium text-neutral-400">
            {articles.length} Articles
          </span>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const Icon = cat.icon;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`relative flex items-center justify-between p-2 rounded-xl border transition-all text-left group cursor-pointer ${
                  cat.fullWidth ? 'col-span-2' : 'col-span-1'
                } ${
                  isActive
                    ? 'bg-[#FFC928]/15 border-[#FFC928] dark:bg-[#FFC928]/15 dark:border-[#FFC928] text-neutral-900 dark:text-white shadow-xs ring-1 ring-[#FFC928]/30'
                    : 'bg-neutral-50/80 dark:bg-neutral-900/60 border-gray-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 pr-1">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                      isActive
                        ? 'bg-[#FFC928] text-neutral-950 font-bold'
                        : cat.iconBg
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-[11.5px] font-semibold truncate leading-tight ${
                        isActive
                          ? 'text-neutral-950 dark:text-white'
                          : 'text-neutral-900 dark:text-neutral-200 group-hover:text-neutral-950 dark:group-hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </p>
                    {cat.description && (
                      <p className="text-[9.5px] text-neutral-400 truncate mt-0.5">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>

                <Badge
                  count={cat.count}
                  variant={isActive ? 'accent' : 'neutral'}
                  size="xs"
                  className={isActive ? '!bg-[#FFC928] !text-neutral-950 font-bold' : ''}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. TRENDING READS WIDGET (Article-related) */}
      <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 shadow-2xs transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 mb-1 border-b border-gray-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-1.5">
            <div className="text-amber-500 flex items-center justify-center">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            </div>
            <h3 className="text-[13.5px] font-bold text-neutral-900 dark:text-white tracking-tight">
              Trending Reads
            </h3>
          </div>
          <span className="text-[10.5px] font-medium text-neutral-400">
            Most popular
          </span>
        </div>

        {/* Trending Articles List */}
        <div className="divide-y divide-gray-100 dark:divide-neutral-800/80">
          {trendingArticles.map((article, idx) => (
            <div
              key={article.id}
              onClick={() => onSelectArticle(article)}
              className="py-2 first:pt-1.5 last:pb-0.5 group cursor-pointer space-y-1"
            >
              <div className="flex items-start gap-2">
                <span className="text-[11px] font-bold text-[#B87A00] dark:text-[#FFC928] shrink-0 mt-0.5">
                  0{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors leading-snug line-clamp-1">
                    {article.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1 text-[10.5px] text-neutral-500 dark:text-neutral-400">
                    <span className="truncate max-w-[100px]">{article.author.name}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <Clock className="w-2.5 h-2.5" />
                      {article.readTime}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 shrink-0 text-neutral-600 dark:text-neutral-300">
                      <ThumbsUp className="w-2.5 h-2.5 text-[#B87A00] dark:text-[#FFC928]" />
                      {article.clapsCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. EDITORIAL VOICES / COLUMNISTS (Replaces People To Follow for Articles) */}
      <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 shadow-2xs transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 mb-1 border-b border-gray-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-1.5">
            <div className="text-amber-500 flex items-center justify-center">
              <Feather className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
            </div>
            <h3 className="text-[13.5px] font-bold text-neutral-900 dark:text-white tracking-tight">
              Featured Columnists
            </h3>
          </div>
          <span className="text-[10.5px] font-medium text-neutral-400">
            Top writers
          </span>
        </div>

        {/* Columnists List */}
        <div className="divide-y divide-gray-100 dark:divide-neutral-800/80">
          {editorialAuthors.map(({ user, articleCount }) => {
            const isFollowing = !!followedAuthors[user.id];

            return (
              <div
                key={user.id}
                className="py-2 first:pt-1.5 last:pb-0.5 flex items-center justify-between gap-2.5 group"
              >
                <div
                  onClick={() => onAuthorClick?.(user)}
                  className="flex items-center gap-2 min-w-0 cursor-pointer flex-1"
                >
                  <Avatar src={user.avatar} name={user.name} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-neutral-900 dark:text-white truncate group-hover:underline leading-tight">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      {user.role || `${articleCount} publication${articleCount > 1 ? 's' : ''}`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFollowAuthor(user.id, user.name)}
                  className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md transition-all cursor-pointer shrink-0 ${
                    isFollowing
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                      : 'bg-[#FFC928] text-neutral-950 hover:bg-[#F0BC1F] shadow-2xs'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. FOUNDER'S READING DIGEST WIDGET */}
      <div className="rounded-2xl p-3.5 bg-[#16171B] border border-neutral-800 text-white shadow-2xs space-y-2.5">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#FFC928]/15 border border-[#FFC928]/30 flex items-center justify-center shrink-0 text-[#FFC928]">
            <Mail className="w-3.5 h-3.5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h4 className="text-xs font-bold text-white tracking-tight leading-tight">
              The Pitchers Dispatch
            </h4>
            <p className="text-[10.5px] text-neutral-400 leading-snug">
              Curated founder deep dives & tactical breakdowns delivered weekly.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={handleSubscribeNewsletter}
            disabled={subscribed}
            className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subscribed
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs active:scale-95'
            }`}
          >
            {subscribed ? (
              <>
                <Check className="w-3 h-3" />
                <span>Subscribed</span>
              </>
            ) : (
              <>
                <span>Get Weekly Digest</span>
                <ArrowRight className="w-3 h-3" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
