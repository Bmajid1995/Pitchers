import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import { Article, User } from '../../types';
import { Avatar } from '../common/Avatar';

interface ArticleDetailViewProps {
  article: Article;
  allArticles: Article[];
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
  onAuthorClick?: (user: User) => void;
  isSaved: boolean;
  onToggleSave: (articleId: string) => void;
  clapsCount: number;
  onClap: (articleId: string, initialClaps: number) => void;
  onToast?: (msg: string) => void;
}

export const ArticleDetailView: React.FC<ArticleDetailViewProps> = ({
  article,
  allArticles,
  onBack,
  onSelectArticle,
  onAuthorClick,
  isSaved,
  onToggleSave,
  clapsCount,
  onClap,
  onToast,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article.id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
    }
    onToast?.(`Link copied for "${article.title}"`);
  };

  const relatedArticles = allArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 2);

  return (
    <div className="w-full space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-1.5 text-xs min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Back to Articles</span>
          </button>

          <span className="text-neutral-400 shrink-0">/</span>
          <span className="text-neutral-500 font-medium truncate max-w-[110px] shrink-0">
            {article.category}
          </span>
          <span className="text-neutral-400 shrink-0 hidden md:inline">/</span>
          <span className="text-neutral-900 dark:text-white font-semibold truncate min-w-0 hidden md:inline">
            {article.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onClap(article.id, article.clapsCount)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] text-neutral-700 dark:text-neutral-300 hover:border-[#FFC928] hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold active:scale-95 whitespace-nowrap shrink-0"
            title="Recommend this article"
          >
            <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">{clapsCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(article.id)}
            className={`px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] border-[#FFC928]/50 shadow-xs'
                : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
            title={isSaved ? 'Remove bookmark' : 'Save article'}
          >
            <Bookmark className={`w-3.5 h-3.5 shrink-0 ${isSaved ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
            title="Share article"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {/* Main Full-Page Article Canvas */}
      <article className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-xs">
        {/* Cover Image */}
        {article.coverImage && !imageFailed ? (
          <div className="w-full h-64 sm:h-80 bg-neutral-900 overflow-hidden">
            <img
              src={article.coverImage}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        ) : article.coverImage ? (
          <div className="w-full h-48 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 flex items-center justify-center p-6 text-center">
            <div className="space-y-2">
              <BookOpen className="w-8 h-8 text-[#FFC928] mx-auto opacity-80" />
              <p className="text-xs font-medium text-neutral-400">{article.category}</p>
            </div>
          </div>
        ) : null}

        <div className="p-6 sm:p-9 space-y-6">
          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-semibold text-[#B87A00] dark:text-[#FFC928]">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime}
            </span>
            <span aria-hidden="true">·</span>
            <span>Published {article.publishedAt}</span>
          </div>

          {/* Headline & Subtitle */}
          <header className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white leading-tight [text-wrap:balance]">
              {article.title}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {article.subtitle}
            </p>
          </header>

          {/* Author Strip */}
          <div className="flex items-center justify-between gap-4 py-4 border-y border-slate-100 dark:border-neutral-800/80">
            <button
              type="button"
              onClick={() => onAuthorClick?.(article.author)}
              className="flex items-center gap-3 text-left group cursor-pointer"
            >
              <Avatar src={article.author.avatar} name={article.author.name} size="md" />
              <div>
                <p className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                  {article.author.name}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {article.author.role || 'Contributing Columnist'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onAuthorClick?.(article.author)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors cursor-pointer shrink-0"
            >
              View Profile
            </button>
          </div>

          {/* Key Thesis / Lead Pull-Quote */}
          {article.excerpt && (
            <blockquote className="py-4 border-y border-slate-100 dark:border-neutral-800/70 text-sm sm:text-base italic text-neutral-700 dark:text-neutral-200 leading-relaxed">
              “{article.excerpt}”
            </blockquote>
          )}

          {/* Full Editorial Body */}
          <div className="space-y-5 text-sm sm:text-[15.5px] text-neutral-800 dark:text-neutral-200 leading-[1.8]">
            {article.content.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:text-4xl first-letter:font-bold first-letter:text-neutral-900 dark:first-letter:text-white first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:mt-1'
                    : undefined
                }
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* End-of-Article Engagement Bar */}
          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-neutral-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onClap(article.id, article.clapsCount)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Recommend</span>
                <span className="tabular-nums font-extrabold">· {clapsCount}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(article.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] border-[#FFC928]/40'
                    : 'bg-neutral-50 dark:bg-neutral-900/60 border-slate-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved to Library' : 'Save for Later'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Articles</span>
            </button>
          </div>
        </div>
      </article>

      {/* Continue Reading / Related Publications */}
      {relatedArticles.length > 0 && (
        <section className="space-y-3 pt-2">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white tracking-tight">
            Continue Reading
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedArticles.map((related) => (
              <div
                key={related.id}
                onClick={() => onSelectArticle(related)}
                className="group p-4 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:border-[#FFC928]/60 dark:hover:border-[#FFC928]/50 shadow-xs transition-all cursor-pointer flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                    <span className="font-semibold text-[#B87A00] dark:text-[#FFC928]">
                      {related.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{related.readTime}</span>
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors leading-snug line-clamp-2">
                    {related.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
                    {related.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-neutral-800/80 text-xs">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">
                    {related.author.name}
                  </span>
                  <span className="font-semibold text-[#B87A00] dark:text-[#FFC928] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Read</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
