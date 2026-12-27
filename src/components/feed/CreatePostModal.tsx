import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Image as ImageIcon, 
  PlayCircle, 
  FileText, 
  Briefcase, 
  Calendar, 
  BarChart2, 
  Upload, 
  Trash2, 
  Plus,
  Clock,
  MapPin,
  DollarSign,
  Building,
  Code2,
  Sparkles,
  FileVideo,
  Film
} from 'lucide-react';
import { 
  User, 
  Post, 
  ComposerMode, 
  PostPoll, 
  PostJobData, 
  PostEventData,
  PostCodeData
} from '../../types';
import { Avatar } from '../common/Avatar';
import {
  POLL_DURATION_PRESETS,
  formatPollEndDate,
  toLocalDateTimeInputValue,
} from '../../utils/pollUtils';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onPublish: (newPost: Partial<Post>) => void;
  initialMode?: ComposerMode;
  initialText?: string;
  contextLabel?: string;
  isCompanyPost?: boolean;
}

const COMPANY_ANNOUNCEMENTS: {
  id: string;
  emoji: string;
  label: string;
  description: string;
}[] = [
  { id: 'company-update', emoji: '📢', label: 'Company Update', description: 'Company news' },
  { id: 'product-launch', emoji: '🚀', label: 'Product Launch', description: 'New product or feature' },
  { id: 'ideas-insights', emoji: '💡', label: 'Ideas & Insights', description: 'Thought leadership' },
  { id: 'growth-update', emoji: '📈', label: 'Growth Update', description: 'Business progress' },
  { id: 'partnership', emoji: '🤝', label: 'Partnership', description: 'Collaborations' },
  { id: 'team-update', emoji: '👥', label: 'Team Update', description: 'Hiring and people' },
  { id: 'funding-news', emoji: '💰', label: 'Funding News', description: 'Investment updates' },
  { id: 'milestone', emoji: '🎯', label: 'Milestone', description: 'Goals and achievements' },
  { id: 'design-update', emoji: '🎨', label: 'Design Update', description: 'Creative work' },
  { id: 'achievement', emoji: '🏆', label: 'Achievement', description: 'Awards and recognition' },
  { id: 'experiment', emoji: '🧪', label: 'Experiment', description: 'Testing and research' },
  { id: 'upcoming-event', emoji: '📅', label: 'Upcoming Event', description: 'Events and webinars' },
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onPublish,
  initialMode = 'photo',
  initialText,
  contextLabel,
  isCompanyPost = false,
}) => {
  const [activeMode, setActiveMode] = useState<ComposerMode>(initialMode);
  const [postHeading, setPostHeading] = useState('');
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<string>('');
  const [content, setContent] = useState('');
  
  // Photo & Video states
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [videoUrlInput, setVideoUrlInput] = useState<string>('');
  
  // Article states
  const [articleTitle, setArticleTitle] = useState('');
  const [articleCategory, setArticleCategory] = useState('Founder Vision');
  const [articleReadTime, setArticleReadTime] = useState('3 min read');

  // Job states
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState(currentUser.company || 'Pitchers Studio');
  const [jobLocation, setJobLocation] = useState('Remote / London');
  const [jobType, setJobType] = useState('Full-time');
  const [jobSalary, setJobSalary] = useState('$110k - $140k + Equity');

  // Event states
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('Oct 15, 2026');
  const [eventTime, setEventTime] = useState('6:00 PM GMT');
  const [eventLocation, setEventLocation] = useState('Virtual Pitch Room (Google Meet)');
  const [isEventVirtual, setIsEventVirtual] = useState(true);

  // Poll states
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>([
    'Seed Round (VC)',
    'Bootstrap & Cashflow',
    'Angel Syndicate',
  ]);
  const [pollDurationPreset, setPollDurationPreset] = useState<string>('1w');
  const [pollEndDate, setPollEndDate] = useState<string>(() => {
    const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return toLocalDateTimeInputValue(d).split('T')[0];
  });
  const [pollEndTime, setPollEndTime] = useState<string>(() => {
    const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return toLocalDateTimeInputValue(d).split('T')[1];
  });
  const [pollDurationError, setPollDurationError] = useState<string>('');

  // Code states
  const [codeLanguage, setCodeLanguage] = useState('TypeScript');
  const [codeFilename, setCodeFilename] = useState('matching-protocol.ts');
  const [codeContent, setCodeContent] = useState(`// Pitchers Realtime Syndicate Protocol
export function matchCoFounders(founderA: FounderProfile, founderB: FounderProfile): MatchScore {
  const domainComplement = calculateComplement(founderA.skills, founderB.skills);
  const visionAlignment = cosineSimilarity(founderA.thesisVector, founderB.thesisVector);
  return domainComplement * 0.6 + visionAlignment * 0.4;
}`);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const [videoFile, setVideoFile] = useState<{ name: string; size: string; url: string } | null>(null);

  // Sync mode and initial text on open
  useEffect(() => {
    if (isOpen && initialMode) {
      setActiveMode(initialMode === 'event' ? 'photo' : initialMode);
    }
    if (isOpen && initialText) {
      setContent(initialText);
    }
  }, [isOpen, initialMode, initialText]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setMediaUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!file.type.startsWith('video/') && !['mp4', 'webm', 'mov', 'ogg'].includes(extension || '')) {
        alert('Unsupported video format. Please upload an MP4, WebM, MOV, or OGG video.');
        return;
      }
      if (file.size > 250 * 1024 * 1024) {
        alert('Video file size exceeds the 250 MB limit. Please select a smaller video.');
        return;
      }
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      const videoObjectUrl = URL.createObjectURL(file);
      setVideoFile({
        name: file.name,
        size: `${sizeMb} MB`,
        url: videoObjectUrl,
      });
      setVideoUrlInput(videoObjectUrl);
    }
  };

  const sampleVideoPresets = [
    { label: 'Startup Pitch Demo (MP4)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
    { label: 'Product Prototype Demo', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4' },
  ];

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, `Option ${pollOptions.length + 1}`]);
    }
  };

  const handleRemovePollOption = (idx: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== idx));
    }
  };

  const handlePollOptionChange = (idx: number, val: string) => {
    const updated = [...pollOptions];
    updated[idx] = val;
    setPollOptions(updated);
  };

  const handlePublish = () => {
    let postData: Partial<Post> = {
      content: content.trim() || getDefaultContentForMode(),
      postType: activeMode,
    };

    if (activeMode === 'photo') {
      if (mediaUrl) {
        postData.mediaUrl = mediaUrl;
        postData.mediaType = 'image';
      }
    } else if (activeMode === 'video') {
      const finalVideoUrl = videoFile?.url || videoUrlInput || mediaUrl;
      if (finalVideoUrl) {
        postData.mediaUrl = finalVideoUrl;
        postData.mediaType = 'video';
      }
      postData.categoryTag = '🎬 Video Demo & Pitch';
    } else if (activeMode === 'article') {
      postData.title = articleTitle || 'The Architecture of Early Stage Pitching';
      postData.categoryTag = `📝 ${articleCategory} · ${articleReadTime}`;
      postData.isEditorial = true;
      if (mediaUrl) postData.mediaUrl = mediaUrl;
    } else if (activeMode === 'job') {
      const jobData: PostJobData = {
        title: jobTitle || 'Lead Product Designer',
        company: jobCompany || currentUser.company || 'Venture Studio',
        location: jobLocation || 'Remote',
        type: jobType,
        salary: jobSalary,
      };
      postData.jobData = jobData;
      postData.title = `💼 Hiring: ${jobData.title} at ${jobData.company}`;
      postData.categoryTag = `🔥 Open Position · ${jobData.type}`;
    } else if (activeMode === 'event') {
      const eventData: PostEventData = {
        title: eventTitle || 'Demo Day & Pre-Seed Pitch Roundtable',
        date: eventDate,
        time: eventTime,
        location: eventLocation,
        isVirtual: isEventVirtual,
        attendeesCount: 1,
        isAttending: true,
      };
      postData.eventData = eventData;
      postData.title = `📅 Event: ${eventData.title}`;
      postData.categoryTag = `🎙️ ${eventData.date} · ${eventData.time}`;
    } else if (activeMode === 'poll') {
      const now = Date.now();
      const parsed = new Date(`${pollEndDate}T${pollEndTime || '23:59'}`);
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= now) {
        setPollDurationError('Please select a future end date and time.');
        return;
      }

      const endsAtIso = parsed.toISOString();
      const preset = POLL_DURATION_PRESETS.find((p) => p.id === pollDurationPreset);
      const durationLabel = preset ? preset.label : `Ends ${formatPollEndDate(endsAtIso)}`;

      setPollDurationError('');
      const cleanOptions = pollOptions.filter((opt) => opt.trim());
      const poll: PostPoll = {
        question: pollQuestion || 'Which fundraising strategy are you executing this quarter?',
        options: cleanOptions.map((opt, i) => ({
          id: `opt_${i}`,
          text: opt,
          votes: i === 0 ? 3 : 1,
        })),
        totalVotes: cleanOptions.reduce((acc, _, i) => acc + (i === 0 ? 3 : 1), 0),
        durationLabel,
        endsAt: endsAtIso,
      };
      postData.poll = poll;
      postData.title = `📊 Founder Poll: ${poll.question}`;
      postData.categoryTag = '💡 Community Poll & Pulse';
    } else if (activeMode === 'code') {
      const cdData: PostCodeData = {
        language: codeLanguage,
        filename: codeFilename || 'demo.ts',
        code: codeContent.trim() || `// ${codeLanguage} Prototype\nexport const ready = true;`,
      };
      postData.codeData = cdData;
      postData.title = `💻 Code Showcase: ${cdData.filename}`;
      postData.categoryTag = `💻 ${cdData.language} · Tech Prototype`;
    }

    if (isCompanyPost) {
      if (postHeading.trim()) {
        postData.title = postHeading.trim();
      }
      const chosenAnnouncement = COMPANY_ANNOUNCEMENTS.find(
        (item) => item.id === selectedAnnouncementId
      );
      if (chosenAnnouncement) {
        postData.categoryTag = `${chosenAnnouncement.emoji} ${chosenAnnouncement.label}`;
      }
    }

    onPublish(postData);

    // Reset & close
    setPostHeading('');
    setSelectedAnnouncementId('');
    setContent('');
    setMediaUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setVideoUrlInput('');
    setVideoFile(null);
    if (videoFileInputRef.current) {
      videoFileInputRef.current.value = '';
    }
    setArticleTitle('');
    setJobTitle('');
    setEventTitle('');
    setPollQuestion('');
    setPollDurationPreset('1w');
    setPollDurationError('');
    const nextDefaultEnd = toLocalDateTimeInputValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).split('T');
    setPollEndDate(nextDefaultEnd[0]);
    setPollEndTime(nextDefaultEnd[1]);
    onClose();
  };

  const getDefaultContentForMode = () => {
    switch (activeMode) {
      case 'photo': return 'Sharing a visual update from our studio.';
      case 'video': return 'New walkthrough demo of our recent pitch prototype.';
      case 'article': return 'Excited to publish this deep-dive essay on founder resilience and design execution.';
      case 'job': return `We are expanding our core team and looking for a passionate ${jobTitle || 'specialist'}.`;
      case 'event': return `Join us for our upcoming session: ${eventTitle || 'Roundtable'}.`;
      case 'poll': return 'We want to hear your thoughts and perspective on this topic.';
      case 'code': return 'Open-sourcing our matching protocol snippet. Feedback and code review welcome!';
      default: return '';
    }
  };

  const samplePresets = [
    { label: 'Studio Workspace', url: '/src/assets/images/post_workspace_minimal_1790534763053.jpg' },
    { label: 'Founders Loft', url: '/src/assets/images/post_collaborative_tech_1790534782537.jpg' },
    { label: 'Chess Board', url: '/src/assets/images/widget_chess_minimal_1790534798821.jpg' },
  ];

  const modesConfig: { 
    id: ComposerMode; 
    label: string; 
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
  }[] = [
    { id: 'photo', label: 'Photo', icon: ImageIcon, accentColor: 'text-emerald-500' },
    { id: 'video', label: 'Video', icon: PlayCircle, accentColor: 'text-blue-500' },
    { id: 'article', label: 'Article', icon: FileText, accentColor: 'text-amber-500' },
    { id: 'poll', label: 'Poll', icon: BarChart2, accentColor: 'text-cyan-500' },
    { id: 'code', label: 'Code Demo', icon: Code2, accentColor: 'text-teal-500' },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                Create {modesConfig.find((m) => m.id === activeMode)?.label} {contextLabel ? 'Post' : 'Pitch'}
              </h2>
              <p className="text-[11px] text-neutral-400">
                {contextLabel || 'Post publicly to your Pitchers network'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-50/80 dark:bg-neutral-900/50 border-b border-slate-100 dark:border-neutral-800 overflow-x-auto no-scrollbar select-none">
          {modesConfig.map((item) => {
            const Icon = item.icon;
            const isActive = activeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveMode(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FFC928] text-neutral-950 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/50 dark:hover:bg-neutral-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Company Post Heading Field */}
          {isCompanyPost && (
            <div>
              <label
                htmlFor="company-post-heading"
                className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Post Heading
              </label>
              <input
                id="company-post-heading"
                type="text"
                value={postHeading}
                onChange={(e) => setPostHeading(e.target.value)}
                placeholder="Write a clear headline for your company post..."
                className="w-full px-3.5 py-2.5 text-sm font-semibold bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 placeholder:font-normal focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>
          )}

          {/* Main thoughts textarea */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              activeMode === 'article'
                ? 'Write a compelling intro or abstract for your article...'
                : activeMode === 'job'
                ? 'Tell potential candidates why this mission and role is unique...'
                : activeMode === 'event'
                ? 'Describe what attendees will learn and who should join...'
                : activeMode === 'poll'
                ? 'Add context to your poll question...'
                : activeMode === 'code'
                ? 'Explain what this snippet solves or how to run the prototype...'
                : "What's on your mind? Share an idea, project milestone, or pitch update..."
            }
            rows={3}
            className="w-full resize-none bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none leading-relaxed"
          />

          {/* MODE SPECIFIC FORMS */}

          {/* 1. PHOTO MODE */}
          {activeMode === 'photo' && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-neutral-800">
              {mediaUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-neutral-700 bg-neutral-900">
                  <img src={mediaUrl} alt="Upload preview" className="w-full max-h-60 object-cover" />
                  <button
                    onClick={() => setMediaUrl('')}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-black text-white cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] rounded-2xl p-6 text-center cursor-pointer transition-colors"
                  >
                    <Upload className="w-6 h-6 mx-auto mb-2 text-neutral-400" />
                    <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                      Click to upload an image from your computer
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">PNG, JPG, WebP up to 10MB</p>
                  </div>

                  {!isCompanyPost && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] text-neutral-400">Presets:</span>
                      {samplePresets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setMediaUrl(preset.url)}
                          className="px-2.5 py-1 rounded-lg text-[11px] border border-slate-200 dark:border-neutral-800 hover:border-[#FFC928] text-neutral-600 dark:text-neutral-400 cursor-pointer"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 2. VIDEO MODE */}
          {activeMode === 'video' && (
            <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <input
                type="file"
                ref={videoFileInputRef}
                accept="video/mp4,video/webm,video/ogg,video/quicktime,.mov,.mp4,.webm"
                onChange={handleVideoFileUpload}
                className="hidden"
              />

              {videoFile || videoUrlInput ? (
                <div className="space-y-2.5">
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-neutral-700 bg-black shadow-xs">
                    <video
                      src={videoFile?.url || videoUrlInput}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full max-h-64 object-contain mx-auto"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setVideoFile(null);
                        setVideoUrlInput('');
                        if (videoFileInputRef.current) {
                          videoFileInputRef.current.value = '';
                        }
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/75 hover:bg-black text-white cursor-pointer shadow-md transition-all active:scale-95 z-10"
                      title="Remove video"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>

                  {videoFile ? (
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <FileVideo className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928] shrink-0" />
                        <span className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                          {videoFile.name}
                        </span>
                        <span className="text-[11px] text-neutral-400 shrink-0">
                          ({videoFile.size})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => videoFileInputRef.current?.click()}
                        className="text-[11px] font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer ml-2 shrink-0"
                      >
                        Replace
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <Film className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928] shrink-0" />
                        <span className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                          {videoUrlInput}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVideoUrlInput('')}
                        className="text-[11px] font-bold text-red-500 hover:underline cursor-pointer ml-2 shrink-0"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Upload from Computer Click/Drop Zone */}
                  <div
                    onClick={() => videoFileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] dark:hover:border-[#FFC928] bg-neutral-50/60 dark:bg-neutral-900/40 rounded-2xl p-6 text-center cursor-pointer transition-all group"
                  >
                    <div className="w-11 h-11 mx-auto mb-2.5 rounded-full bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Upload className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-neutral-100">
                      Click to upload video from computer
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Or drag and drop your video file directly here
                    </p>
                    
                    {/* Format Specs Placeholder */}
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-neutral-800 text-[11px] text-neutral-600 dark:text-neutral-300 font-medium border border-slate-200 dark:border-neutral-700/80">
                      <Film className="w-3 h-3 text-[#B87A00] dark:text-[#FFC928]" />
                      <span>Supported: <strong>MP4, WebM, MOV, OGG</strong> (Max 250 MB · Up to 4K resolution)</span>
                    </div>
                  </div>

                  {/* Or divider */}
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-neutral-800" />
                    <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                      OR PASTE VIDEO LINK
                    </span>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-neutral-800" />
                  </div>

                  {/* URL Input */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Video Stream or Embed URL
                    </label>
                    <input
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => setVideoUrlInput(e.target.value)}
                      placeholder="Paste video stream link (e.g., https://domain.com/demo.mp4, Loom, Vimeo)..."
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Direct video files (.mp4, .webm, .mov, .ogg) or streaming links are supported.
                    </p>
                  </div>

                  {/* Sample Video Presets */}
                  {!isCompanyPost && (
                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <span className="text-[11px] text-neutral-400">Sample pitch demos:</span>
                      {sampleVideoPresets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setVideoUrlInput(preset.url)}
                          className="px-2.5 py-1 rounded-lg text-[11px] border border-slate-200 dark:border-neutral-800 hover:border-[#FFC928] text-neutral-600 dark:text-neutral-400 cursor-pointer transition-colors"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. ARTICLE MODE */}
          {activeMode === 'article' && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Article Title
                </label>
                <input
                  type="text"
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  placeholder="e.g., Scaling Token Systems in Distributed Engineering Teams..."
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white font-semibold focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    value={articleCategory}
                    onChange={(e) => setArticleCategory(e.target.value)}
                    placeholder="Founder Vision / Ops"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Est. Read Time
                  </label>
                  <input
                    type="text"
                    value={articleReadTime}
                    onChange={(e) => setArticleReadTime(e.target.value)}
                    placeholder="4 min read"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. JOB MODE */}
          {activeMode === 'job' && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Role Title
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Lead Product Designer"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={jobCompany}
                    onChange={(e) => setJobCompany(e.target.value)}
                    placeholder="Company name"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Location & Workplace
                  </label>
                  <input
                    type="text"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    placeholder="Remote / San Francisco, CA"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Compensation
                  </label>
                  <input
                    type="text"
                    value={jobSalary}
                    onChange={(e) => setJobSalary(e.target.value)}
                    placeholder="$120k - $160k + 0.5% Equity"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Contract Type
                </label>
                <div className="flex gap-2">
                  {['Full-time', 'Contract', 'Remote', 'Co-Founder'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setJobType(t)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                        jobType === t
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. EVENT MODE */}
          {activeMode === 'event' && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Event Name
                </label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="e.g., Live Pitch Night: Seed Round Showcase"
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white font-semibold focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Date
                  </label>
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="Oct 20, 2026"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    placeholder="5:00 PM EST"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Location / Video Link
                </label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Virtual Live Room or Street Address"
                  className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* 6. POLL MODE */}
          {activeMode === 'poll' && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Poll Question
                </label>
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Ask a question to your network (e.g. Which metric matters most?)..."
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white font-semibold focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Poll Options
                </label>
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1 px-3 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePollOption(idx)}
                        className="p-1 rounded text-neutral-400 hover:text-red-500 cursor-pointer"
                        title="Remove option"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                {pollOptions.length < 5 && (
                  <button
                    type="button"
                    onClick={handleAddPollOption}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline pt-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add option</span>
                  </button>
                )}
              </div>

              {/* Poll Duration & End Time */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-neutral-800">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    <Clock className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
                    <span>Poll Duration</span>
                  </label>
                  <span className="text-[11px] text-neutral-400">
                    {(() => {
                      const parsed = new Date(`${pollEndDate}T${pollEndTime || '23:59'}`);
                      if (Number.isNaN(parsed.getTime())) return 'Select end date & time';
                      return `Ends ${formatPollEndDate(parsed.toISOString())}`;
                    })()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {POLL_DURATION_PRESETS.map((preset) => {
                    const isSelected = pollDurationPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPollDurationPreset(preset.id);
                          const [d, t] = toLocalDateTimeInputValue(
                            new Date(Date.now() + preset.hours * 60 * 60 * 1000)
                          ).split('T');
                          setPollEndDate(d);
                          setPollEndTime(t);
                          setPollDurationError('');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950 shadow-2xs'
                            : 'bg-neutral-50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-[#FFC928]/60'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setPollDurationPreset('custom');
                      setPollDurationError('');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      pollDurationPreset === 'custom'
                        ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950 shadow-2xs'
                        : 'bg-neutral-50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-[#FFC928]/60'
                    }`}
                  >
                    Custom
                  </button>
                </div>

                {/* Always-visible End Date & End Time Fields */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="poll-end-date"
                      className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
                    >
                      Poll End Date
                    </label>
                    <input
                      id="poll-end-date"
                      type="date"
                      value={pollEndDate}
                      min={toLocalDateTimeInputValue(new Date()).split('T')[0]}
                      onChange={(e) => {
                        setPollEndDate(e.target.value);
                        setPollDurationPreset('custom');
                        setPollDurationError('');
                      }}
                      className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="poll-end-time"
                      className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
                    >
                      Poll End Time
                    </label>
                    <input
                      id="poll-end-time"
                      type="time"
                      value={pollEndTime}
                      onChange={(e) => {
                        setPollEndTime(e.target.value);
                        setPollDurationPreset('custom');
                        setPollDurationError('');
                      }}
                      className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>
                </div>
                {pollDurationError && (
                  <p className="text-[11px] font-medium text-red-500">{pollDurationError}</p>
                )}
              </div>
            </div>
          )}

          {/* 7. CODE DEMO MODE */}
          {activeMode === 'code' && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-neutral-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Language
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['TypeScript', 'Python', 'Rust', 'React', 'Go', 'SQL'].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setCodeLanguage(lang)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                          codeLanguage === lang
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Filename / Title
                  </label>
                  <input
                    type="text"
                    value={codeFilename}
                    onChange={(e) => setCodeFilename(e.target.value)}
                    placeholder="e.g. algorithm.ts"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Code Snippet
                </label>
                <textarea
                  value={codeContent}
                  onChange={(e) => setCodeContent(e.target.value)}
                  rows={6}
                  placeholder="// Paste or write your prototype snippet..."
                  className="w-full p-3 font-mono text-xs bg-[#0F141C] text-emerald-300 border border-neutral-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FFC928] leading-relaxed resize-none"
                />
              </div>
            </div>
          )}

          {/* Company Announcement Selector (Replaces Presets on Company Pages) */}
          {isCompanyPost && (
            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-neutral-800">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <span>📢</span>
                  <span>Announcement</span>
                </label>
                {selectedAnnouncementId ? (
                  <button
                    type="button"
                    onClick={() => setSelectedAnnouncementId('')}
                    className="text-[11px] font-medium text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                ) : (
                  <span className="text-[11px] text-neutral-400">Select a category</span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {COMPANY_ANNOUNCEMENTS.map((item) => {
                  const isSelected = selectedAnnouncementId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.description}
                      onClick={() =>
                        setSelectedAnnouncementId(isSelected ? '' : item.id)
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950 shadow-2xs'
                          : 'bg-neutral-50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-[#FFC928]/70'
                      }`}
                    >
                      <span className="text-xs leading-none">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {selectedAnnouncementId && (() => {
                const activeItem = COMPANY_ANNOUNCEMENTS.find(
                  (a) => a.id === selectedAnnouncementId
                );
                if (!activeItem) return null;
                return (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {activeItem.emoji} <strong className="text-neutral-700 dark:text-neutral-200">{activeItem.label}</strong> — {activeItem.description}
                  </p>
                );
              })()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            onClick={handlePublish}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Publish {modesConfig.find((m) => m.id === activeMode)?.label} {contextLabel ? 'Post' : 'Pitch'}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
