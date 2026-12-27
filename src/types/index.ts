export type ViewType = 
  | 'home' 
  | 'articles' 
  | 'jobs' 
  | 'messages' 
  | 'search' 
  | 'network' 
  | 'events' 
  | 'bookmarks'
  | 'profile'
  | 'settings'
  | 'create-startup'
  | 'company-admin'
  | 'my-companies'
  | 'legal'
  | 'hashtag'
  | 'groups'
  | 'not-found'
  | 'server-error';

export type LegalSection = 'terms' | 'privacy' | 'code-of-conduct' | 'content-policies';

export type FeedTab = 'newest' | 'trending' | 'following';

export type SearchFilterType = 'all' | 'people' | 'projects' | 'jobs' | 'posts' | 'articles';

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  creator: User;
  starsCount: number;
  stage: string;
  tags: string[];
  link?: string;
  ventureType?: 'startup' | 'product' | 'institution';
  logo?: string;
  companyEmail?: string;
  slug?: string;
  orgSize?: string;
  orgType?: string;
  coverImage?: string;
  services?: string[];
  followersCount?: number;
  isFollowing?: boolean;
  industry?: string;
  employeesCount?: string;
  startupProfile?: Record<string, unknown>;
  productProfile?: Record<string, unknown>;
  institutionProfile?: Record<string, unknown>;
}

export interface NavBadges {
  home?: number;
  articles?: number;
  jobs?: number;
  messages?: number;
  search?: number;
  network?: number;
  events?: number;
  groups?: number;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  endorsements: number;
}

export interface User {
  id: string;
  name: string;
  handle: string;
  role: string;
  company: string;
  avatar: string;
  bio?: string;
  about?: string;
  location?: string;
  website?: string;
  email?: string;
  phone?: string;
  coverColor?: string;
  coverImage?: string;
  coverArtwork?: string;
  followersCount: number;
  followingCount: number;
  postsCount?: number;
  connectionsCount?: number;
  profileStrength?: number;
  experiences?: ExperienceItem[];
  education?: EducationItem[];
  skills?: SkillItem[];
  isFollowing?: boolean;
  isCurrentUser?: boolean;
  mutualConnections?: number;
  isVerified?: boolean;
}

export interface CommentReply {
  id: string;
  author: User;
  createdAt: string;
  content: string;
  likesCount: number;
  isLiked?: boolean;
  replyToUser?: string;
  imageUrl?: string;
}

export interface Comment {
  id: string;
  author: User;
  createdAt: string;
  content: string;
  likesCount: number;
  isLiked?: boolean;
  replies?: CommentReply[];
  imageUrl?: string;
}

export type ComposerMode = 
  | 'photo' 
  | 'video' 
  | 'article' 
  | 'job' 
  | 'event' 
  | 'poll' 
  | 'code';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface PostPoll {
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedOptionId?: string;
  durationLabel?: string;
  endsAt?: string;
}

export interface PostJobData {
  title: string;
  company: string;
  location: string;
  type: string;
  salary?: string;
}

export interface PostEventData {
  title: string;
  date: string;
  time: string;
  location: string;
  isVirtual: boolean;
  attendeesCount?: number;
  isAttending?: boolean;
}

export interface PostCodeData {
  language: string;
  filename?: string;
  code: string;
}

export interface RepostSnapshot {
  id: string;
  author: User;
  createdAt: string;
  title?: string;
  content: string;
  categoryTag?: string;
  postType?: ComposerMode | 'standard';
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  jobData?: PostJobData;
  eventData?: PostEventData;
  codeData?: PostCodeData;
}

export interface Post {
  id: string;
  author: User;
  createdAt: string;
  content: string;
  title?: string;
  categoryTag?: string;
  isEditorial?: boolean;
  isHiring?: boolean;
  postType?: ComposerMode | 'standard';
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  poll?: PostPoll;
  jobData?: PostJobData;
  eventData?: PostEventData;
  codeData?: PostCodeData;
  repostedPost?: RepostSnapshot;
  repostType?: 'quote' | 'instant';
  likesCount: number;
  isLiked: boolean;
  commentsCount: number;
  repostsCount: number;
  isReposted: boolean;
  isBookmarked: boolean;
  comments: Comment[];
  views?: number;
}

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  author: User;
  publishedAt: string;
  coverImage?: string;
  excerpt: string;
  content: string[];
  clapsCount: number;
  isClapped?: boolean;
  isBookmarked?: boolean;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  type: 'Full-time' | 'Contract' | 'Remote' | 'Hybrid';
  salary: string;
  postedAt: string;
  description: string;
  tags: string[];
  applicantsCount: number;
  isApplied?: boolean;
  isSaved?: boolean;
  aboutRole?: string;
  responsibilities?: string[];
  requirements?: string[];
  benefits?: string[];
  companyOverview?: string;
  experienceLevel?: string;
  teamSize?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  subject?: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  attachment?: string;
}

export interface Conversation {
  id: string;
  participant: User;
  participants?: User[];
  isGroup?: boolean;
  groupTitle?: string;
  lastMessage: string;
  lastMessageSubject?: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: Message[];
}

export interface PitchEvent {
  id: string;
  title: string;
  organizer: User;
  date: string;
  time: string;
  location: string;
  isVirtual: boolean;
  attendeesCount: number;
  isAttending: boolean;
  coverImage?: string;
  category: string;
  description: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'repost' | 'follow' | 'connection' | 'event';
  user: User;
  actionText: string;
  targetText?: string;
  time: string;
  isRead: boolean;
}

export interface GroupPost {
  id: string;
  author: User;
  content: string;
  createdAt: string;
  likesCount: number;
  isLiked?: boolean;
  commentsCount: number;
  title?: string;
  categoryTag?: string;
  isEditorial?: boolean;
  postType?: ComposerMode | 'standard';
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  poll?: PostPoll;
  codeData?: PostCodeData;
}

export interface GroupItem {
  id: string;
  name: string;
  description: string;
  category: string;
  privacy: 'public' | 'private';
  accentColor: string;
  initials: string;
  membersCount: number;
  members: User[];
  isJoined: boolean;
  isAdmin?: boolean;
  lastActivity: string;
  unreadCount?: number;
  posts: GroupPost[];
}
