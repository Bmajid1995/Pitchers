import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Repeat2,
  Check,
  Briefcase,
  Calendar,
  Code2,
  Undo2,
  Video,
  Send,
} from 'lucide-react';
import { Post, User } from '../../types';
import { Avatar } from '../common/Avatar';

interface RepostModalProps {
  post: Post | null;
  currentUser: User;
  isOpen: boolean;
  onClose: () => void;
  onConfirmRepost: (post: Post, commentary: string, mode: 'quote' | 'instant') => void;
  onUndoRepost?: (postId: string) => void;
}

const MAX_CHARS = 1000;

export const RepostModal: React.FC<RepostModalProps> = ({
  post,
  currentUser,
  isOpen,
  onClose,
  onConfirmRepost,
  onUndoRepost,
}) => {
  const [commentary, setCommentary] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setCommentary('');
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen, post?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !post) return null;

  // Unwrap if reposting an instant repost so preview always shows the original content cleanly
  const previewSource =
    post.repostType === 'instant' && post.repostedPost ? post.repostedPost : post;

  const trimmed = commentary.trim();
  const remaining = MAX_CHARS - commentary.length;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    onConfirmRepost(post, trimmed, trimmed.length > 0 ? 'quote' : 'instant');
    setCommentary('');
    onClose();
  };

  const handleInstantRepost = () => {
    onConfirmRepost(post, '', 'instant');
    setCommentary('');
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Repeat2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white leading-tight">
                Repost to your feed
              </h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Add your thoughts or share it instantly with your network
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            aria-label="Close repost modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Current User Row */}
          <div className="flex items-center gap-3">
            <Avatar
              src={currentUser.avatar}
              name={currentUser.name}
              size="md"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="font-bold text-sm text-neutral-900 dark:text-white leading-tight truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                {currentUser.role || 'Sharing to your Pitchers network'}
              </p>
            </div>
          </div>

          {/* Commentary Input */}
          <div className="space-y-1.5">
            <textarea
              ref={textareaRef}
              value={commentary}
              maxLength={MAX_CHARS}
              rows={4}
              onChange={(e) => setCommentary(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  handleSubmit();
                }
              }}
              placeholder="Write your thoughts about this post... (optional)"
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-neutral-700 bg-neutral-50/70 dark:bg-neutral-900/70 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] resize-none leading-relaxed"
            />
            <div className="flex items-center justify-between text-[11px] text-neutral-400 dark:text-neutral-500 px-1">
              <span>Tip: Press Ctrl + Enter to repost</span>
              <span className={`tabular-nums ${remaining < 80 ? 'text-amber-600 dark:text-amber-400 font-semibold' : ''}`}>
                {commentary.length}/{MAX_CHARS}
              </span>
            </div>
          </div>

          {/* Embedded Original Post Preview */}
          <div className="rounded-2xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50/50 dark:bg-neutral-900/40 p-4 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <Avatar
                src={previewSource.author.avatar}
                name={previewSource.author.name}
                size="sm"
                className="w-7 h-7 rounded-full object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs text-neutral-900 dark:text-white truncate">
                    {previewSource.author.name}
                  </span>
                  {previewSource.author.isVerified && (
                    <span className="inline-flex items-center justify-center w-3 h-3 rounded-full bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shrink-0">
                      <Check className="w-2 h-2 stroke-[3]" />
                    </span>
                  )}
                  <span className="text-[11px] text-neutral-400">·</span>
                  <span className="text-[11px] text-neutral-400">{previewSource.createdAt}</span>
                </div>
                {previewSource.author.role && (
                  <p className="text-[10.5px] text-neutral-500 dark:text-neutral-400 truncate">
                    {previewSource.author.role}
                  </p>
                )}
              </div>
            </div>

            {previewSource.title && (
              <h4 className="font-bold text-sm text-neutral-900 dark:text-white leading-snug">
                {previewSource.title}
              </h4>
            )}

            {previewSource.categoryTag && (
              <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                {previewSource.categoryTag}
              </span>
            )}

            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-4 whitespace-pre-line">
              {previewSource.content}
            </p>

            {/* Compact indicators for rich attachments */}
            {previewSource.jobData && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-slate-200/80 dark:border-neutral-700 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                <Briefcase className="w-3 h-3 text-[#D99B00] dark:text-[#FFC928]" />
                <span>{previewSource.jobData.title} · {previewSource.jobData.company}</span>
              </div>
            )}

            {previewSource.eventData && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-slate-200/80 dark:border-neutral-700 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                <Calendar className="w-3 h-3 text-[#D99B00] dark:text-[#FFC928]" />
                <span>{previewSource.eventData.date} · {previewSource.eventData.location}</span>
              </div>
            )}

            {previewSource.codeData && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0C1017] text-emerald-300 text-[11px] font-mono">
                <Code2 className="w-3 h-3" />
                <span>{previewSource.codeData.filename || previewSource.codeData.language}</span>
              </div>
            )}

            {previewSource.mediaUrl && (
              previewSource.mediaType === 'video' ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-neutral-200/70 dark:bg-neutral-800 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                  <Video className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Video attachment included</span>
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-200/80 dark:border-neutral-700/80 max-h-40">
                  <img
                    src={previewSource.mediaUrl}
                    alt="Original post media"
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover"
                  />
                </div>
              )
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <div>
            {post.isReposted && onUndoRepost && (
              <button
                type="button"
                onClick={() => {
                  onUndoRepost(post.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo Repost</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {trimmed.length > 0 && (
              <button
                type="button"
                onClick={handleInstantRepost}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Repeat2 className="w-3.5 h-3.5" />
                <span>Without text</span>
              </button>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              {trimmed.length > 0 ? (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Repost with thoughts</span>
                </>
              ) : (
                <>
                  <Repeat2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Repost Now</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
};
