import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Share2,
  ThumbsUp,
  MessageSquare,
  Heart,
  Reply,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Article, User, Comment, CommentReply } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';

const ARTICLE_COMMENTS_STORAGE_KEY = 'pitchers_article_comments_v1';

const getInitialArticleComments = (): Record<string, Comment[]> => ({
  art_1: [
    {
      id: 'ac_1',
      author: MOCK_USERS.rohankapoor,
      createdAt: '2h ago',
      content: 'Switching our product squad to written RFCs before sprint planning saved at least 6 hours of status meetings every week. Great breakdown.',
      likesCount: 9,
      isLiked: false,
      replies: [
        {
          id: 'acr_1',
          author: MOCK_USERS.sophieclarke,
          createdAt: '1h ago',
          content: 'Glad to hear it resonated! Once decisions live in writing, onboarding new teammates gets so much faster too.',
          likesCount: 3,
          isLiked: false,
          replyToUser: MOCK_USERS.rohankapoor.name,
        },
      ],
    },
    {
      id: 'ac_2',
      author: MOCK_USERS.noahtremblay,
      createdAt: '5h ago',
      content: 'Async works best when leaders model crisp written updates first—otherwise teams fall back to quick calls.',
      likesCount: 6,
      isLiked: false,
      replies: [],
    },
  ],
  art_2: [
    {
      id: 'ac_3',
      author: MOCK_USERS.liamcarter,
      createdAt: '1d ago',
      content: 'Every extra border taxes working memory—this is the exact rule I share during every design critique.',
      likesCount: 12,
      isLiked: false,
      replies: [],
    },
  ],
  art_3: [
    {
      id: 'ac_4',
      author: MOCK_USERS.arjunmehta,
      createdAt: '1d ago',
      content: 'Retention curves over vanity growth every time. Would love a follow-up piece on how angels evaluate early pricing tests.',
      likesCount: 8,
      isLiked: false,
      replies: [],
    },
  ],
});

interface ArticleDetailViewProps {
  article: Article;
  allArticles: Article[];
  currentUser: User;
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
  onAuthorClick?: (user: User) => void;
  isSaved: boolean;
  onToggleSave: (articleId: string) => void;
  clapsCount: number;
  onClap: (articleId: string, initialClaps: number) => void;
  onShareArticle?: (article: Article) => void;
  onToast?: (msg: string) => void;
}

export const ArticleDetailView: React.FC<ArticleDetailViewProps> = ({
  article,
  allArticles,
  currentUser,
  onBack,
  onSelectArticle,
  onAuthorClick,
  isSaved,
  onToggleSave,
  clapsCount,
  onClap,
  onShareArticle,
  onToast,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const [commentsByArticle, setCommentsByArticle] = useState<Record<string, Comment[]>>(() => {
    try {
      const saved = localStorage.getItem(ARTICLE_COMMENTS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return getInitialArticleComments();
  });
  const [commentText, setCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyToName, setReplyToName] = useState<string>('');
  const [replyText, setReplyText] = useState('');

  const commentInputRef = useRef<HTMLTextAreaElement>(null);
  const commentsSectionRef = useRef<HTMLElement>(null);

  const persistComments = (next: Record<string, Comment[]>) => {
    setCommentsByArticle(next);
    try {
      localStorage.setItem(ARTICLE_COMMENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const articleComments = commentsByArticle[article.id] || [];
  const totalCommentsCount = useMemo(
    () =>
      articleComments.reduce((sum, c) => sum + 1 + (c.replies?.length || 0), 0),
    [articleComments]
  );

  useEffect(() => {
    setImageFailed(false);
    setReplyingToId(null);
    setReplyText('');
    setCommentText('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article.id]);

  const handleShare = () => {
    if (onShareArticle) {
      onShareArticle(article);
      return;
    }
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    onToast?.(`Link copied for "${article.title}"`);
  };

  const scrollToComments = () => {
    commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => commentInputRef.current?.focus(), 350);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;

    const newComment: Comment = {
      id: `ac_${Date.now()}`,
      author: currentUser,
      createdAt: 'Just now',
      content: trimmed,
      likesCount: 0,
      isLiked: false,
      replies: [],
    };

    const next = {
      ...commentsByArticle,
      [article.id]: [newComment, ...articleComments],
    };
    persistComments(next);
    setCommentText('');
    onToast?.('Comment posted');
  };

  const handleSubmitReply = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;

    const newReply: CommentReply = {
      id: `acr_${Date.now()}`,
      author: currentUser,
      createdAt: 'Just now',
      content: trimmed,
      likesCount: 0,
      isLiked: false,
      replyToUser: replyToName || undefined,
    };

    const updated = articleComments.map((c) =>
      c.id === commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
    );
    persistComments({ ...commentsByArticle, [article.id]: updated });
    setReplyText('');
    setReplyingToId(null);
    setReplyToName('');
    onToast?.('Reply posted');
  };

  const handleToggleLikeComment = (commentId: string) => {
    const updated = articleComments.map((c) => {
      if (c.id !== commentId) return c;
      const nextLiked = !c.isLiked;
      return {
        ...c,
        isLiked: nextLiked,
        likesCount: nextLiked ? c.likesCount + 1 : Math.max(0, c.likesCount - 1),
      };
    });
    persistComments({ ...commentsByArticle, [article.id]: updated });
  };

  const handleToggleLikeReply = (commentId: string, replyId: string) => {
    const updated = articleComments.map((c) => {
      if (c.id !== commentId) return c;
      return {
        ...c,
        replies: (c.replies || []).map((r) => {
          if (r.id !== replyId) return r;
          const nextLiked = !r.isLiked;
          return {
            ...r,
            isLiked: nextLiked,
            likesCount: nextLiked ? r.likesCount + 1 : Math.max(0, r.likesCount - 1),
          };
        }),
      };
    });
    persistComments({ ...commentsByArticle, [article.id]: updated });
  };

  const handleDeleteComment = (commentId: string) => {
    const updated = articleComments.filter((c) => c.id !== commentId);
    persistComments({ ...commentsByArticle, [article.id]: updated });
    onToast?.('Comment deleted');
  };

  const handleDeleteReply = (commentId: string, replyId: string) => {
    const updated = articleComments.map((c) =>
      c.id === commentId
        ? { ...c, replies: (c.replies || []).filter((r) => r.id !== replyId) }
        : c
    );
    persistComments({ ...commentsByArticle, [article.id]: updated });
    onToast?.('Reply deleted');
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
            onClick={scrollToComments}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] text-neutral-700 dark:text-neutral-300 hover:border-[#FFC928] hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
            title="Jump to comments"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">{totalCommentsCount}</span>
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

              <button
                type="button"
                onClick={scrollToComments}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border bg-neutral-50 dark:bg-neutral-900/60 border-slate-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Comments</span>
                <span className="tabular-nums text-neutral-400">· {totalCommentsCount}</span>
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

      {/* Article Comments Section */}
      <section
        ref={commentsSectionRef}
        id="article-comments"
        className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5 scroll-mt-20"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#D99B00] dark:text-[#FFC928]" />
            <h2 className="text-base font-bold text-neutral-900 dark:text-white tracking-tight">
              Comments
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] tabular-nums">
              {totalCommentsCount}
            </span>
          </div>
          <span className="text-[11px] text-neutral-400">
            Share your thoughts on this article
          </span>
        </div>

        {/* New Comment Form */}
        <form onSubmit={handleSubmitComment} className="space-y-3">
          <div className="flex items-start gap-3">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
            <textarea
              ref={commentInputRef}
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment or share your perspective..."
              className="flex-1 px-4 py-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-xs sm:text-[13px] text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none leading-relaxed"
            />
          </div>
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Comment</span>
            </button>
          </div>
        </form>

        {/* Comments List */}
        {articleComments.length > 0 ? (
          <div className="space-y-4 pt-2 divide-y divide-slate-100 dark:divide-neutral-800/70">
            {articleComments.map((comment) => {
              const isMine = comment.author.id === currentUser.id;
              return (
                <div key={comment.id} className="pt-4 first:pt-0 space-y-2.5">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onAuthorClick?.(comment.author)}
                      className="shrink-0 cursor-pointer"
                    >
                      <Avatar src={comment.author.avatar} name={comment.author.name} size="sm" />
                    </button>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onAuthorClick?.(comment.author)}
                            className="text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:underline cursor-pointer"
                          >
                            {comment.author.name}
                          </button>
                          <span className="text-[11px] text-neutral-400">· {comment.createdAt}</span>
                        </div>
                        {isMine && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment.id)}
                            className="p-1 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                            title="Delete comment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs sm:text-[13.5px] text-neutral-700 dark:text-neutral-200 leading-relaxed whitespace-pre-line">
                        {comment.content}
                      </p>

                      <div className="flex items-center gap-4 pt-0.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                        <button
                          type="button"
                          onClick={() => handleToggleLikeComment(comment.id)}
                          className={`inline-flex items-center gap-1 py-0.5 transition-colors cursor-pointer ${
                            comment.isLiked
                              ? 'text-rose-500 font-semibold'
                              : 'hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-rose-500' : ''}`} />
                          <span className="tabular-nums">{comment.likesCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToId(comment.id);
                            setReplyToName(comment.author.name);
                            setReplyText('');
                          }}
                          className="inline-flex items-center gap-1 py-0.5 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <Reply className="w-3.5 h-3.5" />
                          <span>Reply</span>
                        </button>
                      </div>

                      {/* Threaded Replies */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mt-3 pl-3.5 border-l-2 border-[#FFC928]/45 space-y-2.5">
                          {comment.replies.map((reply) => {
                            const isReplyMine = reply.author.id === currentUser.id;
                            return (
                              <div
                                key={reply.id}
                                className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-neutral-50/80 dark:bg-neutral-900/50 border border-slate-100 dark:border-neutral-800/80"
                              >
                                <button
                                  type="button"
                                  onClick={() => onAuthorClick?.(reply.author)}
                                  className="shrink-0 cursor-pointer"
                                >
                                  <Avatar src={reply.author.avatar} name={reply.author.name} size="xs" />
                                </button>
                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() => onAuthorClick?.(reply.author)}
                                        className="text-xs font-bold text-neutral-900 dark:text-white hover:underline cursor-pointer"
                                      >
                                        {reply.author.name}
                                      </button>
                                      {reply.replyToUser && (
                                        <span className="text-[10px] text-neutral-400">
                                          replied to <span className="text-[#B87A00] dark:text-[#FFC928] font-medium">@{reply.replyToUser}</span>
                                        </span>
                                      )}
                                      <span className="text-[10px] text-neutral-400">· {reply.createdAt}</span>
                                    </div>
                                    {isReplyMine && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteReply(comment.id, reply.id)}
                                        className="p-0.5 rounded text-neutral-400 hover:text-red-500 cursor-pointer"
                                        title="Delete reply"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed whitespace-pre-line">
                                    {reply.content}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleLikeReply(comment.id, reply.id)}
                                    className={`inline-flex items-center gap-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                                      reply.isLiked
                                        ? 'text-rose-500 font-semibold'
                                        : 'text-neutral-400 hover:text-rose-500'
                                    }`}
                                  >
                                    <Heart className={`w-3 h-3 ${reply.isLiked ? 'fill-rose-500' : ''}`} />
                                    <span className="tabular-nums">{reply.likesCount}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Inline Reply Box */}
                      {replyingToId === comment.id && (
                        <form
                          onSubmit={(e) => handleSubmitReply(e, comment.id)}
                          className="mt-2.5 flex items-center gap-2 pl-3.5 border-l-2 border-[#FFC928]/60"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder={`Reply to ${replyToName}...`}
                            className="flex-1 px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                          />
                          <button
                            type="submit"
                            disabled={!replyText.trim()}
                            className="px-3 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold disabled:opacity-40 cursor-pointer"
                          >
                            Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingToId(null);
                              setReplyText('');
                            }}
                            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
                            title="Cancel reply"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-neutral-400">
            No comments yet. Be the first to share your thoughts!
          </div>
        )}
      </section>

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
