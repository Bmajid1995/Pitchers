import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Briefcase,
  CheckCheck,
  FileText,
  Lock,
  Mail,
  MessageSquarePlus,
  MoreVertical,
  Paperclip,
  Search,
  Send,
  User as UserIcon,
  X,
} from 'lucide-react';
import { User } from '../../types';
import { Avatar } from '../common/Avatar';
import { CompanyJobApplicant, CompanyJobRecord } from './CompanyJobsApplicantsSection';

export interface CompanyMailMessage {
  id: string;
  sender: 'hr' | 'candidate';
  senderName: string;
  text: string;
  timestamp: string;
  attachmentName?: string;
}

export interface CompanyMailThread {
  id: string;
  jobId: string;
  jobTitle: string;
  candidate: User;
  subject: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: CompanyMailMessage[];
}

export function formatApplicationSubject(jobTitle: string, candidateName: string): string {
  const cleanJob = jobTitle.trim() || 'Job';
  const cleanName = candidateName.trim() || 'Candidate';
  return `${cleanJob} Application - ${cleanName}`;
}

const getCompanyMailStorageKey = (projectId: string) =>
  `pitchers_company_mail_${projectId}_v1`;

export function getSeedCompanyMailThreads(
  projectId: string,
  projectTitle: string,
  jobs: CompanyJobRecord[]
): CompanyMailThread[] {
  const seeded: CompanyMailThread[] = [];

  const firstJob = jobs[0];
  const secondJob = jobs[1];
  const thirdJob = jobs[2];

  if (firstJob && firstJob.applicants[0]) {
    const candidate = firstJob.applicants[0].user;
    seeded.push({
      id: `${projectId}_mail_${firstJob.id}_${candidate.id}`,
      jobId: firstJob.id,
      jobTitle: firstJob.title,
      candidate,
      subject: formatApplicationSubject(firstJob.title, candidate.name),
      lastMessageTime: 'Just now',
      unreadCount: 1,
      messages: [
        {
          id: `${projectId}_m1`,
          sender: 'candidate',
          senderName: candidate.name,
          text: `Hi ${projectTitle} HR Team! I just submitted my application for the ${firstJob.title} role. Happy to walk through my design systems case studies anytime.`,
          timestamp: '10:35 AM',
        },
        {
          id: `${projectId}_m2`,
          sender: 'hr',
          senderName: `${projectTitle} HR`,
          text: `Hi ${candidate.name.split(' ')[0]}, thanks for applying! We reviewed your portfolio and really liked your onboarding redesign. Are you available for a 30-minute intro call this Thursday?`,
          timestamp: '11:02 AM',
        },
        {
          id: `${projectId}_m3`,
          sender: 'candidate',
          senderName: candidate.name,
          text: `Thursday works great for me! I am free between 10:00 AM and 2:00 PM GMT. Looking forward to speaking with the team.`,
          timestamp: 'Just now',
        },
      ],
    });
  }

  if (secondJob && secondJob.applicants[0]) {
    const candidate = secondJob.applicants[0].user;
    seeded.push({
      id: `${projectId}_mail_${secondJob.id}_${candidate.id}`,
      jobId: secondJob.id,
      jobTitle: secondJob.title,
      candidate,
      subject: formatApplicationSubject(secondJob.title, candidate.name),
      lastMessageTime: 'Yesterday',
      unreadCount: 0,
      messages: [
        {
          id: `${projectId}_m4`,
          sender: 'candidate',
          senderName: candidate.name,
          text: `Hello team, attaching my application notes for ${secondJob.title}. Over the past 9 years I have scaled TypeScript & React platforms with sub-100ms API latency.`,
          timestamp: 'Yesterday',
        },
        {
          id: `${projectId}_m5`,
          sender: 'hr',
          senderName: `${projectTitle} HR`,
          text: `Thanks ${candidate.name.split(' ')[0]}! We have moved your application to the Interview stage. Our engineering lead will follow up with the technical session agenda.`,
          timestamp: 'Yesterday',
        },
      ],
    });
  }

  if (thirdJob && thirdJob.applicants[0]) {
    const candidate = thirdJob.applicants[0].user;
    seeded.push({
      id: `${projectId}_mail_${thirdJob.id}_${candidate.id}`,
      jobId: thirdJob.id,
      jobTitle: thirdJob.title,
      candidate,
      subject: formatApplicationSubject(thirdJob.title, candidate.name),
      lastMessageTime: '2 days ago',
      unreadCount: 0,
      messages: [
        {
          id: `${projectId}_m6`,
          sender: 'hr',
          senderName: `${projectTitle} HR`,
          text: `Hi ${candidate.name.split(' ')[0]}, congratulations — you have been shortlisted for ${thirdJob.title} at ${projectTitle}. Could you share one community growth campaign you are most proud of?`,
          timestamp: '2 days ago',
        },
        {
          id: `${projectId}_m7`,
          sender: 'candidate',
          senderName: candidate.name,
          text: `Thanks so much! I will send over a brief breakdown of our founder demo-night series that grew active members from 800 to 25k.`,
          timestamp: '2 days ago',
        },
      ],
    });
  }

  return seeded;
}

export function loadCompanyMailThreads(
  projectId: string,
  projectTitle: string,
  jobs: CompanyJobRecord[]
): CompanyMailThread[] {
  try {
    const raw = localStorage.getItem(getCompanyMailStorageKey(projectId));
    if (raw) {
      const parsed = JSON.parse(raw) as CompanyMailThread[];
      if (Array.isArray(parsed)) {
        return parsed.map((t) => ({
          ...t,
          subject: t.subject || formatApplicationSubject(t.jobTitle, t.candidate.name),
          messages: Array.isArray(t.messages) ? t.messages : [],
        }));
      }
    }
  } catch {
    // Fallback to seeded threads
  }
  const seeded = getSeedCompanyMailThreads(projectId, projectTitle, jobs);
  saveCompanyMailThreads(projectId, seeded);
  return seeded;
}

export function saveCompanyMailThreads(projectId: string, threads: CompanyMailThread[]): void {
  try {
    localStorage.setItem(getCompanyMailStorageKey(projectId), JSON.stringify(threads));
  } catch {
    // Ignore storage quota errors
  }
}

interface CompanyMailTabProps {
  companyName: string;
  threads: CompanyMailThread[];
  jobs: CompanyJobRecord[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onSendReply: (threadId: string, text: string, attachmentName?: string) => void;
  onCreateThread: (
    jobId: string,
    jobTitle: string,
    candidate: User,
    subject: string,
    text: string
  ) => string;
  onMarkThreadRead: (threadId: string) => void;
  onMarkThreadUnread: (threadId: string) => void;
  onOpenJobApplicants?: (jobId: string) => void;
  onAuthorClick?: (user: User) => void;
  onToast?: (msg: string) => void;
}

export const CompanyMailTab: React.FC<CompanyMailTabProps> = ({
  companyName,
  threads,
  jobs,
  activeThreadId,
  onSelectThread,
  onSendReply,
  onCreateThread,
  onMarkThreadRead,
  onMarkThreadUnread,
  onOpenJobApplicants,
  onAuthorClick,
  onToast,
}) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [inputText, setInputText] = useState('');
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  // Compose new candidate mail modal
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeJobId, setComposeJobId] = useState<string>('');
  const [composeCandidateId, setComposeCandidateId] = useState<string>('');
  const [composeBody, setComposeBody] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeThread = useMemo(() => {
    if (activeThreadId) {
      const found = threads.find((t) => t.id === activeThreadId);
      if (found) return found;
    }
    return threads[0] || null;
  }, [activeThreadId, threads]);

  useEffect(() => {
    if (activeThread) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread?.id, activeThread?.messages.length]);

  useEffect(() => {
    if (!showOptionsMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowOptionsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showOptionsMenu]);

  const filteredThreads = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.candidate.name.toLowerCase().includes(q) ||
        t.candidate.handle.toLowerCase().includes(q) ||
        t.jobTitle.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
    );
  }, [threads, searchFilter]);

  const allApplicantOptions = useMemo(() => {
    const selectedJob = jobs.find((j) => j.id === composeJobId);
    if (selectedJob) {
      return selectedJob.applicants.map((a: CompanyJobApplicant) => ({
        jobId: selectedJob.id,
        jobTitle: selectedJob.title,
        user: a.user,
      }));
    }
    const list: { jobId: string; jobTitle: string; user: User }[] = [];
    jobs.forEach((j) => {
      j.applicants.forEach((a) => {
        list.push({ jobId: j.id, jobTitle: j.title, user: a.user });
      });
    });
    return list;
  }, [jobs, composeJobId]);

  const selectedComposeJob = useMemo(
    () => jobs.find((j) => j.id === composeJobId) || null,
    [jobs, composeJobId]
  );

  const selectedComposeCandidate = useMemo(
    () => allApplicantOptions.find((o) => o.user.id === composeCandidateId)?.user || null,
    [allApplicantOptions, composeCandidateId]
  );

  const generatedComposeSubject = useMemo(() => {
    if (!selectedComposeJob || !selectedComposeCandidate) return '';
    return formatApplicationSubject(selectedComposeJob.title, selectedComposeCandidate.name);
  }, [selectedComposeJob, selectedComposeCandidate]);

  const handleOpenCompose = () => {
    const firstJobWithApplicants = jobs.find((j) => j.applicants.length > 0) || jobs[0];
    const defaultJobId = firstJobWithApplicants?.id || '';
    const defaultCandidateId = firstJobWithApplicants?.applicants[0]?.user.id || '';
    setComposeJobId(defaultJobId);
    setComposeCandidateId(defaultCandidateId);
    setComposeBody('');
    setShowComposeModal(true);
  };

  const handleSubmitCompose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComposeJob || !selectedComposeCandidate || !composeBody.trim()) return;
    const subject = formatApplicationSubject(
      selectedComposeJob.title,
      selectedComposeCandidate.name
    );
    const createdId = onCreateThread(
      selectedComposeJob.id,
      selectedComposeJob.title,
      selectedComposeCandidate,
      subject,
      composeBody.trim()
    );
    onSelectThread(createdId);
    setShowMobileChat(true);
    setShowComposeModal(false);
    setComposeBody('');
  };

  const handleSelectThreadItem = (thread: CompanyMailThread) => {
    onSelectThread(thread.id);
    setShowMobileChat(true);
    setShowOptionsMenu(false);
    if (thread.unreadCount > 0) {
      onMarkThreadRead(thread.id);
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!inputText.trim() && !attachedFileName) || !activeThread) return;

    const finalMessage = inputText.trim();
    onSendReply(activeThread.id, finalMessage, attachedFileName || undefined);
    setInputText('');
    setAttachedFileName(null);
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFileName(e.target.files[0].name);
      onToast?.(`Attached: ${e.target.files[0].name}`);
      e.target.value = '';
    }
  };

  return (
    <div className="w-full max-w-full bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl shadow-xs overflow-hidden h-[calc(100vh-8.5rem)] min-h-[560px] max-h-[760px] flex flex-col md:flex-row relative animate-in fade-in duration-150">
      {/* ========================================================
          LEFT COLUMN: HR ↔ CANDIDATE MAIL THREAD LIST
         ======================================================== */}
      <div
        className={`w-full md:w-[270px] lg:w-[300px] shrink-0 border-r border-slate-200 dark:border-neutral-800 flex flex-col h-full bg-neutral-50/70 dark:bg-neutral-900/40 select-none ${
          showMobileChat ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Header & Search */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-neutral-800 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white tracking-tight">
              Mail
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-neutral-400 tabular-nums">
                {threads.length} {threads.length === 1 ? 'mail' : 'mails'}
              </span>
              <button
                type="button"
                onClick={handleOpenCompose}
                className="p-1.5 rounded-lg bg-[#FFC928]/20 hover:bg-[#FFC928]/35 text-[#B87A00] dark:text-[#FFC928] transition-colors cursor-pointer"
                title="Compose mail to candidate"
                aria-label="Compose mail to candidate"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative min-w-0">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search mail or subject..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700/80 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] min-w-0"
            />
          </div>
        </div>

        {/* Mail Thread List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-neutral-800/60 no-scrollbar">
          {filteredThreads.length > 0 ? (
            filteredThreads.map((thread) => {
              const isActive = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => handleSelectThreadItem(thread)}
                  className={`w-full p-3 sm:p-3.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer relative ${
                    isActive
                      ? 'bg-[#FFC928]/15 dark:bg-[#FFC928]/10'
                      : 'hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40'
                  }`}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FFC928] rounded-r-full" />
                  )}

                  <div className="relative shrink-0">
                    <Avatar
                      src={thread.candidate.avatar}
                      name={thread.candidate.name}
                      size="md"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#12161D]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                        {thread.candidate.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {thread.unreadCount > 0 && (
                          <span className="w-2 h-2 rounded-full bg-[#FFC928]" />
                        )}
                        <span className="text-[10px] text-neutral-400 tabular-nums">
                          {thread.lastMessageTime}
                        </span>
                      </div>
                    </div>

                    <p
                      className={`text-xs truncate leading-snug ${
                        thread.unreadCount > 0
                          ? 'font-bold text-neutral-900 dark:text-white'
                          : 'font-medium text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {thread.subject}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-6 text-center text-xs text-neutral-400 space-y-2">
              <p>{threads.length === 0 ? 'No candidate mails yet' : 'No matching mails'}</p>
              {threads.length === 0 && (
                <button
                  type="button"
                  onClick={handleOpenCompose}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFC928] text-neutral-950 text-[11px] font-bold cursor-pointer"
                >
                  <MessageSquarePlus className="w-3 h-3" />
                  <span>Compose Mail</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          RIGHT COLUMN: ACTIVE CANDIDATE ↔ HR MAIL EXCHANGE
         ======================================================== */}
      {activeThread ? (
        <div
          className={`flex-1 min-w-0 flex flex-col h-full bg-white dark:bg-[#12161D] overflow-hidden ${
            !showMobileChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* 1. Top Candidate Profile Strip */}
          <div className="p-3 sm:py-3.5 px-4 sm:px-6 border-b border-slate-200 dark:border-neutral-800 flex items-center justify-between bg-white dark:bg-[#12161D] shrink-0 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setShowMobileChat(false)}
                className="md:hidden p-1.5 -ml-1 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                title="Back to mail list"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onAuthorClick?.(activeThread.candidate)}
                className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
                title={`View ${activeThread.candidate.name}'s profile`}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={activeThread.candidate.avatar}
                    name={activeThread.candidate.name}
                    size="md"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#12161D]" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white truncate group-hover:underline">
                    {activeThread.candidate.name}
                  </h3>
                  <p className="text-xs text-neutral-400 truncate">
                    {activeThread.candidate.role} · @{activeThread.candidate.handle.replace(/^@/, '')}
                  </p>
                </div>
              </button>
            </div>

            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setShowOptionsMenu((prev) => !prev)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                title="More options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showOptionsMenu && (
                <div className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 rounded-xl shadow-lg py-1 z-30">
                  {onAuthorClick && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowOptionsMenu(false);
                        onAuthorClick(activeThread.candidate);
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-neutral-400" />
                      <span>View Candidate Profile</span>
                    </button>
                  )}
                  {onOpenJobApplicants && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowOptionsMenu(false);
                        onOpenJobApplicants(activeThread.jobId);
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Briefcase className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Open Job Applicants</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowOptionsMenu(false);
                      onMarkThreadUnread(activeThread.id);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Mark as Unread</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. Locked Application Subject Bar */}
          <div className="px-4 py-2.5 sm:px-6 bg-[#FAFBFD] dark:bg-[#0E1116] border-b border-slate-200/80 dark:border-neutral-800/80 shrink-0">
            <div className="flex items-center gap-2.5 px-3.5 py-2 bg-white dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 rounded-xl shadow-2xs select-text">
              <Mail className="w-4 h-4 text-[#FFC928] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#B87A00] dark:text-[#FFC928] select-none shrink-0">
                SUBJECT:
              </span>
              <span className="flex-1 min-w-0 text-xs sm:text-[13px] font-semibold text-neutral-900 dark:text-white truncate">
                {activeThread.subject}
              </span>
              <Lock
                className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 shrink-0"
                aria-label="Job application subject cannot be changed"
              />
            </div>
          </div>

          {/* 3. Message Exchange Stream */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-white dark:bg-[#12161D] min-w-0">
            {activeThread.messages.map((msg) => {
              const isHr = msg.sender === 'hr';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isHr ? 'items-end' : 'items-start'} min-w-0`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] min-w-[80px] px-4 py-3 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-xs break-words [overflow-wrap:anywhere] ${
                      isHr
                        ? 'bg-black text-white dark:bg-black dark:text-white rounded-br-xs'
                        : 'bg-[#F2F4F8] dark:bg-[#161B22] text-neutral-900 dark:text-white border border-slate-200/90 dark:border-neutral-800 rounded-bl-xs'
                    }`}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed select-text font-normal">
                      {msg.text}
                    </div>
                    {msg.attachmentName && (
                      <div
                        className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                          isHr
                            ? 'bg-white/15 text-white'
                            : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 border border-slate-200/80 dark:border-neutral-700'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 text-[#FFC928] shrink-0" />
                        <span className="truncate max-w-[200px]">{msg.attachmentName}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 px-1 tabular-nums select-none">
                    <span>{msg.timestamp}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* 4. Bottom Reply Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 sm:px-5 sm:py-3.5 border-t border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] shrink-0 min-w-0"
          >
            {attachedFileName && (
              <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-700 dark:text-neutral-300">
                <div className="flex items-center gap-1.5 truncate">
                  <FileText className="w-3.5 h-3.5 text-[#FFC928]" />
                  <span className="truncate">{attachedFileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedFileName(null)}
                  className="hover:text-red-500 ml-2 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2.5 min-w-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileAttach}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 sm:p-2.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                title="Attach file"
              >
                <Paperclip className="w-5 h-5 stroke-[1.75]" />
              </button>

              <div className="flex-1 min-w-0">
                <textarea
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`Reply to ${activeThread.candidate.name}...`}
                  className="w-full px-4 py-2.5 sm:py-3 text-xs sm:text-[13px] leading-relaxed bg-[#FAFBFD] dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700/80 rounded-2xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none max-h-28 min-h-[42px] block"
                />
              </div>

              <button
                type="submit"
                disabled={!inputText.trim() && !attachedFileName}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0 flex items-center justify-center shadow-xs cursor-pointer font-bold"
                title="Send message"
              >
                <Send className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center p-10 bg-white dark:bg-[#12161D] text-center select-none">
          <div className="w-16 h-16 rounded-2xl bg-[#FFC928]/15 flex items-center justify-center mb-4">
            <Mail className="w-7 h-7 text-[#B87A00] dark:text-[#FFC928]" />
          </div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-white mb-1">
            No candidate mails yet
          </h3>
          <p className="text-xs text-neutral-500 max-w-xs mb-5">
            All email exchanges between {companyName} HR and job applicants will be stored here with their job application subject line.
          </p>
          <button
            type="button"
            onClick={handleOpenCompose}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Start Candidate Mail</span>
          </button>
        </div>
      )}

      {/* ========================================================
          COMPOSE NEW CANDIDATE MAIL MODAL
         ======================================================== */}
      {showComposeModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setShowComposeModal(false)}
          >
            <form
              onSubmit={handleSubmitCompose}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-5 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                      New Candidate Mail
                    </h3>
                    <p className="text-[11px] text-neutral-500">
                      Subject auto-fills from the job ad and candidate name
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Fields */}
              <div className="p-5 space-y-4 overflow-y-auto">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Job Opening
                  </label>
                  <select
                    value={composeJobId}
                    onChange={(e) => {
                      const nextJobId = e.target.value;
                      setComposeJobId(nextJobId);
                      const jobObj = jobs.find((j) => j.id === nextJobId);
                      setComposeCandidateId(jobObj?.applicants[0]?.user.id || '');
                    }}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  >
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} ({j.applicants.length}{' '}
                        {j.applicants.length === 1 ? 'applicant' : 'applicants'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Candidate
                  </label>
                  {allApplicantOptions.length > 0 ? (
                    <select
                      value={composeCandidateId}
                      onChange={(e) => setComposeCandidateId(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    >
                      {allApplicantOptions.map((opt) => (
                        <option key={`${opt.jobId}_${opt.user.id}`} value={opt.user.id}>
                          {opt.user.name} — {opt.user.role}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-3.5 py-2.5 text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-900 border border-dashed border-slate-200 dark:border-neutral-700 rounded-xl">
                      No applicants found for this job opening yet.
                    </div>
                  )}
                </div>

                {/* Locked Auto Subject Preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Subject
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-neutral-400">
                      <Lock className="w-3 h-3" />
                      Auto-generated from job ad
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-3.5 py-2 bg-[#FAFBFD] dark:bg-[#0E1116] border border-slate-200 dark:border-neutral-700 rounded-xl">
                    <Mail className="w-3.5 h-3.5 text-[#FFC928] shrink-0" />
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                      {generatedComposeSubject || 'Select a job and candidate'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Message
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder="Write your message to the candidate..."
                    className="w-full px-3.5 py-2.5 text-xs sm:text-[13px] bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!generatedComposeSubject || !composeBody.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Mail</span>
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};
