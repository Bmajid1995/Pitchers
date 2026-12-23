import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  FileText,
  Mail,
  MapPin,
  Repeat2,
  Search,
  Send,
  Share2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Job, User } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { Avatar } from '../common/Avatar';

interface JobShareModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
  onReshareJob?: (job: Job, comment: string) => void;
  onToast?: (msg: string) => void;
}

export const JobShareModal: React.FC<JobShareModalProps> = ({
  job,
  isOpen,
  onClose,
  onReshareJob,
  onToast,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [referralNote, setReferralNote] = useState('');
  const [reshareComment, setReshareComment] = useState('');
  const [sentToIds, setSentToIds] = useState<Record<string, boolean>>({});

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock background scroll & reset transient states when closed
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      setCopiedLink(false);
      setCopiedSummary(false);
      setContactSearch('');
      setReferralNote('');
      setReshareComment('');
      setSentToIds({});
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const networkContacts = useMemo(() => {
    const all = Object.values(MOCK_USERS).filter((u) => !u.isCurrentUser);
    if (!contactSearch.trim()) return all;
    const q = contactSearch.toLowerCase();
    return all.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q) ||
        (u.company || '').toLowerCase().includes(q)
    );
  }, [contactSearch]);

  if (!isOpen || !job) return null;

  const shareUrl = `${window.location.origin}/#job-${job.id}`;
  const shareTitle = `${job.title} at ${job.company}`;
  const baseShareText = `Check out this ${job.type} role: ${job.title} at ${job.company} (${job.location} · ${job.salary}) on Pitchers.`;
  const shareText = reshareComment.trim()
    ? `${reshareComment.trim()}\n\n${baseShareText}`
    : baseShareText;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedTitle = encodeURIComponent(shareTitle);

  const socialPlatforms = [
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
      id: 'x',
      name: 'X',
      color: 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
      url: `https://x.com/intent/post?text=${encodedText}&url=${encodedUrl}`,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
      id: 'email',
      name: 'Email',
      color: 'bg-neutral-700 text-white hover:bg-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700',
      url: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0AApply%20here:%20${encodedUrl}`,
      icon: <Mail className="w-4 h-4" />,
    },
  ];

  const getCompanyInitials = (name: string) =>
    name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    onToast?.(`Copied link to ${job.title} at ${job.company}`);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopySummary = () => {
    const summaryText = [
      ...(reshareComment.trim() ? [reshareComment.trim(), ''] : []),
      `${job.title} — ${job.company} (${job.type})`,
      `Location: ${job.location}`,
      `Compensation: ${job.salary}`,
      `Skills: ${job.tags.join(', ')}`,
      `Apply: ${shareUrl}`,
    ].join('\n');
    navigator.clipboard?.writeText(summaryText);
    setCopiedSummary(true);
    onToast?.('Formatted job brief copied to clipboard!');
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  const handleReshareToFeed = () => {
    const note = reshareComment.trim();
    if (onReshareJob) {
      onReshareJob(job, note);
    } else {
      onToast?.(
        note
          ? `Reshared "${job.title}" with your comment`
          : `Reshared "${job.title}" to your Pitchers feed`
      );
    }
    setReshareComment('');
    onClose();
  };

  const handleSendToContact = (contact: User) => {
    if (sentToIds[contact.id]) return;
    setSentToIds((prev) => ({ ...prev, [contact.id]: true }));
    onToast?.(
      referralNote.trim()
        ? `Sent "${job.title}" to ${contact.name} with your note`
        : `Recommended "${job.title}" to ${contact.name}`
    );
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        onToast?.('Shared role successfully!');
      } catch {
        // Cancelled by user
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                Share this Opportunity
              </h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Refer a connection, share on social media, or copy the role brief
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Job Preview Card */}
        <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800 flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-xs flex items-center justify-center shrink-0 font-mono">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              getCompanyInitials(job.company)
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                {job.title}
              </h4>
              <span className="text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928]">
                {job.type}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                {job.company}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {job.location}
              </span>
              <span>·</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {job.salary}
              </span>
            </div>
          </div>
        </div>

        {/* Reshare to Pitchers Feed with Comment */}
        <div className="space-y-2.5 p-3.5 rounded-2xl bg-neutral-50/70 dark:bg-neutral-900/40 border border-slate-200/80 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="job-reshare-comment"
              className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5"
            >
              <Repeat2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Reshare to Pitchers Feed</span>
            </label>
            <span className="text-[11px] text-neutral-400 tabular-nums">
              {reshareComment.length}/600
            </span>
          </div>

          <textarea
            id="job-reshare-comment"
            rows={2}
            maxLength={600}
            value={reshareComment}
            onChange={(e) => setReshareComment(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                handleReshareToFeed();
              }
            }}
            placeholder="Add a comment about this job post before resharing..."
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] resize-none leading-relaxed"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] text-neutral-400">
              {reshareComment.trim()
                ? 'Comment will also be included in external shares'
                : 'Optional · press Ctrl + Enter to reshare'}
            </span>
            <button
              type="button"
              onClick={handleReshareToFeed}
              className="px-4 py-1.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs shadow-xs transition-all active:scale-95 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Repeat2 className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{reshareComment.trim() ? 'Reshare with Comment' : 'Reshare Job'}</span>
            </button>
          </div>
        </div>

        {/* Refer / Send Directly to Pitchers Network */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
              <span>Recommend to a Connection</span>
            </label>
            <span className="text-[11px] text-neutral-400">
              {Object.values(sentToIds).filter(Boolean).length} sent
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder="Search connections..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>

            <input
              type="text"
              value={referralNote}
              onChange={(e) => setReferralNote(e.target.value)}
              placeholder="Optional referral note..."
              className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
            />
          </div>

          <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-neutral-800/80 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30 px-3">
            {networkContacts.length === 0 ? (
              <p className="py-4 text-center text-xs text-neutral-400">
                No matching connections found.
              </p>
            ) : (
              networkContacts.slice(0, 5).map((contact) => {
                const isSent = !!sentToIds[contact.id];
                return (
                  <div
                    key={contact.id}
                    className="py-2 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar src={contact.avatar} name={contact.name} size="xs" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-neutral-900 dark:text-white truncate leading-tight">
                          {contact.name}
                        </p>
                        <p className="text-[10.5px] text-neutral-500 dark:text-neutral-400 truncate">
                          {contact.role}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSendToContact(contact)}
                      disabled={isSent}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        isSent
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 cursor-default'
                          : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-2xs active:scale-95'
                      }`}
                    >
                      {isSent ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Sent</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3 h-3" />
                          <span>Send</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Share on Social Media */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>Share Externally</span>
          </label>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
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
                  {platform.name}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Direct Link Copy */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Direct Role Link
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
              onClick={handleCopyLink}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FFC928] text-neutral-950 hover:bg-[#F0BC1F] transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* Quick Utilities Row */}
        <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedSummary ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
            )}
            <span>{copiedSummary ? 'Job Brief Copied!' : 'Copy Job Brief (Slack/DM)'}</span>
          </button>

          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Briefcase className="w-3.5 h-3.5 text-neutral-400" />
              <span>More Options</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
