import React, { useState, useRef, useEffect } from 'react';
import { 
  Heart, 
  MessageSquare, 
  Repeat2, 
  Bookmark, 
  Share2, 
  MoreHorizontal, 
  Send, 
  Check, 
  Eye, 
  CornerDownRight, 
  Flag, 
  UserX, 
  Link,
  Briefcase,
  Calendar,
  BarChart2,
  Clock,
  MapPin,
  CheckCircle2,
  DollarSign,
  Code2,
  Download,
  Copy,
  Sparkles,
  Trash2,
  Reply,
  AtSign,
  X,
  Image as ImageIcon,
  ZoomIn,
  Maximize2,
  ArrowRight
} from 'lucide-react';
import { Post, User, Comment, CommentReply, RepostSnapshot } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';
import { ReportPostModal } from './ReportPostModal';
import { getPollTimeStatus } from '../../utils/pollUtils';

interface PostCardProps {
  post: Post;
  currentUser: User;
  onLike: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onRepost: (postId: string) => void;
  onAddComment: (postId: string, text: string, replyToCommentId?: string, replyToUser?: string, imageUrl?: string) => void;
  onShare: (post: Post) => void;
  onDelete?: (postId: string) => void;
  onAuthorClick?: (user: User) => void;
  onHashtagClick?: (tag: string) => void;
  onOpenJob?: (source: Post | RepostSnapshot) => void;
  onOpenEvent?: (source: Post | RepostSnapshot) => void;
  onToast?: (msg: string) => void;
  availableUsers?: User[];
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUser,
  onLike,
  onBookmark,
  onRepost,
  onAddComment,
  onShare,
  onDelete,
  onAuthorClick,
  onHashtagClick,
  onOpenJob,
  onOpenEvent,
  onToast,
  availableUsers,
}) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [showFloatPlusOne, setShowFloatPlusOne] = useState(false);
  const [showImageHeart, setShowImageHeart] = useState(false);
  const [commentLikes, setCommentLikes] = useState<Record<string, { count: number; isLiked: boolean }>>({});
  
  // Reply states
  const [activeReplyCommentId, setActiveReplyCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyTargetUser, setReplyTargetUser] = useState<string | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [replyLikes, setReplyLikes] = useState<Record<string, { count: number; isLiked: boolean }>>({});

  // Mention states
  const [mentionTarget, setMentionTarget] = useState<'main' | 'reply' | null>(null);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionCursorPos, setMentionCursorPos] = useState(0);
  const [selectedMentionIdx, setSelectedMentionIdx] = useState(0);

  const mainCommentInputRef = useRef<HTMLInputElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);

  // Comment & Reply image attachment states
  const [commentImage, setCommentImage] = useState<string | null>(null);
  const commentImageInputRef = useRef<HTMLInputElement>(null);
  const [replyImage, setReplyImage] = useState<string | null>(null);
  const replyImageInputRef = useRef<HTMLInputElement>(null);

  // Full-view image lightbox state
  const [fullViewImage, setFullViewImage] = useState<{ url: string; title?: string; authorName?: string } | null>(null);
  const [votedOptionId, setVotedOptionId] = useState<string | null>(post.poll?.userVotedOptionId || null);
  const [pollVotes, setPollVotes] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    post.poll?.options.forEach((opt) => {
      map[opt.id] = opt.votes;
    });
    return map;
  });
  const [isEventRsvpd, setIsEventRsvpd] = useState<boolean>(post.eventData?.isAttending || false);
  const [isCodeCopied, setIsCodeCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isFollowingAuthor, setIsFollowingAuthor] = useState<boolean>(Boolean(post.author.isFollowing));
  const menuRef = useRef<HTMLDivElement>(null);

  const isOwner = Boolean(
    post.author.id === currentUser.id ||
    post.author.handle === currentUser.handle ||
    post.author.isCurrentUser
  );

  const renderFormattedContent = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('#')) {
        const tag = part.slice(1);
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onHashtagClick?.(tag);
            }}
            className="text-[#D97706] dark:text-amber-500 font-medium hover:underline cursor-pointer"
          >
            {part}
          </button>
        );
      }
      return part;
    });
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setIsCodeCopied(true);
    if (onToast) onToast('Code snippet copied to clipboard!');
    setTimeout(() => setIsCodeCopied(false), 2000);
  };

  const handleVotePoll = (optionId: string) => {
    const status = getPollTimeStatus(post.poll?.endsAt, post.poll?.durationLabel);
    if (votedOptionId || status?.isExpired) return;
    setVotedOptionId(optionId);
    setPollVotes((prev) => ({
      ...prev,
      [optionId]: (prev[optionId] || 0) + 1,
    }));
    if (onToast) {
      onToast('Your vote has been recorded!');
    }
  };

  const handleToggleEventRsvp = () => {
    const next = !isEventRsvpd;
    setIsEventRsvpd(next);
    if (onToast) {
      onToast(next ? 'RSVP confirmed for this pitch event!' : 'RSVP cancelled');
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullViewImage) {
        setFullViewImage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullViewImage]);

  const handleLikeClick = () => {
    const willBeLiked = !post.isLiked;
    setIsLiking(true);

    if (willBeLiked) {
      setShowBurst(true);
      setShowFloatPlusOne(true);
      setTimeout(() => setShowBurst(false), 550);
      setTimeout(() => setShowFloatPlusOne(false), 750);
      setTimeout(() => setIsLiking(false), 550);
    } else {
      setTimeout(() => setIsLiking(false), 250);
    }

    onLike(post.id);
  };

  const handleMediaDoubleClick = () => {
    if (!post.isLiked) {
      handleLikeClick();
    }
    setShowImageHeart(true);
    setTimeout(() => setShowImageHeart(false), 800);
  };

  // Candidate users for mentions
  const candidateUsers: User[] = React.useMemo(() => {
    const pool = availableUsers || Object.values(MOCK_USERS);
    const map = new Map<string, User>();
    pool.forEach(u => map.set(u.id, u));
    map.set(post.author.id, post.author);
    post.comments.forEach(c => {
      map.set(c.author.id, c.author);
      c.replies?.forEach(r => map.set(r.author.id, r.author));
    });
    return Array.from(map.values());
  }, [availableUsers, post]);

  const matchingUsers = React.useMemo(() => {
    if (mentionTarget === null) return [];
    if (!mentionQuery) return candidateUsers.slice(0, 5);
    const q = mentionQuery.toLowerCase();
    return candidateUsers
      .filter(u => 
        u.name.toLowerCase().includes(q) || 
        u.handle.toLowerCase().includes(q) ||
        (u.company && u.company.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [candidateUsers, mentionTarget, mentionQuery]);

  const handleCommentLikeToggle = (commentId: string, initialLikes: number) => {
    setCommentLikes((prev) => {
      const current = prev[commentId] || { count: initialLikes, isLiked: false };
      const nextLiked = !current.isLiked;
      return {
        ...prev,
        [commentId]: {
          count: nextLiked ? current.count + 1 : Math.max(0, current.count - 1),
          isLiked: nextLiked,
        },
      };
    });
  };

  const handleReplyLikeToggle = (replyId: string, initialLikes: number) => {
    setReplyLikes((prev) => {
      const current = prev[replyId] || { count: initialLikes, isLiked: false };
      const nextLiked = !current.isLiked;
      return {
        ...prev,
        [replyId]: {
          count: nextLiked ? current.count + 1 : Math.max(0, current.count - 1),
          isLiked: nextLiked,
        },
      };
    });
  };

  const handleStartReply = (comment: Comment, replyTargetName?: string) => {
    const target = replyTargetName || comment.author.name;
    setActiveReplyCommentId(comment.id);
    setReplyTargetUser(target);
    setReplyText(`@${target} `);
    setExpandedReplies(prev => ({ ...prev, [comment.id]: true }));
    setTimeout(() => {
      replyInputRef.current?.focus();
    }, 50);
  };

  const handleCommentImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        if (onToast) onToast('Image exceeds 10MB limit');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCommentImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReplyImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        if (onToast) onToast('Image exceeds 10MB limit');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setReplyImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReplySubmit = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (!replyText.trim() && !replyImage) return;
    onAddComment(post.id, replyText.trim(), commentId, replyTargetUser || undefined, replyImage || undefined);
    setReplyText('');
    setReplyImage(null);
    if (replyImageInputRef.current) replyImageInputRef.current.value = '';
    setActiveReplyCommentId(null);
    setReplyTargetUser(null);
    setMentionTarget(null);
    setExpandedReplies(prev => ({ ...prev, [commentId]: true }));
  };

  const toggleRepliesCollapse = (commentId: string) => {
    setExpandedReplies(prev => ({
      ...prev,
      [commentId]: prev[commentId] === false ? true : false,
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'main' | 'reply') => {
    const val = e.target.value;
    const pos = e.target.selectionStart || val.length;

    if (target === 'main') {
      setCommentText(val);
    } else {
      setReplyText(val);
    }

    const textBeforeCursor = val.slice(0, pos);
    const match = textBeforeCursor.match(/(?:^|\s)@([a-zA-Z0-9_\.]*)$/);
    if (match) {
      setMentionTarget(target);
      setMentionQuery(match[1]);
      setMentionCursorPos(pos);
      setSelectedMentionIdx(0);
    } else {
      setMentionTarget(null);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, target: 'main' | 'reply') => {
    if (mentionTarget === target && matchingUsers.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedMentionIdx((prev) => (prev + 1) % matchingUsers.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedMentionIdx((prev) => (prev - 1 + matchingUsers.length) % matchingUsers.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        handleSelectMention(matchingUsers[selectedMentionIdx] || matchingUsers[0]);
        return;
      }
      if (e.key === 'Escape') {
        setMentionTarget(null);
        return;
      }
    }
  };

  const handleSelectMention = (user: User) => {
    const currentText = mentionTarget === 'main' ? commentText : replyText;
    const textBeforeCursor = currentText.slice(0, mentionCursorPos);
    const textAfterCursor = currentText.slice(mentionCursorPos);

    const atIndex = textBeforeCursor.lastIndexOf('@');
    if (atIndex !== -1) {
      const newTextBefore = textBeforeCursor.slice(0, atIndex) + `@${user.name} `;
      const updated = newTextBefore + textAfterCursor;
      if (mentionTarget === 'main') {
        setCommentText(updated);
        setTimeout(() => {
          if (mainCommentInputRef.current) {
            mainCommentInputRef.current.focus();
            const newPos = newTextBefore.length;
            mainCommentInputRef.current.setSelectionRange(newPos, newPos);
          }
        }, 0);
      } else {
        setReplyText(updated);
        setTimeout(() => {
          if (replyInputRef.current) {
            replyInputRef.current.focus();
            const newPos = newTextBefore.length;
            replyInputRef.current.setSelectionRange(newPos, newPos);
          }
        }, 0);
      }
    }
    setMentionTarget(null);
  };

  const renderCommentContent = (text: string) => {
    const parts = text.split(/(@[a-zA-Z0-9_\.]+(?:\s[a-zA-Z0-9_\.]+)?|#[a-zA-Z0-9_]+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        const cleanName = part.slice(1).trim();
        const matchedUser = candidateUsers.find(
          u => u.name.toLowerCase() === cleanName.toLowerCase() ||
               u.handle.toLowerCase() === cleanName.toLowerCase() ||
               cleanName.toLowerCase().startsWith(u.name.toLowerCase())
        );
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (matchedUser && onAuthorClick) {
                onAuthorClick(matchedUser);
              } else if (onToast) {
                onToast(`Viewing profile of ${part}`);
              }
            }}
            className="inline-flex items-center text-[#B87A00] dark:text-[#FFC928] font-bold hover:underline cursor-pointer bg-[#FFC928]/10 dark:bg-[#FFC928]/15 px-1 py-0.2 rounded transition-colors"
          >
            {part}
          </button>
        );
      }
      if (part.startsWith('#')) {
        const tag = part.slice(1);
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onHashtagClick?.(tag);
            }}
            className="text-[#D97706] dark:text-amber-500 font-medium hover:underline cursor-pointer"
          >
            {part}
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() && !commentImage) return;
    onAddComment(post.id, commentText.trim(), undefined, undefined, commentImage || undefined);
    setCommentText('');
    setCommentImage(null);
    if (commentImageInputRef.current) commentImageInputRef.current.value = '';
    setMentionTarget(null);
    setShowComments(true);
  };

  // Text length check for "Read more"
  const isLongText = post.content.length > 280;
  const displayContent = isExpanded || !isLongText 
    ? post.content 
    : post.content.slice(0, 260) + '...';

  return (
    <article id={`post-${post.id}`} className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors">
      
      {/* Repost Indicator Header */}
      {post.repostedPost && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mb-2.5 pb-2 border-b border-slate-100 dark:border-neutral-800/80">
          <Repeat2 className="w-3.5 h-3.5" />
          <span>
            {post.author.id === currentUser.id ? 'You' : post.author.name}{' '}
            {post.repostType === 'quote' ? 'reposted with thoughts' : 'reposted'}
          </span>
        </div>
      )}

      {/* Top Author Row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <button
          onClick={() => onAuthorClick?.(post.author)}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <Avatar src={post.author.avatar} name={post.author.name} size="md" className="w-10 h-10 rounded-full object-cover shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-sm text-neutral-900 dark:text-white group-hover:underline">
                {post.author.name}
              </span>
              {(post.author.isVerified || post.author.name === 'Sophie Clarke') && (
                <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shrink-0" title="Verified Creator">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
              <span className="text-xs text-neutral-400 dark:text-neutral-500" aria-hidden="true">·</span>
              <time className="text-xs text-neutral-400 tabular-nums">
                {post.createdAt}
              </time>
              {post.isHiring && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300">
                  Hiring
                </span>
              )}
            </div>
            {post.author.role && (
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                {post.author.role} {post.author.company && !post.author.role.includes(post.author.company) ? `at ${post.author.company}` : ''}
              </p>
            )}
          </div>
        </button>

        {/* Top Right: Follow Button + Options Menu */}
        <div className="flex items-center gap-2" ref={menuRef}>
          {!isOwner && (
            <button
              type="button"
              onClick={() => {
                setIsFollowingAuthor(!isFollowingAuthor);
                if (onToast) onToast(!isFollowingAuthor ? `Followed @${post.author.handle}` : `Unfollowed @${post.author.handle}`);
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isFollowingAuthor
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                  : 'border border-gray-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800'
              }`}
            >
              {isFollowingAuthor ? 'Following' : 'Follow'}
            </button>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              aria-label="Post actions"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-xl shadow-lg p-1.5 z-20 text-xs">
              <button
                type="button"
                onClick={() => {
                  onBookmark(post.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{post.isBookmarked ? 'Remove Bookmark' : 'Save Pitch'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/#post-${post.id}`);
                  if (onToast) onToast('Link copied to clipboard!');
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left cursor-pointer"
              >
                <Link className="w-3.5 h-3.5" />
                <span>Copy link</span>
              </button>

              {isOwner ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-left font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  <span>Deal Post</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (onToast) onToast(`Muted posts from @${post.author.handle}`);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left cursor-pointer"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Mute @{post.author.handle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowReportModal(true);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report post</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>

      {/* Editorial / Article Title & Tag Header if applicable */}
      {post.title && (
        <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white mb-1.5 leading-snug tracking-tight">
          {post.title}
        </h3>
      )}

      {post.categoryTag && (
        <div className="text-xs font-medium text-[#B87A00] dark:text-[#FFC928] mb-2.5">
          {post.categoryTag}
        </div>
      )}

      {/* Post Text Content */}
      <div className="text-neutral-800 dark:text-neutral-200 text-[13.5px] leading-relaxed mb-3.5 space-y-2 whitespace-pre-line">
        <p>{renderFormattedContent(displayContent)}</p>
        {isLongText && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
          >
            {isExpanded ? 'Read less' : 'Read more'}
          </button>
        )}
      </div>

      {/* POLL ATTACHMENT */}
      {post.poll && (
        <div className="mb-4 p-4 rounded-2xl border border-slate-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 space-y-3">
          {(() => {
            const total = Math.max(1, Object.values(pollVotes).reduce((a, b) => a + b, 0));
            const totalCount = Object.values(pollVotes).reduce((a, b) => a + b, 0);
            const timeStatus = getPollTimeStatus(post.poll.endsAt, post.poll.durationLabel);
            const isExpired = Boolean(timeStatus?.isExpired);
            const showResults = Boolean(votedOptionId) || isExpired;
            return (
              <>
                <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                  <span className="flex items-center gap-1.5 font-semibold text-[#B87A00] dark:text-[#FFC928]">
                    <BarChart2 className="w-3.5 h-3.5" />
                    <span>Community Poll</span>
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {timeStatus && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isExpired ? 'text-red-500 dark:text-red-400' : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{timeStatus.label}</span>
                      </span>
                    )}
                    {timeStatus && <span className="text-neutral-300 dark:text-neutral-700">·</span>}
                    <span className="tabular-nums">{totalCount} votes</span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                  {post.poll.question}
                </h4>

                <div className="space-y-2 pt-1">
                  {post.poll.options.map((option) => {
                    const votes = pollVotes[option.id] || 0;
                    const percent = Math.round((votes / total) * 100);
                    const isSelected = votedOptionId === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleVotePoll(option.id)}
                        disabled={showResults}
                        className={`relative w-full text-left p-3 rounded-xl border text-xs transition-all overflow-hidden ${
                          isSelected
                            ? 'border-[#FFC928] bg-[#FFC928]/10'
                            : 'border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#12161D] hover:border-neutral-400'
                        } ${showResults ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        {/* Progress bar fill if voted or ended */}
                        {showResults && (
                          <div
                            className="absolute inset-y-0 left-0 bg-[#FFC928]/25 dark:bg-[#FFC928]/20 transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        )}

                        <div className="relative flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                isSelected ? 'border-[#FFC928] bg-[#FFC928]' : 'border-neutral-400'
                              }`}
                            >
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-neutral-950" />}
                            </span>
                            <span className="font-semibold text-neutral-900 dark:text-white">
                              {option.text}
                            </span>
                          </div>

                          {showResults && (
                            <span className="font-bold text-neutral-600 dark:text-neutral-300 tabular-nums">
                              {percent}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* JOB ATTACHMENT */}
      {post.jobData && (
        <div className="mb-4 p-4 rounded-2xl border border-slate-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <Briefcase className="w-3 h-3" />
                <span>Open Hiring Pitch</span>
              </span>
              <h4 className="text-base font-bold text-neutral-900 dark:text-white mt-1">
                {post.jobData.title}
              </h4>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                {post.jobData.company} · {post.jobData.location}
              </p>
            </div>
            {post.jobData.salary && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-[#FFC928]/20 text-neutral-950 dark:text-[#FFC928] shrink-0">
                {post.jobData.salary}
              </span>
            )}
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-200/60 dark:border-neutral-800 text-xs">
            <span className="text-neutral-500">Employment: <strong>{post.jobData.type}</strong></span>
            <button
              onClick={() => onToast?.('Direct application form opened')}
              className="px-3 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold hover:opacity-90 transition-opacity"
            >
              Apply Role
            </button>
          </div>
        </div>
      )}

      {/* EVENT ATTACHMENT */}
      {post.eventData && (
        <div className="mb-4 p-4 rounded-2xl border border-slate-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 space-y-3">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="flex items-center gap-1.5 font-semibold text-[#B87A00] dark:text-[#FFC928]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Pitch Session & Roundtable</span>
            </span>
            <span>{post.eventData.isVirtual ? '🌐 Virtual stream' : '📍 In-person'}</span>
          </div>

          <h4 className="text-base font-bold text-neutral-900 dark:text-white">
            {post.eventData.title}
          </h4>

          <div className="grid grid-cols-2 gap-2 text-xs text-neutral-600 dark:text-neutral-300 pt-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-neutral-400" />
              <span>{post.eventData.date} · {post.eventData.time}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span className="truncate">{post.eventData.location}</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-200/60 dark:border-neutral-800 text-xs">
            <span className="text-neutral-500">
              {(post.eventData.attendeesCount || 1) + (isEventRsvpd ? 1 : 0)} Attending
            </span>
            <button
              onClick={handleToggleEventRsvp}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                isEventRsvpd
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                  : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs'
              }`}
            >
              {isEventRsvpd ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>RSVP'd</span>
                </>
              ) : (
                <span>Join Event</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* CODE DEMO ATTACHMENT */}
      {post.codeData && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-slate-200 dark:border-neutral-800 bg-[#0C1017] text-neutral-100">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#121824] border-b border-neutral-800 text-xs">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-teal-400" />
              <span className="font-mono text-neutral-300 font-semibold">{post.codeData.filename || 'snippet.ts'}</span>
              <span className="px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 font-mono text-[10px]">
                {post.codeData.language}
              </span>
            </div>
            <button
              onClick={() => handleCopyCode(post.codeData?.code || '')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer text-xs"
              title="Copy code snippet"
            >
              {isCodeCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs overflow-x-auto text-emerald-300 leading-relaxed bg-[#0C1017]">
            <code>{post.codeData.code}</code>
          </pre>
        </div>
      )}

      {/* Media Attachment (Photo / Video) with Double-Click / Double-Tap to Like */}
      {post.mediaUrl && (
        <div
          onDoubleClick={handleMediaDoubleClick}
          className="relative mb-4 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-slate-200/80 dark:border-neutral-800 cursor-pointer select-none group"
          title="Double click to like"
        >
          {post.mediaType === 'video' ||
          post.mediaUrl.match(/\.(mp4|webm|mov|ogg)($|\?)/i) ||
          post.mediaUrl.startsWith('data:video/') ||
          post.mediaUrl.startsWith('blob:') ? (
            <video
              src={post.mediaUrl}
              controls
              playsInline
              preload="metadata"
              className="w-full max-h-[520px] bg-black rounded-xl object-contain"
            />
          ) : (
            <img
              src={post.mediaUrl}
              alt="Post media"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full max-h-[520px] object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
          )}

          {/* Double-click big heart overlay animation */}
          {showImageHeart && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <div className="p-4 rounded-full bg-black/40 backdrop-blur-xs animate-image-heart shadow-2xl">
                <Heart className="w-16 h-16 fill-rose-500 text-rose-500 drop-shadow-[0_4px_12px_rgba(244,63,94,0.6)]" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Embedded Original Post (for Reposts / Quote Reposts) */}
      {post.repostedPost && (() => {
        const repost = post.repostedPost;
        const canOpenJob = Boolean(repost.jobData && onOpenJob);
        const canOpenEvent = Boolean(repost.eventData && onOpenEvent);
        const isClickableRepost = canOpenJob || canOpenEvent;

        const handleOpenRepostTarget = () => {
          if (canOpenJob) {
            onOpenJob?.(repost);
          } else if (canOpenEvent) {
            onOpenEvent?.(repost);
          }
        };

        return (
          <div
            role={isClickableRepost ? 'button' : undefined}
            tabIndex={isClickableRepost ? 0 : undefined}
            onClick={isClickableRepost ? handleOpenRepostTarget : undefined}
            onKeyDown={
              isClickableRepost
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenRepostTarget();
                    }
                  }
                : undefined
            }
            className={`mb-4 rounded-2xl border border-slate-200/90 dark:border-neutral-700/80 bg-neutral-50/60 dark:bg-neutral-900/50 p-4 space-y-2.5 transition-all ${
              isClickableRepost
                ? 'cursor-pointer hover:border-[#FFC928] dark:hover:border-[#FFC928]/70 hover:bg-amber-50/30 dark:hover:bg-neutral-800/60 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/60 group/repost'
                : ''
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAuthorClick?.(repost.author);
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer w-full"
            >
              <Avatar
                src={repost.author.avatar}
                name={repost.author.name}
                size="sm"
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs sm:text-[13px] text-neutral-900 dark:text-white group-hover:underline truncate">
                    {repost.author.name}
                  </span>
                  {repost.author.isVerified && (
                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shrink-0">
                      <Check className="w-2 h-2 stroke-[3]" />
                    </span>
                  )}
                  <span className="text-[11px] text-neutral-400">·</span>
                  <span className="text-[11px] text-neutral-400 tabular-nums">
                    {repost.createdAt}
                  </span>
                </div>
                {repost.author.role && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                    {repost.author.role}
                  </p>
                )}
              </div>
            </button>

            {repost.title && (
              <h4
                className={`font-bold text-sm sm:text-[15px] text-neutral-900 dark:text-white leading-snug ${
                  isClickableRepost ? 'group-hover/repost:text-[#B87A00] dark:group-hover/repost:text-[#FFC928] transition-colors' : ''
                }`}
              >
                {repost.title}
              </h4>
            )}

            {repost.categoryTag && (
              <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                {repost.categoryTag}
              </span>
            )}

            <p className="text-xs sm:text-[13px] text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
              {repost.content}
            </p>

            {repost.jobData && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 group-hover/repost:border-[#FFC928]/80 transition-colors">
                <div className="flex items-center gap-2 min-w-0 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  <Briefcase className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928] shrink-0" />
                  <span className="truncate">
                    {repost.jobData.title} · {repost.jobData.company}
                  </span>
                </div>
                {canOpenJob && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B87A00] dark:text-[#FFC928] shrink-0">
                    <span>View job</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover/repost:translate-x-0.5" />
                  </span>
                )}
              </div>
            )}

            {repost.eventData && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 group-hover/repost:border-[#FFC928]/80 transition-colors">
                <div className="flex items-center gap-2 min-w-0 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  <Calendar className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928] shrink-0" />
                  <span className="truncate">
                    {repost.eventData.date} · {repost.eventData.location}
                  </span>
                </div>
                {canOpenEvent && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B87A00] dark:text-[#FFC928] shrink-0">
                    <span>View event</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover/repost:translate-x-0.5" />
                  </span>
                )}
              </div>
            )}

            {repost.codeData && (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-neutral-800 bg-[#0C1017]">
                <div className="px-3 py-1.5 bg-[#161B22] border-b border-neutral-800 flex items-center gap-1.5 text-[11px] font-mono text-neutral-300">
                  <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{repost.codeData.filename || repost.codeData.language}</span>
                </div>
                <pre className="p-3 font-mono text-[11px] overflow-x-auto text-emerald-300 leading-relaxed max-h-40">
                  <code>{repost.codeData.code}</code>
                </pre>
              </div>
            )}

            {repost.mediaUrl && (
              repost.mediaType === 'video' ||
              repost.mediaUrl.match(/\.(mp4|webm|mov|ogg)($|\?)/i) ? (
                <video
                  src={repost.mediaUrl}
                  controls
                  playsInline
                  preload="metadata"
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-h-80 bg-black rounded-xl object-contain"
                />
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-200/80 dark:border-neutral-800">
                  <img
                    src={repost.mediaUrl}
                    alt="Reposted media"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full max-h-80 object-cover"
                  />
                </div>
              )
            )}
          </div>
        );
      })()}

      {/* Views count info if present */}
      {post.views && (
        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 dark:text-neutral-500 mb-3 pb-2 border-b border-slate-100 dark:border-neutral-800/80">
          <Eye className="w-3.5 h-3.5" />
          <span className="tabular-nums">{post.views.toLocaleString()}</span>
          <span>impressions</span>
        </div>
      )}

      {/* Interaction Bar */}
      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 pt-1 text-xs select-none">
        <div className="flex items-center gap-5 sm:gap-6">
        {/* Animated Like Action */}
        <div className="relative inline-flex items-center">
          <button
            onClick={handleLikeClick}
            className={`relative group flex items-center gap-1.5 py-1 px-2 rounded-lg transition-all active:scale-90 ${
              post.isLiked
                ? 'text-rose-500 font-semibold'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/20'
            }`}
            aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
          >
            {/* Ring burst effect */}
            {showBurst && (
              <span className="absolute inset-0 m-auto w-4 h-4 rounded-full border-2 border-rose-400 dark:border-rose-500 animate-heart-ring pointer-events-none" />
            )}

            {/* Particle sparkles effect */}
            {showBurst && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="absolute w-1.5 h-1.5 rounded-full bg-rose-500 animate-particle-0" />
                <span className="absolute w-1 h-1 rounded-full bg-[#FFC928] animate-particle-1" />
                <span className="absolute w-1.5 h-1.5 rounded-full bg-orange-400 animate-particle-2" />
                <span className="absolute w-1 h-1 rounded-full bg-rose-400 animate-particle-3" />
                <span className="absolute w-1.5 h-1.5 rounded-full bg-[#FFC928] animate-particle-4" />
                <span className="absolute w-1 h-1 rounded-full bg-pink-500 animate-particle-5" />
              </div>
            )}

            {/* Floating +1 label badge */}
            {showFloatPlusOne && (
              <span className="absolute -top-3 left-1 text-[11px] font-bold text-rose-500 pointer-events-none animate-float-badge select-none z-10 drop-shadow-xs">
                +1
              </span>
            )}

            {/* Heart icon with spring bounce */}
            <span className={`inline-flex shrink-0 ${isLiking ? 'animate-heart-bounce' : 'transition-transform duration-200 group-hover:scale-115'}`}>
              <Heart
                className={`w-4 h-4 transition-colors duration-200 ${
                  post.isLiked ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </span>

            <span className="tabular-nums font-medium transition-all duration-200">
              {post.likesCount}
            </span>
          </button>
        </div>

        {/* Comment Action */}
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-1.5 py-1 transition-colors hover:text-neutral-900 dark:hover:text-white cursor-pointer ${
            showComments ? 'text-neutral-900 dark:text-white font-medium' : ''
          }`}
          aria-label="View and post comments"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="tabular-nums font-medium">{post.commentsCount}</span>
        </button>

        {/* Repost Action */}
        <button
          onClick={() => onRepost(post.id)}
          className={`flex items-center gap-1.5 py-1 transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 active:scale-95 cursor-pointer ${
            post.isReposted ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''
          }`}
          aria-label="Repost this pitch"
        >
          <Repeat2 className="w-4 h-4" />
          <span className="tabular-nums font-medium">{post.repostsCount}</span>
        </button>
      </div>

      {/* Right Side: Bookmark & Share */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onBookmark(post.id)}
          className={`p-1.5 rounded-lg transition-all cursor-pointer active:scale-90 ${
            post.isBookmarked
              ? 'text-[#FFC928] hover:bg-[#FFC928]/10'
              : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
          aria-label="Bookmark post"
          title={post.isBookmarked ? 'Saved to bookmarks (click to remove)' : 'Save to bookmarks'}
        >
          <Bookmark className={`w-4 h-4 transition-all duration-200 ${
            post.isBookmarked 
              ? 'fill-[#FFC928] text-[#FFC928] scale-105' 
              : ''
          }`} />
        </button>

        <button
          onClick={() => onShare(post)}
          className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
          aria-label="Share post"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      </div>

      {/* Expandable Comments Section */}
      {showComments && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 space-y-3">
          {/* Main Comment input form with @Mention Autocomplete */}
          <div className="relative">
            {/* Mention Dropdown for Main Comment Input */}
            {mentionTarget === 'main' && matchingUsers.length > 0 && (
              <div className="absolute bottom-full left-0 mb-1 w-full max-w-sm bg-white dark:bg-[#181D24] border border-slate-200 dark:border-neutral-700 rounded-2xl shadow-xl z-30 overflow-hidden py-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
                <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between">
                  <span>Mention someone</span>
                  <span className="text-[9px] lowercase font-normal">use ↑↓ to navigate, enter to pick</span>
                </div>
                {matchingUsers.map((user, idx) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelectMention(user)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      selectedMentionIdx === idx
                        ? 'bg-[#FFC928]/20 text-neutral-950 dark:text-white font-medium'
                        : 'hover:bg-neutral-100 dark:hover:bg-neutral-800/70 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <Avatar src={user.avatar} name={user.name} size="xs" />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-neutral-900 dark:text-white truncate">
                        {user.name}
                      </div>
                      <div className="text-[10px] text-neutral-400 truncate">
                        @{user.handle} {user.role && `· ${user.role}`}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Hidden file input for comment image */}
            <input
              type="file"
              ref={commentImageInputRef}
              accept="image/*"
              onChange={handleCommentImageUpload}
              className="hidden"
            />

            {/* Image attachment preview if selected */}
            {commentImage && (
              <div className="relative inline-block mb-2 rounded-xl overflow-hidden border border-slate-200 dark:border-neutral-700 bg-neutral-900 shadow-sm max-w-[160px] group animate-in fade-in zoom-in-95 duration-150">
                <img src={commentImage} alt="Attachment preview" className="max-h-24 object-cover rounded-xl w-full" />
                <button
                  type="button"
                  onClick={() => {
                    setCommentImage(null);
                    if (commentImageInputRef.current) commentImageInputRef.current.value = '';
                  }}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/75 hover:bg-black text-white cursor-pointer shadow-md transition-all active:scale-95"
                  title="Remove image"
                >
                  <X className="w-3 h-3 text-red-400" />
                </button>
              </div>
            )}

            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
              <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
              <div className="relative flex-1">
                <input
                  ref={mainCommentInputRef}
                  type="text"
                  value={commentText}
                  onChange={(e) => handleInputChange(e, 'main')}
                  onKeyDown={(e) => handleInputKeyDown(e, 'main')}
                  placeholder="Write a thoughtful comment... (Type @ to mention)"
                  className="w-full pl-3 pr-16 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => commentImageInputRef.current?.click()}
                    title="Attach an image to comment"
                    className="p-1 rounded-lg text-neutral-400 hover:text-[#B87A00] dark:hover:text-[#FFC928] hover:bg-neutral-200/50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = commentText + (commentText && !commentText.endsWith(' ') ? ' @' : '@');
                      setCommentText(next);
                      setMentionTarget('main');
                      setMentionQuery('');
                      setMentionCursorPos(next.length);
                      mainCommentInputRef.current?.focus();
                    }}
                    title="Mention someone (@)"
                    className="p-1 rounded-lg text-neutral-400 hover:text-[#B87A00] dark:hover:text-[#FFC928] hover:bg-neutral-200/50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <AtSign className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={!commentText.trim() && !commentImage}
                className="p-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Comment List */}
          <div className="space-y-3 pt-1">
            {post.comments.length > 0 ? (
              post.comments.map((comment) => {
                const commentLikeState = commentLikes[comment.id] || {
                  count: comment.likesCount,
                  isLiked: Boolean(comment.isLiked),
                };
                const hasReplies = comment.replies && comment.replies.length > 0;
                const isRepliesOpen = expandedReplies[comment.id] !== false;

                return (
                  <div key={comment.id} className="space-y-2 text-xs">
                    {/* Main comment card */}
                    <div className="flex items-start gap-2.5">
                      <Avatar src={comment.author.avatar} name={comment.author.name} size="sm" />
                      <div className="flex-1 bg-neutral-50 dark:bg-neutral-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-neutral-800">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-semibold text-neutral-900 dark:text-white">
                            {comment.author.name}
                          </span>
                          <span className="text-[10px] text-neutral-400 tabular-nums">
                            {comment.createdAt}
                          </span>
                        </div>
                        <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-2">
                          {renderCommentContent(comment.content)}
                        </p>
                        
                        {/* Attached Image with click to open full view */}
                        {comment.imageUrl && (
                          <div 
                            onClick={() => setFullViewImage({ 
                              url: comment.imageUrl!, 
                              authorName: comment.author.name,
                              title: `Attached in comment`
                            })}
                            className="mt-2 mb-2 rounded-xl overflow-hidden border border-slate-200/80 dark:border-neutral-700/80 max-w-sm bg-neutral-900/10 cursor-pointer group relative shadow-2xs hover:shadow-md transition-all"
                            title="Click to view full image"
                          >
                            <img
                              src={comment.imageUrl}
                              alt="Comment attachment"
                              loading="lazy"
                              className="w-full max-h-56 object-cover rounded-xl group-hover:scale-[1.01] transition-transform duration-200"
                            />
                            {/* Hover overlay hint */}
                            <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                              <span className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-xs text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg">
                                <ZoomIn className="w-3.5 h-3.5 text-[#FFC928]" />
                                <span>Click for full view</span>
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {/* Action buttons row: Like & Reply */}
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleCommentLikeToggle(comment.id, comment.likesCount)}
                            className={`flex items-center gap-1 text-[11px] font-medium transition-colors hover:text-rose-500 active:scale-90 cursor-pointer ${
                              commentLikeState.isLiked ? 'text-rose-500 font-semibold' : 'text-neutral-400'
                            }`}
                          >
                            <Heart className={`w-3 h-3 ${commentLikeState.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                            <span className="tabular-nums">{commentLikeState.count}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartReply(comment)}
                            className="flex items-center gap-1 text-[11px] font-medium text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <Reply className="w-3 h-3" />
                            <span>Reply</span>
                          </button>

                          {hasReplies && (
                            <button
                              type="button"
                              onClick={() => toggleRepliesCollapse(comment.id)}
                              className="text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline flex items-center gap-1 ml-auto cursor-pointer"
                            >
                              <CornerDownRight className="w-3 h-3" />
                              <span>{comment.replies?.length} {comment.replies?.length === 1 ? 'reply' : 'replies'}</span>
                            </button>
                          )}
                        </div>

                        {/* Threaded Replies List */}
                        {hasReplies && isRepliesOpen && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-neutral-700/60 pl-3 border-l-2 border-[#FFC928]/40 space-y-2">
                            {comment.replies?.map((reply) => {
                              const replyLikeState = replyLikes[reply.id] || {
                                count: reply.likesCount,
                                isLiked: Boolean(reply.isLiked),
                              };
                              return (
                                <div key={reply.id} className="flex items-start gap-2 bg-white/70 dark:bg-neutral-900/60 p-2 rounded-lg border border-slate-200/50 dark:border-neutral-800/80">
                                  <Avatar src={reply.author.avatar} name={reply.author.name} size="xs" className="w-5 h-5 rounded-full shrink-0 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1 mb-0.5">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-semibold text-neutral-900 dark:text-white text-[11px]">
                                          {reply.author.name}
                                        </span>
                                        {reply.replyToUser && (
                                          <span className="text-[10px] text-neutral-400">
                                            replied to <span className="font-medium text-[#B87A00] dark:text-[#FFC928]">@{reply.replyToUser}</span>
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-[9px] text-neutral-400 tabular-nums">
                                        {reply.createdAt}
                                      </span>
                                    </div>
                                    <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed text-[11.5px] mb-1">
                                      {renderCommentContent(reply.content)}
                                    </p>

                                    {/* Attached Reply Image with click to open full view */}
                                    {reply.imageUrl && (
                                      <div 
                                        onClick={() => setFullViewImage({ 
                                          url: reply.imageUrl!, 
                                          authorName: reply.author.name,
                                          title: `Attached in reply`
                                        })}
                                        className="mt-1.5 mb-2 rounded-lg overflow-hidden border border-slate-200/80 dark:border-neutral-700/80 max-w-xs bg-neutral-900/10 cursor-pointer group relative shadow-2xs hover:shadow-md transition-all"
                                        title="Click to view full image"
                                      >
                                        <img
                                          src={reply.imageUrl}
                                          alt="Reply attachment"
                                          loading="lazy"
                                          className="w-full max-h-40 object-cover rounded-lg group-hover:scale-[1.01] transition-transform duration-200"
                                        />
                                        {/* Hover overlay hint */}
                                        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                          <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-xs text-white text-[11px] font-semibold flex items-center gap-1 shadow-lg">
                                            <ZoomIn className="w-3 h-3 text-[#FFC928]" />
                                            <span>Full view</span>
                                          </span>
                                        </div>
                                      </div>
                                    )}

                                    <div className="flex items-center gap-3">
                                      <button
                                        type="button"
                                        onClick={() => handleReplyLikeToggle(reply.id, reply.likesCount)}
                                        className={`flex items-center gap-1 text-[10px] transition-colors hover:text-rose-500 cursor-pointer ${
                                          replyLikeState.isLiked ? 'text-rose-500 font-semibold' : 'text-neutral-400'
                                        }`}
                                      >
                                        <Heart className={`w-2.5 h-2.5 ${replyLikeState.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                                        <span className="tabular-nums">{replyLikeState.count}</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleStartReply(comment, reply.author.name)}
                                        className="flex items-center gap-1 text-[10px] text-neutral-400 hover:text-neutral-700 dark:hover:text-white transition-colors cursor-pointer"
                                      >
                                        <Reply className="w-2.5 h-2.5" />
                                        <span>Reply</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Inline Reply Form */}
                        {activeReplyCommentId === comment.id && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-neutral-700 relative">
                            <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1 px-1">
                              <span>
                                Replying to <strong className="text-[#B87A00] dark:text-[#FFC928]">@{replyTargetUser}</strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveReplyCommentId(null);
                                  setReplyTargetUser(null);
                                  setReplyText('');
                                  setMentionTarget(null);
                                }}
                                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white flex items-center gap-0.5 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>Cancel</span>
                              </button>
                            </div>

                            {/* Inline Reply Mention Dropdown */}
                            {mentionTarget === 'reply' && matchingUsers.length > 0 && (
                              <div className="absolute bottom-full left-0 mb-1 w-full max-w-xs bg-white dark:bg-[#181D24] border border-slate-200 dark:border-neutral-700 rounded-2xl shadow-xl z-30 overflow-hidden py-1 animate-in fade-in duration-100">
                                <div className="px-2.5 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider border-b border-slate-100 dark:border-neutral-800">
                                  Mention user
                                </div>
                                {matchingUsers.map((user, idx) => (
                                  <button
                                    key={user.id}
                                    type="button"
                                    onClick={() => handleSelectMention(user)}
                                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                                      selectedMentionIdx === idx
                                        ? 'bg-[#FFC928]/20 text-neutral-900 dark:text-white font-medium'
                                        : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                                    }`}
                                  >
                                    <Avatar src={user.avatar} name={user.name} size="xs" />
                                    <div className="min-w-0 flex-1">
                                      <div className="font-semibold truncate">{user.name}</div>
                                      <div className="text-[10px] text-neutral-400 truncate">@{user.handle}</div>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Hidden file input for reply image */}
                            <input
                              type="file"
                              ref={replyImageInputRef}
                              accept="image/*"
                              onChange={handleReplyImageUpload}
                              className="hidden"
                            />

                            {/* Reply image preview if selected */}
                            {replyImage && (
                              <div className="relative inline-block mb-1.5 rounded-lg overflow-hidden border border-slate-200 dark:border-neutral-700 bg-neutral-900 shadow-sm max-w-[130px] group animate-in fade-in zoom-in-95 duration-150">
                                <img src={replyImage} alt="Reply preview" className="max-h-20 object-cover rounded-lg w-full" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyImage(null);
                                    if (replyImageInputRef.current) replyImageInputRef.current.value = '';
                                  }}
                                  className="absolute top-1 right-1 p-0.5 rounded-full bg-black/75 hover:bg-black text-white cursor-pointer shadow-md transition-all active:scale-95"
                                  title="Remove image"
                                >
                                  <X className="w-2.5 h-2.5 text-red-400" />
                                </button>
                              </div>
                            )}

                            <form
                              onSubmit={(e) => handleReplySubmit(e, comment.id)}
                              className="flex items-center gap-2"
                            >
                              <Avatar src={currentUser.avatar} name={currentUser.name} size="xs" />
                              <div className="relative flex-1">
                                <input
                                  ref={replyInputRef}
                                  type="text"
                                  value={replyText}
                                  onChange={(e) => handleInputChange(e, 'reply')}
                                  onKeyDown={(e) => handleInputKeyDown(e, 'reply')}
                                  placeholder={`Reply to @${replyTargetUser || 'user'}... (Type @ to mention)`}
                                  className="w-full pl-2.5 pr-14 py-1 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                                />
                                <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => replyImageInputRef.current?.click()}
                                    title="Attach an image"
                                    className="p-0.5 rounded text-neutral-400 hover:text-[#B87A00] dark:hover:text-[#FFC928] cursor-pointer"
                                  >
                                    <ImageIcon className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = replyText + (replyText && !replyText.endsWith(' ') ? ' @' : '@');
                                      setReplyText(next);
                                      setMentionTarget('reply');
                                      setMentionQuery('');
                                      setMentionCursorPos(next.length);
                                      replyInputRef.current?.focus();
                                    }}
                                    title="Mention someone (@)"
                                    className="p-0.5 text-neutral-400 hover:text-[#B87A00] dark:hover:text-[#FFC928] cursor-pointer"
                                  >
                                    <AtSign className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                              <button
                                type="submit"
                                disabled={!replyText.trim() && !replyImage}
                                className="px-2.5 py-1 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-semibold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                <span>Reply</span>
                              </button>
                            </form>
                          </div>
                        )}

                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-neutral-400 py-1 text-center">
                No comments yet. Start the conversation!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Delete Post Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                  Deal Post?
                </h3>
                <p className="text-[11px] text-neutral-400">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Are you sure you want to permanently delete this pitch? It will be removed immediately from your profile and the community feed.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  if (onDelete) {
                    onDelete(post.id);
                  }
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-view Image Lightbox Modal */}
      {fullViewImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setFullViewImage(null)}
        >
          <div 
            className="relative max-w-5xl max-h-[94vh] w-full flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar with author/caption and close button */}
            <div className="w-full flex items-center justify-between pb-3 text-white text-xs sm:text-sm px-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold truncate text-white">
                  {fullViewImage.authorName ? `${fullViewImage.authorName}'s Attachment` : 'Image Preview'}
                </span>
                {fullViewImage.title && (
                  <span className="text-neutral-400 text-xs hidden sm:inline">
                    · {fullViewImage.title}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={fullViewImage.url}
                  download="comment-image"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  title="Download image"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setFullViewImage(null)}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Full-Size Image Container */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl max-h-[82vh] max-w-full flex items-center justify-center bg-black/60 border border-white/10">
              <img
                src={fullViewImage.url}
                alt="Full preview"
                className="max-h-[80vh] w-auto max-w-full object-contain rounded-xl select-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Report Post Modal */}
      <ReportPostModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSubmitReport={(reasons) => {
          onToast?.(`Post reported (${reasons.join(', ')}). Our moderation team will review it.`);
        }}
      />

    </article>
  );
};
