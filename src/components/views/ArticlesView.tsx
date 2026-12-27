import React, { useState } from 'react';
import { ThumbsUp, Bookmark } from 'lucide-react';
import { Article, User } from '../../types';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { ArticleDetailView } from './ArticleDetailView';

interface ArticlesViewProps {
  articles: Article[];
  currentUser: User;
  onAuthorClick?: (user: User) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  activeArticle?: Article | null;
  onSelectArticle?: (article: Article | null) => void;
  savedArticles?: Record<string, boolean>;
  onToggleSaveArticle?: (articleId: string) => void;
  clappedArticles?: Record<string, number>;
  onClap?: (articleId: string, initialClaps: number) => void;
  onShareArticle?: (article: Article) => void;
  onToast?: (msg: string) => void;
}

export const ArticlesView: React.FC<ArticlesViewProps> = ({
  articles,
  currentUser,
  onAuthorClick,
  selectedCategory: propCategory,
  onSelectCategory: propOnSelectCategory,
  activeArticle: propActiveArticle,
  onSelectArticle: propOnSelectArticle,
  savedArticles: propSavedArticles,
  onToggleSaveArticle: propOnToggleSaveArticle,
  clappedArticles: propClappedArticles,
  onClap: propOnClap,
  onShareArticle,
  onToast,
}) => {
  const [internalCategory, setInternalCategory] = useState<string>('All');
  const [internalActiveArticle, setInternalActiveArticle] = useState<Article | null>(null);
  const [internalClaps, setInternalClaps] = useState<Record<string, number>>({});
  const [internalSaved, setInternalSaved] = useState<Record<string, boolean>>({});

  const selectedCategory = propCategory ?? internalCategory;
  const handleSelectCategory = (cat: string) => {
    if (propOnSelectCategory) {
      propOnSelectCategory(cat);
    } else {
      setInternalCategory(cat);
    }
  };

  const activeArticle = propActiveArticle !== undefined ? propActiveArticle : internalActiveArticle;
  const setActiveArticle = (art: Article | null) => {
    if (propOnSelectArticle) {
      propOnSelectArticle(art);
    } else {
      setInternalActiveArticle(art);
    }
  };

  const savedArticles = propSavedArticles ?? internalSaved;
  const clappedArticles = propClappedArticles ?? internalClaps;

  const savedCount = Object.values(savedArticles).filter(Boolean).length;

  const categoryOptions = [
    { id: 'All', label: 'All Articles', count: articles.length },
    { id: 'Leadership & Ops', label: 'Leadership & Ops', count: articles.filter(a => a.category === 'Leadership & Ops').length },
    { id: 'Product Design', label: 'Product Design', count: articles.filter(a => a.category === 'Product Design').length },
    { id: 'Venture & Pitching', label: 'Venture & Pitching', count: articles.filter(a => a.category === 'Venture & Pitching').length },
    { id: 'Saved', label: 'Saved', count: savedCount },
  ];

  const filteredArticles = selectedCategory === 'All' 
    ? articles 
    : selectedCategory === 'Saved'
    ? articles.filter(a => savedArticles[a.id])
    : articles.filter(a => a.category === selectedCategory);

  const handleClap = (id: string, initialClaps: number) => {
    if (propOnClap) {
      propOnClap(id, initialClaps);
    } else {
      setInternalClaps(prev => ({
        ...prev,
        [id]: (prev[id] ?? initialClaps) + 1
      }));
    }
  };

  const toggleSave = (id: string) => {
    if (propOnToggleSaveArticle) {
      propOnToggleSaveArticle(id);
    } else {
      setInternalSaved(prev => ({
        ...prev,
        [id]: !prev[id]
      }));
    }
  };

  const featured = articles[0];

  // Dedicated full-page reader view (no popup modal)
  if (activeArticle) {
    const activeClaps = clappedArticles[activeArticle.id] ?? activeArticle.clapsCount;
    const isActiveSaved = !!(savedArticles[activeArticle.id] ?? activeArticle.isBookmarked);

    return (
      <ArticleDetailView
        article={activeArticle}
        allArticles={articles}
        currentUser={currentUser}
        onBack={() => setActiveArticle(null)}
        onSelectArticle={(art) => setActiveArticle(art)}
        onAuthorClick={onAuthorClick}
        isSaved={isActiveSaved}
        onToggleSave={toggleSave}
        clapsCount={activeClaps}
        onClap={handleClap}
        onShareArticle={onShareArticle}
        onToast={onToast}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Editorial Header / Active Filter Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {selectedCategory === 'All' ? 'Articles & Publications' : selectedCategory}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {selectedCategory === 'All'
              ? 'Tactical playbooks, venture breakdowns & design systems from active founders.'
              : `Showing ${filteredArticles.length} curated publication${filteredArticles.length === 1 ? '' : 's'} in ${selectedCategory}`}
          </p>
        </div>
        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => handleSelectCategory('All')}
            className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
          >
            Show all articles →
          </button>
        )}
      </div>

      {/* Mobile-only Category Pills (Hidden on desktop because categories are rendered in the right-side grid) */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 select-none no-scrollbar">
        {categoryOptions.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold shadow-2xs'
                  : 'bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span>{cat.label}</span>
              <Badge
                count={cat.count}
                variant={isActive ? 'accent' : 'neutral'}
                size="xs"
              />
            </button>
          );
        })}
      </div>

      {/* Featured Editorial Banner */}
      {featured && selectedCategory === 'All' && (
        <div
          onClick={() => setActiveArticle(featured)}
          className="group cursor-pointer rounded-2xl overflow-hidden border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] shadow-xs hover:shadow-md transition-all"
        >
          {featured.coverImage && (
            <div className="h-60 w-full overflow-hidden bg-neutral-900">
              <img
                src={featured.coverImage}
                alt={featured.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
              />
            </div>
          )}
          <div className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <span className="font-semibold text-[#B87A00] dark:text-[#FFC928]">
                {featured.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{featured.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{featured.publishedAt}</span>
            </div>

            <h2 className="text-xl font-bold text-neutral-900 dark:text-white group-hover:underline leading-snug">
              {featured.title}
            </h2>

            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {featured.excerpt}
            </p>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Avatar src={featured.author.avatar} name={featured.author.name} size="sm" />
                <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                  {featured.author.name}
                </span>
              </div>
              <span className="text-xs font-medium text-[#B87A00] dark:text-[#FFC928] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                Read full article →
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Articles Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
          Latest Publications
        </h3>

        {filteredArticles.length === 0 ? (
          <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
              <Bookmark className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-neutral-900 dark:text-white">
              {selectedCategory === 'Saved' ? 'No saved articles yet' : `No articles in ${selectedCategory}`}
            </h4>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
              {selectedCategory === 'Saved'
                ? 'Save articles while reading by clicking the bookmark icon to revisit them anytime.'
                : 'Check back soon for upcoming publications in this topic.'}
            </p>
            <button
              type="button"
              onClick={() => handleSelectCategory('All')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#FFC928] text-neutral-950 hover:bg-[#F0BC1F] transition-colors cursor-pointer"
            >
              Browse all articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredArticles.map((article) => {
              const claps = clappedArticles[article.id] ?? article.clapsCount;
              const isSaved = savedArticles[article.id] ?? article.isBookmarked;

            return (
              <div
                key={article.id}
                onClick={() => setActiveArticle(article)}
                className="group p-5 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] shadow-xs space-y-3 hover:border-[#FFC928]/60 dark:hover:border-[#FFC928]/50 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#B87A00] dark:text-[#FFC928]">
                      {article.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedAt}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSave(article.id);
                    }}
                    className={`p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer ${
                      isSaved ? 'text-[#D99B00] dark:text-[#FFC928]' : 'text-neutral-400'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div>
                  <h4 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors leading-snug">
                    {article.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {article.subtitle}
                  </p>
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {article.excerpt}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-neutral-800/80">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAuthorClick?.(article.author);
                    }}
                    className="flex items-center gap-2.5 hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <Avatar src={article.author.avatar} name={article.author.name} size="xs" />
                    <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                      {article.author.name}
                    </span>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClap(article.id, article.clapsCount);
                      }}
                      className="group/clap flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#D99B00] dark:hover:text-[#FFC928] transition-all active:scale-90 cursor-pointer"
                    >
                      <span className="p-1 rounded-full group-hover/clap:bg-[#FFC928]/15 transition-colors">
                        <ThumbsUp className="w-3.5 h-3.5 transition-transform group-active/clap:scale-125" />
                      </span>
                      <span className="tabular-nums font-semibold">{claps}</span>
                    </button>
                    <span className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] group-hover:underline">
                      Read →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
};
