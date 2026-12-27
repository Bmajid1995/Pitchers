import React, { useState, useEffect } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Share2, 
  MessageSquare, 
  Send, 
  Repeat2, 
  Code2, 
  Mail, 
  ExternalLink,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { Post } from '../../types';
import { Avatar } from '../common/Avatar';

interface ShareModalProps {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
  onShareToMessages?: (post: Post, comment?: string) => void;
  onRepost?: (postId: string, comment?: string) => void;
  onToast?: (msg: string) => void;
  modalTitle?: string;
  modalSubtitle?: string;
  customUrl?: string;
  linkLabel?: string;
  repostLabel?: string;
  showCommentBox?: boolean;
  commentPlaceholder?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  post,
  isOpen,
  onClose,
  onShareToMessages,
  onRepost,
  onToast,
  modalTitle = 'Share this Pitch',
  modalSubtitle = 'Share across social media or copy the direct link',
  customUrl,
  linkLabel = 'Direct Post Link',
  repostLabel = 'Repost Pitch',
  showCommentBox = false,
  commentPlaceholder = 'Add a comment or personal note...',
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [shareComment, setShareComment] = useState('');

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      setCopiedLink(false);
      setCopiedEmbed(false);
      setShareComment('');
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !post) return null;

  const shareUrl = customUrl || `${window.location.origin}/#post-${post.id}`;
  const shareTitle = post.title
    ? `${post.title} on Pitchers`
    : `Pitch by ${post.author.name} on Pitchers`;
  const shareSummary = post.content.length > 120 ? `${post.content.slice(0, 115)}...` : post.content;
  const trimmedComment = shareComment.trim();
  const baseShareText = post.title
    ? `${post.title} — "${shareSummary}" on Pitchers`
    : `"${shareSummary}" — @${post.author.handle} on Pitchers`;
  const fullShareText = trimmedComment
    ? `${trimmedComment}\n\n${baseShareText}`
    : baseShareText;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(fullShareText);
  const encodedTitle = encodeURIComponent(shareTitle);

  // Social Sharing Links
  const socialPlatforms = [
    {
      id: 'x',
      name: 'X (Twitter)',
      color: 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
      url: `https://x.com/intent/post?text=${encodedText}&url=${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      color: 'bg-[#0A66C2] text-white hover:bg-[#084e96]',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      ),
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      color: 'bg-[#25D366] text-white hover:bg-[#1ebe5d]',
      url: `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      ),
    },
    {
      id: 'telegram',
      name: 'Telegram',
      color: 'bg-[#229ED9] text-white hover:bg-[#1b80b0]',
      url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.458c.538-.196 1.006.128.832.941z" />
        </svg>
      ),
    },
    {
      id: 'reddit',
      name: 'Reddit',
      color: 'bg-[#FF4500] text-white hover:bg-[#e03d00]',
      url: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm4.5 8c-.662 0-1.226.425-1.433 1.02-.99-.54-2.2-.89-3.535-.92l.745-3.504 2.43.513c.047.545.503.971 1.063.971.593 0 1.07-.482 1.07-1.08s-.477-1.08-1.07-1.08c-.463 0-.853.298-1.003.714l-2.735-.578c-.08-.017-.162.008-.221.063-.06.056-.09.135-.08.215l.848 3.993c-1.378.025-2.63.38-3.649.93-.207-.59-.769-1.01-1.43-1.01-1.378 0-1.75 1.94-.48 2.53-.024.18-.04.36-.04.55 0 2.68 3.14 4.86 7 4.86s7-2.18 7-4.86c0-.19-.016-.37-.04-.55 1.27-.59.898-2.53-.48-2.53zm-6.5 3c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1zm4.5 4.5c-1.078 0-2.103-.393-2.904-1.096-.134-.117-.145-.318-.028-.452.117-.134.318-.145.452-.028.675.59 1.554.926 2.48.926.927 0 1.805-.336 2.48-.926.134-.117.335-.106.452.028.117.134.106.335-.028.452-.801.703-1.826 1.096-2.904 1.096zm-.5-2.5c-.552 0-1-.448-1-1s.448-1 1-1 1 .448 1 1-.448 1-1 1z" />
        </svg>
      ),
    },
    {
      id: 'facebook',
      name: 'Facebook',
      color: 'bg-[#1877F2] text-white hover:bg-[#1464cc]',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      id: 'threads',
      name: 'Threads',
      color: 'bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
      url: `https://threads.net/intent/post?text=${encodedText}%20${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12.186 24c-3.535 0-6.33-1.127-8.309-3.348C1.898 18.431 1 15.342 1 11.472 1 7.643 1.91 4.57 3.708 2.342 5.506.114 8.01 0 11.144 0c3.21 0 5.753 1.155 7.56 3.432 1.808 2.277 2.67 5.394 2.562 9.264h-3.41c.094-2.83-.497-5.06-1.774-6.69-1.276-1.63-3.037-2.444-5.283-2.444-2.187 0-3.92.838-5.197 2.514C4.325 7.752 3.686 10.15 3.686 13.25c0 3.1.639 5.5 1.916 7.198 1.277 1.698 3.01 2.548 5.197 2.548 2.246 0 4.007-.814 5.283-2.443 1.277-1.63 1.868-3.86 1.774-6.69h3.41c.108 3.87-.754 6.987-2.562 9.264-1.807 2.277-4.35 3.432-7.56 3.432z" />
        </svg>
      ),
    },
    {
      id: 'bluesky',
      name: 'Bluesky',
      color: 'bg-[#0285FF] text-white hover:bg-[#0072db]',
      url: `https://bsky.app/intent/compose?text=${encodedText}%20${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.032-.276.067-.415.105-3.858 1.063-7.29 3.83-4.148 8.76 3.13 4.912 7.72 1.34 9.141-.476 1.42 1.816 6.01 5.388 9.14 .476 3.143-4.93-.29-7.697-4.147-8.76-.14-.038-.277-.073-.415-.105.14.017.279.036.415.056 2.67.296 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.479 0-.687-.139-1.86-.902-2.203-.659-.299-1.664-.621-4.3 1.24C16.046 4.747 13.087 8.686 12 10.8z" />
        </svg>
      ),
    },
    {
      id: 'pinterest',
      name: 'Pinterest',
      color: 'bg-[#E60023] text-white hover:bg-[#c5001e]',
      url: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.291 1.199-.33 1.365-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.627 0 12-5.373 12-12 0-6.627-5.373-12-12-12z" />
        </svg>
      ),
    },
    {
      id: 'hackernews',
      name: 'Hacker News',
      color: 'bg-[#FF6600] text-white hover:bg-[#e05900]',
      url: `https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M0 0v24h24v-24h-24zm12.568 13.916v5.084h-1.896v-5.084l-3.664-6.916h2.158l2.457 4.957 2.457-4.957h2.152l-3.664 6.916z" />
        </svg>
      ),
    },
    {
      id: 'tumblr',
      name: 'Tumblr',
      color: 'bg-[#36465D] text-white hover:bg-[#2b394c]',
      url: `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${encodedUrl}&caption=${encodedText}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M14.563 24c-5.093 0-7.031-2.544-7.031-6.899v-7.142h-3.032v-3.702c3.272-1.041 4.565-3.722 4.793-6.257h3.701v6.069h4.524v3.89h-4.524v6.624c0 1.954.767 2.822 2.348 2.822h2.247v4.595h-3.026z" />
        </svg>
      ),
    },
    {
      id: 'email',
      name: 'Email',
      color: 'bg-neutral-700 text-white hover:bg-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700',
      url: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0A${encodedUrl}`,
      icon: <Mail className="w-4 h-4" />,
    },
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    if (onToast) onToast('Link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopyEmbed = () => {
    const embedCode = `<iframe src="${shareUrl}" width="500" height="300" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    if (onToast) onToast('Embed code copied to clipboard!');
    setTimeout(() => setCopiedEmbed(false), 2200);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: fullShareText,
          url: shareUrl,
        });
        if (onToast) onToast('Shared successfully!');
      } catch {
        // User cancelled share
      }
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                {modalTitle}
              </h3>
              <p className="text-[11px] text-neutral-400">{modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Post Preview Snippet Card */}
        <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800 text-xs space-y-2">
          <div className="flex items-center gap-2.5">
            <Avatar src={post.author.avatar} name={post.author.name} size="xs" />
            <div className="min-w-0">
              <span className="font-semibold text-neutral-900 dark:text-white truncate">
                {post.author.name}
              </span>
              <span className="text-neutral-400 ml-1">@{post.author.handle}</span>
            </div>
          </div>
          {post.title && (
            <p className="font-bold text-neutral-900 dark:text-white text-[13px] leading-snug">
              {post.title}
            </p>
          )}
          <p className="text-neutral-700 dark:text-neutral-300 line-clamp-2 leading-relaxed text-[12px]">
            {post.content}
          </p>
        </div>

        {/* Optional Comment Box */}
        {showCommentBox && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="share-modal-comment"
                className="text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Add a comment <span className="font-normal text-neutral-400">(optional)</span>
              </label>
              <span className="text-[10px] text-neutral-400 tabular-nums">
                {shareComment.length}/280
              </span>
            </div>
            <textarea
              id="share-modal-comment"
              rows={2}
              maxLength={280}
              value={shareComment}
              onChange={(e) => setShareComment(e.target.value)}
              placeholder={commentPlaceholder}
              className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-2xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] focus:border-[#FFC928] resize-none leading-relaxed"
            />
          </div>
        )}

        {/* Social Media Sharing Section */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>Share to Social Media</span>
          </label>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {socialPlatforms.map((platform) => (
              <a
                key={platform.id}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Share on ${platform.name}`}
                className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl transition-all shadow-2xs hover:scale-105 active:scale-95 cursor-pointer ${platform.color}`}
              >
                {platform.icon}
                <span className="text-[10px] font-semibold truncate max-w-full">
                  {platform.name.split(' ')[0]}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Copy Link Input Bar */}
        <div className="space-y-1.5 pt-1">
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {linkLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-700 dark:text-neutral-200 select-all focus:outline-none focus:ring-1 focus:ring-[#FFC928] truncate"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FFC928] text-neutral-950 hover:bg-[#F0BC1F] transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shadow-xs shrink-0"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* Pitchers In-App Actions */}
        <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 space-y-2">
          {onShareToMessages && (
            <button
              type="button"
              onClick={() => {
                onShareToMessages(post, trimmedComment || undefined);
                onClose();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#FFC928]" />
                <span>Send as Direct Message</span>
              </span>
              <Send className="w-3.5 h-3.5 text-neutral-400" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            {onRepost && (
              <button
                type="button"
                onClick={() => {
                  onRepost(post.id, trimmedComment || undefined);
                  onClose();
                }}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
              >
                <Repeat2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>{trimmedComment ? `${repostLabel} with Comment` : repostLabel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyEmbed}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
            >
              {copiedEmbed ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Code2 className="w-3.5 h-3.5 text-neutral-400" />}
              <span>{copiedEmbed ? 'Embed Copied!' : 'Embed Code'}</span>
            </button>
          </div>

          {/* Web Share API fallback if supported */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full py-1.5 text-center text-[11px] font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            >
              More System Share Options...
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
