/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ViewType, 
  FeedTab, 
  User, 
  Post, 
  Article, 
  Job, 
  Conversation, 
  Message,
  PitchEvent, 
  NotificationItem,
  NavBadges,
  SearchFilterType,
  ComposerMode,
  CommentReply,
  Comment,
  Project,
  LegalSection,
  GroupItem,
  GroupPost,
  RepostSnapshot
} from './types';
import { 
  CURRENT_USER, 
  INITIAL_POSTS, 
  INITIAL_SUGGESTIONS, 
  MOCK_ARTICLES, 
  MOCK_JOBS, 
  MOCK_CONVERSATIONS, 
  MOCK_EVENTS, 
  MOCK_NOTIFICATIONS, 
  MOCK_USERS,
  MOCK_PROJECTS 
} from './data/mockData';
import { 
  getStoredPosts, 
  saveStoredPosts, 
  getStoredSuggestions, 
  saveStoredSuggestions, 
  getStoredCurrentUser, 
  saveStoredCurrentUser,
  getStoredJobs,
  saveStoredJobs,
  getStoredConversations,
  saveStoredConversations,
  getStoredEvents,
  saveStoredEvents,
  getStoredNotifications,
  saveStoredNotifications,
  getStoredProjects,
  saveStoredProjects,
  getStoredGroups,
  saveStoredGroups,
} from './utils/storage';

import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { PostComposer } from './components/feed/PostComposer';
import { PostCard } from './components/feed/PostCard';
import { CreatePostModal } from './components/feed/CreatePostModal';
import { ShareModal } from './components/feed/ShareModal';
import { RepostModal } from './components/feed/RepostModal';
import { EditProfileModal } from './components/profile/EditProfileModal';
import { CreateStartupModal } from './components/profile/CreateStartupModal';
import { PeopleSuggestions } from './components/sidebar/PeopleSuggestions';
import { PromotionalWidget } from './components/sidebar/PromotionalWidget';
import { RolesForYouWidget } from './components/sidebar/RolesForYouWidget';
import { ArticlesSidebarWidget } from './components/sidebar/ArticlesSidebarWidget';
import { StartupsSidebarWidget } from './components/sidebar/StartupsSidebarWidget';
import { SimilarJobsWidget } from './components/sidebar/SimilarJobsWidget';
import { FeedTabs } from './components/feed/FeedTabs';

// Views
import { ArticlesView } from './components/views/ArticlesView';
import { JobsView } from './components/views/JobsView';
import { MessagesView } from './components/views/MessagesView';
import { NetworkView } from './components/views/NetworkView';
import { EventsView } from './components/views/EventsView';
import { BookmarksView } from './components/views/BookmarksView';
import { SearchView } from './components/views/SearchView';
import { ProfileView } from './components/views/ProfileView';
import { SettingsView } from './components/views/SettingsView';
import { CreateStartupPage } from './components/views/CreateStartupPage';
import { MyCompaniesView } from './components/views/MyCompaniesView';
import { LegalView } from './components/views/LegalView';
import { HashtagView } from './components/views/HashtagView';
import { GroupsView } from './components/views/GroupsView';
import { NotFoundPage, ServerErrorPage } from './components/views/ErrorPages';

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem('pitchers_theme_mode');
      if (savedTheme) return savedTheme === 'dark';
    } catch {}
    return false;
  });

  // Current view & Feed tabs
  const [currentView, setCurrentView] = useState<ViewType>(() => {
    const hash = window.location.hash.toLowerCase();
    const path = window.location.pathname;
    if (hash === '#500' || hash === '#/500' || path === '/500') return 'server-error';
    if (hash === '#404' || hash === '#/404' || path === '/404') return 'not-found';
    if (path !== '/' && path !== '/index.html' && !path.startsWith('/assets/')) return 'not-found';
    return 'home';
  });
  const [previousView, setPreviousView] = useState<ViewType>('home');

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#500' || hash === '#/500') setCurrentView('server-error');
      else if (hash === '#404' || hash === '#/404') setCurrentView('not-found');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [feedTab, setFeedTab] = useState<FeedTab>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState<SearchFilterType>('people');
  
  // Active Profile viewing
  const [viewingProfileUser, setViewingProfileUser] = useState<User | null>(null);
  const [profileVisitKey, setProfileVisitKey] = useState(0);

  // Core Data States
  const [currentUser, setCurrentUser] = useState<User>(getStoredCurrentUser);
  const [posts, setPosts] = useState<Post[]>(getStoredPosts);
  const [projects, setProjects] = useState<Project[]>(getStoredProjects);
  const [suggestions, setSuggestions] = useState<User[]>(getStoredSuggestions);
  const [articles, setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [jobs, setJobs] = useState<Job[]>(getStoredJobs);
  const [conversations, setConversations] = useState<Conversation[]>(getStoredConversations);
  const [events, setEvents] = useState<PitchEvent[]>(getStoredEvents);
  const [notifications, setNotifications] = useState<NotificationItem[]>(getStoredNotifications);
  const [groups, setGroups] = useState<GroupItem[]>(getStoredGroups);

  // Modals & UI states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateStartupModalOpen, setIsCreateStartupModalOpen] = useState(false);
  const [createInitialMode, setCreateInitialMode] = useState<ComposerMode | undefined>();
  const [createInitialText, setCreateInitialText] = useState<string | undefined>();
  const [sharingPost, setSharingPost] = useState<Post | null>(null);
  const [sharingEvent, setSharingEvent] = useState<PitchEvent | null>(null);
  const [sharingArticle, setSharingArticle] = useState<Article | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [repostingPost, setRepostingPost] = useState<Post | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isProfilePublicView, setIsProfilePublicView] = useState(false);
  const [isHeaderEditProfileOpen, setIsHeaderEditProfileOpen] = useState(false);
  const [activeCompanyProject, setActiveCompanyProject] = useState<Project | null>(null);
  const [initialJobIdForJobsView, setInitialJobIdForJobsView] = useState<string | undefined>();
  const [activeConversationIdForMessagesView, setActiveConversationIdForMessagesView] = useState<string | undefined>();
  const [activeLegalSection, setActiveLegalSection] = useState<LegalSection>('terms');
  const [activeHashtag, setActiveHashtag] = useState<string>('ProductDesign');
  const [followedHashtags, setFollowedHashtags] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pitchers_followed_hashtags');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Articles state for synced right-side category grid & reader
  const [selectedArticleCategory, setSelectedArticleCategory] = useState<string>('All');
  const [activeArticleForReader, setActiveArticleForReader] = useState<Article | null>(null);
  const [savedArticleIds, setSavedArticleIds] = useState<Record<string, boolean>>({});
  const [clappedArticles, setClappedArticles] = useState<Record<string, number>>({});

  const handleToggleSaveArticle = (articleId: string) => {
    setSavedArticleIds((prev) => {
      const next = !prev[articleId];
      showToast(next ? 'Saved article to bookmarks' : 'Removed article from saved');
      return { ...prev, [articleId]: next };
    });
  };

  const handleClapArticle = (articleId: string, initialClaps: number) => {
    setClappedArticles((prev) => ({
      ...prev,
      [articleId]: (prev[articleId] ?? initialClaps) + 1,
    }));
  };

  // Apply dark mode class to HTML and body root
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('pitchers_theme_mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('pitchers_theme_mode', 'light');
    }
  }, [isDark]);

  // Toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      showToast(next ? '🌙 Switched to Dark mode' : '☀️ Switched to Light mode');
      return next;
    });
  };

  // Feed Tab Filtering
  const displayedPosts = [...posts].sort((a, b) => {
    if (feedTab === 'trending') {
      return (b.likesCount + b.repostsCount * 2) - (a.likesCount + a.repostsCount * 2);
    }
    if (feedTab === 'following') {
      // Prioritize followed users or current user
      const aFollow = a.author.isFollowing || a.author.id === currentUser.id ? 1 : 0;
      const bFollow = b.author.isFollowing || b.author.id === currentUser.id ? 1 : 0;
      return bFollow - aFollow;
    }
    return 0; // newest / default
  });

  // Post Actions
  const handleLikePost = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likesCount: isLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
        };
      }
      return p;
    });
    setPosts(updated);
    saveStoredPosts(updated);
  };

  const handleBookmarkPost = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        const isBookmarked = !p.isBookmarked;
        showToast(isBookmarked ? 'Pitch saved to bookmarks' : 'Bookmark removed');
        return { ...p, isBookmarked };
      }
      return p;
    });
    setPosts(updated);
    saveStoredPosts(updated);
  };

  const handleRepost = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    setRepostingPost(target);
  };

  const handleConfirmRepost = (targetPost: Post, commentary: string, mode: 'quote' | 'instant') => {
    const source =
      targetPost.repostType === 'instant' && targetPost.repostedPost
        ? targetPost.repostedPost
        : targetPost;

    const snapshot: RepostSnapshot = {
      id: source.id,
      author: source.author,
      createdAt: source.createdAt,
      title: source.title,
      content: source.content,
      categoryTag: source.categoryTag,
      postType: source.postType,
      mediaUrl: source.mediaUrl,
      mediaType: source.mediaType,
      jobData: source.jobData,
      eventData: source.eventData,
      codeData: source.codeData,
    };

    const newRepost: Post = {
      id: `repost_${Date.now()}`,
      author: currentUser,
      createdAt: 'Just now',
      content: mode === 'quote' ? commentary : '',
      postType: 'standard',
      repostedPost: snapshot,
      repostType: mode,
      likesCount: 0,
      isLiked: false,
      commentsCount: 0,
      repostsCount: 0,
      isReposted: false,
      isBookmarked: false,
      comments: [],
      views: 1,
    };

    const updatedOriginal = posts.map((p) => {
      if (p.id === targetPost.id || p.id === source.id) {
        return {
          ...p,
          isReposted: true,
          repostsCount: p.repostsCount + 1,
        };
      }
      return p;
    });

    const nextPosts = [newRepost, ...updatedOriginal];
    setPosts(nextPosts);
    saveStoredPosts(nextPosts);
    showToast(
      mode === 'quote'
        ? 'Reposted with your thoughts to your feed'
        : 'Reposted to your Pitchers network'
    );
  };

  const handleUndoRepost = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    const sourceId = target?.repostType === 'instant' && target.repostedPost
      ? target.repostedPost.id
      : postId;

    // Remove the most recent instant repost by currentUser for this source post
    let removedOne = false;
    const filtered = posts.filter((p) => {
      if (
        !removedOne &&
        p.author.id === currentUser.id &&
        p.repostType === 'instant' &&
        p.repostedPost?.id === sourceId
      ) {
        removedOne = true;
        return false;
      }
      return true;
    });

    const updated = filtered.map((p) => {
      if (p.id === postId || p.id === sourceId) {
        return {
          ...p,
          isReposted: false,
          repostsCount: Math.max(0, p.repostsCount - 1),
        };
      }
      return p;
    });

    setPosts(updated);
    saveStoredPosts(updated);
    showToast('Repost removed');
  };

  const handleReshareJob = (job: Job, comment: string) => {
    const newPost: Post = {
      id: `job_reshare_${Date.now()}`,
      author: currentUser,
      createdAt: 'Just now',
      title: `Sharing Opportunity: ${job.title}`,
      content:
        comment ||
        `Check out this ${job.type} opportunity at ${job.company} (${job.location}). Worth a look for anyone in my network!`,
      categoryTag: 'Job Share',
      isHiring: true,
      postType: 'job',
      jobData: {
        title: job.title,
        company: job.company,
        location: job.location,
        type: job.type,
        salary: job.salary,
      },
      likesCount: 0,
      isLiked: false,
      commentsCount: 0,
      repostsCount: 0,
      isReposted: false,
      isBookmarked: false,
      comments: [],
      views: 1,
    };

    const nextPosts = [newPost, ...posts];
    setPosts(nextPosts);
    saveStoredPosts(nextPosts);
    showToast(
      comment
        ? `Reshared "${job.title}" with your comment to the feed!`
        : `Reshared "${job.title}" to your Pitchers feed!`
    );
  };

  const handleAddComment = (
    postId: string, 
    text: string, 
    replyToCommentId?: string, 
    replyToUser?: string,
    imageUrl?: string,
    authorOverride?: User
  ) => {
    const commentAuthor = authorOverride || currentUser;
    const updated = posts.map((p) => {
      if (p.id === postId) {
        if (replyToCommentId) {
          const newReply: CommentReply = {
            id: `rep_${Date.now()}`,
            author: commentAuthor,
            createdAt: 'Just now',
            content: text,
            likesCount: 0,
            replyToUser: replyToUser,
            imageUrl: imageUrl,
          };
          const updatedComments = p.comments.map((c) => {
            if (c.id === replyToCommentId) {
              return {
                ...c,
                replies: [...(c.replies || []), newReply],
              };
            }
            return c;
          });
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: updatedComments,
          };
        } else {
          const newComment: Comment = {
            id: `c_${Date.now()}`,
            author: commentAuthor,
            createdAt: 'Just now',
            content: text,
            likesCount: 0,
            replies: [],
            imageUrl: imageUrl,
          };
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [newComment, ...p.comments],
          };
        }
      }
      return p;
    });
    setPosts(updated);
    saveStoredPosts(updated);
    showToast(replyToCommentId ? `Reply posted to ${replyToUser || 'comment'}` : 'Comment published');
  };

  const handleDeletePost = (postId: string) => {
    const updated = posts.filter((p) => p.id !== postId);
    setPosts(updated);
    saveStoredPosts(updated);
    showToast('Pitch deleted successfully');
  };

  const handlePublishPost = (newPostData: Partial<Post>) => {
    const newPost: Post = {
      id: `post_${Date.now()}`,
      author: currentUser,
      createdAt: 'Just now',
      content: newPostData.content || '',
      title: newPostData.title,
      isEditorial: newPostData.isEditorial,
      categoryTag: newPostData.title ? '💡 Founder Pitch & Vision' : undefined,
      mediaUrl: newPostData.mediaUrl,
      mediaType: newPostData.mediaType || (newPostData.mediaUrl ? 'image' : undefined),
      likesCount: 0,
      isLiked: false,
      commentsCount: 0,
      repostsCount: 0,
      isReposted: false,
      isBookmarked: false,
      views: 1,
      comments: [],
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    saveStoredPosts(updated);
    showToast('Your pitch has been published to the feed!');
  };

  const handleCreateStartup = (newStartup: Project) => {
    const updatedProjects = [newStartup, ...projects.filter((p) => p.id !== newStartup.id)];
    setProjects(updatedProjects);
    saveStoredProjects(updatedProjects);
    setActiveCompanyProject(newStartup);

    // Also auto-create a launch announcement post in the feed
    const launchPost: Post = {
      id: `post_startup_${Date.now()}`,
      author: currentUser,
      createdAt: 'Just now',
      title: `Announcing ${newStartup.title}: ${newStartup.tagline}`,
      content: `Excited to announce our new venture **${newStartup.title}** on Pitchers!\n\n${newStartup.description}\n\nCategory: ${newStartup.category} · Stage: ${newStartup.stage}${newStartup.link ? `\n\nCheck it out: ${newStartup.link}` : ''}`,
      categoryTag: '🚀 Startup Launch',
      likesCount: 1,
      isLiked: true,
      commentsCount: 0,
      repostsCount: 0,
      isReposted: false,
      isBookmarked: false,
      views: 3,
      comments: [],
    };

    const updatedPosts = [launchPost, ...posts];
    setPosts(updatedPosts);
    saveStoredPosts(updatedPosts);
  };

  const handleAddPostFromCompany = (newPostData: Partial<Post>) => {
    const newPost: Post = {
      id: `post_${Date.now()}`,
      author: newPostData.author || currentUser,
      createdAt: 'Just now',
      content: newPostData.content || '',
      title: newPostData.title,
      categoryTag: newPostData.categoryTag || '📢 Company Update',
      postType: newPostData.postType,
      mediaUrl: newPostData.mediaUrl,
      mediaType: newPostData.mediaType,
      poll: newPostData.poll,
      jobData: newPostData.jobData,
      eventData: newPostData.eventData,
      codeData: newPostData.codeData,
      likesCount: 0,
      isLiked: false,
      commentsCount: 0,
      repostsCount: 0,
      isReposted: false,
      isBookmarked: false,
      views: 1,
      comments: [],
    };
    const updated = [newPost, ...posts];
    setPosts(updated);
    saveStoredPosts(updated);
  };

  const handleAddJobFromCompany = (newJobData: Partial<Job>) => {
    const newJob: Job = {
      id: `job_${Date.now()}`,
      title: newJobData.title || 'Software Engineer',
      company: newJobData.company || (activeCompanyProject ? activeCompanyProject.title : 'Startup'),
      companyLogo: newJobData.companyLogo || (activeCompanyProject ? activeCompanyProject.logo : undefined),
      location: newJobData.location || 'Remote',
      type: newJobData.type || 'Full-time',
      salary: newJobData.salary || '$120,000 - $160,000',
      postedAt: 'Just now',
      description: newJobData.description || 'Exciting career opportunity at a high-growth company.',
      tags: ['Engineering', 'Startup', 'Full-time'],
      applicantsCount: 0,
      isApplied: false,
      isSaved: false,
    };
    const updated = [newJob, ...jobs];
    setJobs(updated);
    saveStoredJobs(updated);
  };

  // Follow / Unfollow
  const handleToggleFollow = (userId: string) => {
    let userName = '';
    let nowFollowing = false;

    const updatedSuggestions = suggestions.map((u) => {
      if (u.id === userId) {
        userName = u.name;
        nowFollowing = !u.isFollowing;
        return { ...u, isFollowing: nowFollowing };
      }
      return u;
    });

    setSuggestions(updatedSuggestions);
    saveStoredSuggestions(updatedSuggestions);

    // Also update any matching authors in posts
    const updatedPosts = posts.map((p) => {
      if (p.author.id === userId) {
        return { ...p, author: { ...p.author, isFollowing: nowFollowing } };
      }
      return p;
    });
    setPosts(updatedPosts);
    saveStoredPosts(updatedPosts);

    // Update currentUser following count
    const updatedUser = {
      ...currentUser,
      followingCount: nowFollowing
        ? currentUser.followingCount + 1
        : Math.max(0, currentUser.followingCount - 1),
    };
    setCurrentUser(updatedUser);
    saveStoredCurrentUser(updatedUser);

    showToast(nowFollowing ? `Now following ${userName}` : `Unfollowed ${userName}`);
  };

  // Jobs Actions
  const handleApplyJob = (jobId: string) => {
    const updated = jobs.map((j) => {
      if (j.id === jobId) {
        return { ...j, isApplied: true, applicantsCount: j.applicantsCount + 1 };
      }
      return j;
    });
    setJobs(updated);
    saveStoredJobs(updated);
    showToast('Pitch application submitted successfully!');
  };

  const handleSaveJob = (jobId: string) => {
    const updated = jobs.map((j) => {
      if (j.id === jobId) {
        const isSaved = !j.isSaved;
        showToast(isSaved ? 'Job saved to your bookmarks' : 'Job removed from saved');
        return { ...j, isSaved };
      }
      return j;
    });
    setJobs(updated);
    saveStoredJobs(updated);
  };

  const handleOpenJobFromPost = (source: Post | RepostSnapshot) => {
    const jobData = source.jobData;
    if (!jobData) return;

    const targetTitle = jobData.title.trim().toLowerCase();
    const targetCompany = jobData.company.trim().toLowerCase();
    const matched = jobs.find(
      (j) =>
        (j.title.trim().toLowerCase() === targetTitle &&
          j.company.trim().toLowerCase() === targetCompany) ||
        j.title.trim().toLowerCase() === targetTitle
    );

    let targetJobId: string;
    if (matched) {
      targetJobId = matched.id;
    } else {
      targetJobId = `job_post_${source.id}`;
      const alreadyAdded = jobs.some((j) => j.id === targetJobId);
      if (!alreadyAdded) {
        const rawType = (jobData.type || '').toLowerCase();
        const normalizedType: Job['type'] = rawType.includes('contract')
          ? 'Contract'
          : rawType.includes('remote')
          ? 'Remote'
          : rawType.includes('hybrid')
          ? 'Hybrid'
          : 'Full-time';
        const derivedJob: Job = {
          id: targetJobId,
          title: jobData.title,
          company: jobData.company,
          location: jobData.location || 'Remote',
          type: normalizedType,
          salary: jobData.salary || 'Competitive + Equity',
          postedAt: source.createdAt || 'Recently',
          description: source.content || `Open role for ${jobData.title} at ${jobData.company}.`,
          aboutRole: source.content || `Join ${jobData.company} as a ${jobData.title}.`,
          tags: [normalizedType, jobData.company].filter(Boolean),
          applicantsCount: 0,
          isApplied: false,
          isSaved: false,
        };
        setJobs((prev) => (prev.some((j) => j.id === targetJobId) ? prev : [derivedJob, ...prev]));
      }
    }

    setIsCreateModalOpen(false);
    setIsCreateStartupModalOpen(false);
    setIsHeaderEditProfileOpen(false);
    setSharingPost(null);
    setSharingEvent(null);
    setSelectedEventId(null);
    if (currentView !== 'jobs') {
      setPreviousView(currentView);
    }
    setInitialJobIdForJobsView(targetJobId);
    setCurrentView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEventFromPost = (source: Post | RepostSnapshot) => {
    const eventData = source.eventData;
    if (!eventData) return;

    const targetTitle = eventData.title.trim().toLowerCase();
    const matched = events.find((e) => e.title.trim().toLowerCase() === targetTitle);

    let targetEventId: string;
    if (matched) {
      targetEventId = matched.id;
    } else {
      targetEventId = `evt_post_${source.id}`;
      const alreadyAdded = events.some((e) => e.id === targetEventId);
      if (!alreadyAdded) {
        const derivedEvent: PitchEvent = {
          id: targetEventId,
          title: eventData.title,
          organizer: source.author,
          date: eventData.date,
          time: eventData.time,
          location: eventData.location,
          isVirtual: Boolean(eventData.isVirtual),
          attendeesCount: eventData.attendeesCount || 1,
          isAttending: Boolean(eventData.isAttending),
          coverImage: source.mediaType === 'image' ? source.mediaUrl : undefined,
          category: 'Community Event',
          description: source.content || `Join ${source.author.name} for ${eventData.title}.`,
        };
        setEvents((prev) =>
          prev.some((e) => e.id === targetEventId) ? prev : [derivedEvent, ...prev]
        );
      }
    }

    setIsCreateModalOpen(false);
    setIsCreateStartupModalOpen(false);
    setIsHeaderEditProfileOpen(false);
    setSharingPost(null);
    setSharingEvent(null);
    setInitialJobIdForJobsView(undefined);
    if (currentView !== 'events') {
      setPreviousView(currentView);
    }
    setSelectedEventId(targetEventId);
    setCurrentView('events');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFollowProject = (projectId: string) => {
    const updated = projects.map((proj) => {
      if (proj.id === projectId) {
        const isFollowing = !proj.isFollowing;
        showToast(isFollowing ? `Following ${proj.title}` : `Unfollowed ${proj.title}`);
        return {
          ...proj,
          isFollowing,
          followersCount: Math.max(0, (proj.followersCount ?? 0) + (isFollowing ? 1 : -1)),
        };
      }
      return proj;
    });
    setProjects(updated);
    saveStoredProjects(updated);
  };

  // Messages Actions
  const handleSendMessage = (conversationId: string, text: string, subject?: string, recipientUser?: User) => {
    const trimmedSubject = subject?.trim() || undefined;
    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      senderId: currentUser.id,
      receiverId: recipientUser?.id || '',
      text,
      timestamp: 'Just now',
      isRead: true,
    };

    const exists = conversations.some((c) => c.id === conversationId);
    let updated: Conversation[];
    if (exists) {
      updated = conversations.map((conv) => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            lastMessage: text,
            // Thread subject is locked after creation and cannot be changed on replies
            lastMessageSubject: conv.lastMessageSubject || trimmedSubject,
            lastMessageTime: 'Just now',
            unreadCount: 0,
            messages: [...conv.messages, newMsg],
          };
        }
        return conv;
      });
    } else if (recipientUser) {
      const newConv: Conversation = {
        id: conversationId || `conv_${Date.now()}`,
        participant: recipientUser,
        participants: [recipientUser],
        lastMessage: text,
        lastMessageSubject: trimmedSubject,
        lastMessageTime: 'Just now',
        unreadCount: 0,
        messages: [newMsg],
      };
      updated = [newConv, ...conversations];
    } else {
      updated = conversations;
    }
    setConversations(updated);
    saveStoredConversations(updated);
  };

  const handleCreateMailThread = (
    recipients: User[],
    subject: string,
    text: string,
    groupTitle?: string
  ): string => {
    const id = `conv_${Date.now()}`;
    const trimmedSubject = subject.trim();
    const trimmedText = text.trim();
    const isGroup = recipients.length > 1;
    const computedTitle = isGroup
      ? groupTitle?.trim() || recipients.map((r) => r.name.split(' ')[0]).join(', ')
      : undefined;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      senderId: currentUser.id,
      receiverId: recipients.map((r) => r.id).join(','),
      text: trimmedText,
      timestamp: 'Just now',
      isRead: true,
    };

    const newConv: Conversation = {
      id,
      participant: recipients[0],
      participants: recipients,
      isGroup,
      groupTitle: computedTitle,
      lastMessage: trimmedText,
      lastMessageSubject: trimmedSubject,
      lastMessageTime: 'Just now',
      unreadCount: 0,
      messages: [newMsg],
    };

    const updated = [newConv, ...conversations];
    setConversations(updated);
    saveStoredConversations(updated);
    showToast(
      isGroup
        ? `Group mail sent to ${recipients.length} people`
        : `Mail sent to ${recipients[0].name}`
    );
    return id;
  };

  const handleMarkConversationRead = (conversationId: string) => {
    const updated = conversations.map((conv) => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          unreadCount: 0,
          messages: conv.messages.map((m) => ({ ...m, isRead: true })),
        };
      }
      return conv;
    });
    setConversations(updated);
    saveStoredConversations(updated);
  };

  const handleMarkAllMessagesRead = () => {
    const updated = conversations.map((conv) => ({
      ...conv,
      unreadCount: 0,
      messages: conv.messages.map((m) => ({ ...m, isRead: true })),
    }));
    setConversations(updated);
    saveStoredConversations(updated);
  };

  // Events Actions
  const handleToggleAttendEvent = (eventId: string) => {
    const updated = events.map((evt) => {
      if (evt.id === eventId) {
        const isAttending = !evt.isAttending;
        showToast(isAttending ? 'RSVP confirmed for event' : 'RSVP cancelled');
        return {
          ...evt,
          isAttending,
          attendeesCount: isAttending ? evt.attendeesCount + 1 : Math.max(0, evt.attendeesCount - 1),
        };
      }
      return evt;
    });
    setEvents(updated);
    saveStoredEvents(updated);
  };

  // Profile Edit
  const handleUpdateProfile = (updatedData: Partial<User>) => {
    const updated = { ...currentUser, ...updatedData };
    setCurrentUser(updated);
    if (!viewingProfileUser || viewingProfileUser.id === currentUser.id) {
      setViewingProfileUser(updated);
    }
    saveStoredCurrentUser(updated);
    showToast('Profile information updated');
  };

  // Search Navigation
  const handleSearchSubmit = (filter?: SearchFilterType) => {
    if (filter) {
      setSearchFilter(filter);
    }
    setCurrentView('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigation router
  const handleSelectView = (view: ViewType) => {
    // Close any open global modals when navigating between views
    setIsCreateModalOpen(false);
    setIsCreateStartupModalOpen(false);
    setIsHeaderEditProfileOpen(false);
    setSharingPost(null);
    setSharingEvent(null);
    setSelectedEventId(null);

    if (view === 'profile') {
      setViewingProfileUser(currentUser);
      setIsProfilePublicView(false);
      setProfileVisitKey((k) => k + 1);
    }
    if (
      currentView !== 'settings' &&
      currentView !== 'my-companies' &&
      currentView !== 'create-startup' &&
      currentView !== 'company-admin' &&
      currentView !== 'legal' &&
      (view === 'settings' || view === 'my-companies' || view === 'create-startup' || view === 'legal')
    ) {
      setPreviousView(currentView);
    }
    if (view !== 'jobs') {
      setInitialJobIdForJobsView(undefined);
    }
    if (view !== 'messages') {
      setActiveConversationIdForMessagesView(undefined);
    }
    if (view !== 'company-admin' && view !== 'create-startup') {
      setActiveCompanyProject(null);
    }
    if (view === 'articles') {
      setActiveArticleForReader(null);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUserClick = (user: User) => {
    setIsCreateModalOpen(false);
    setIsCreateStartupModalOpen(false);
    setIsHeaderEditProfileOpen(false);
    setSharingPost(null);
    setIsProfilePublicView(false);
    setViewingProfileUser(user);
    setProfileVisitKey((k) => k + 1);
    setCurrentView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHashtagClick = (tag: string) => {
    const clean = tag.replace(/^#/, '').trim();
    if (!clean) return;
    setIsCreateModalOpen(false);
    setIsCreateStartupModalOpen(false);
    setIsHeaderEditProfileOpen(false);
    setSharingPost(null);
    if (currentView !== 'hashtag') {
      setPreviousView(currentView);
    }
    setActiveHashtag(clean);
    setCurrentView('hashtag');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFollowHashtag = (tag: string) => {
    const clean = tag.replace(/^#/, '').trim();
    const exists = followedHashtags.some((t) => t.toLowerCase() === clean.toLowerCase());
    const updated = exists
      ? followedHashtags.filter((t) => t.toLowerCase() !== clean.toLowerCase())
      : [...followedHashtags, clean];
    setFollowedHashtags(updated);
    try {
      localStorage.setItem('pitchers_followed_hashtags', JSON.stringify(updated));
    } catch {}
    showToast(exists ? `Unfollowed #${clean}` : `Following #${clean}`);
  };

  // Groups Actions
  const handleCreateGroup = (newGroup: GroupItem) => {
    const updated = [newGroup, ...groups];
    setGroups(updated);
    saveStoredGroups(updated);
  };

  const handleToggleJoinGroup = (groupId: string) => {
    let targetName = '';
    let joinedNow = false;
    const updated = groups.map((g) => {
      if (g.id !== groupId) return g;
      targetName = g.name;
      joinedNow = !g.isJoined;
      const members = joinedNow
        ? g.members.some((m) => m.id === currentUser.id)
          ? g.members
          : [currentUser, ...g.members]
        : g.members.filter((m) => m.id !== currentUser.id);
      return {
        ...g,
        isJoined: joinedNow,
        members,
        membersCount: joinedNow ? g.membersCount + 1 : Math.max(0, g.membersCount - 1),
        unreadCount: joinedNow ? g.unreadCount : 0,
      };
    });
    setGroups(updated);
    saveStoredGroups(updated);
    showToast(joinedNow ? `Joined ${targetName}` : `Left ${targetName}`);
  };

  const handleAddGroupPost = (groupId: string, postInput: string | Partial<Post>) => {
    const payload: Partial<Post> = typeof postInput === 'string' ? { content: postInput } : postInput;
    const newPost: GroupPost = {
      id: `gp_${Date.now()}`,
      author: currentUser,
      content: payload.content || '',
      createdAt: 'Just now',
      likesCount: 0,
      isLiked: false,
      commentsCount: 0,
      title: payload.title,
      categoryTag: payload.categoryTag,
      isEditorial: payload.isEditorial,
      postType: payload.postType,
      mediaUrl: payload.mediaUrl,
      mediaType: payload.mediaType,
      poll: payload.poll,
      codeData: payload.codeData,
    };
    const updated = groups.map((g) =>
      g.id === groupId
        ? { ...g, lastActivity: 'Just now', posts: [newPost, ...g.posts] }
        : g
    );
    setGroups(updated);
    saveStoredGroups(updated);
    showToast('Posted to group');
  };

  const handleVoteGroupPoll = (groupId: string, postId: string, optionId: string) => {
    const updated = groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        posts: g.posts.map((p) => {
          if (p.id !== postId || !p.poll || p.poll.userVotedOptionId) return p;
          if (p.poll.endsAt && new Date(p.poll.endsAt).getTime() <= Date.now()) return p;
          const nextOptions = p.poll.options.map((opt) =>
            opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
          );
          const nextTotal = nextOptions.reduce((sum, opt) => sum + opt.votes, 0);
          return {
            ...p,
            poll: {
              ...p.poll,
              options: nextOptions,
              totalVotes: nextTotal,
              userVotedOptionId: optionId,
            },
          };
        }),
      };
    });
    setGroups(updated);
    saveStoredGroups(updated);
    showToast('Your vote has been recorded!');
  };

  const handleToggleLikeGroupPost = (groupId: string, postId: string) => {
    const updated = groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        posts: g.posts.map((p) => {
          if (p.id !== postId) return p;
          const nextLiked = !p.isLiked;
          return {
            ...p,
            isLiked: nextLiked,
            likesCount: nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
          };
        }),
      };
    });
    setGroups(updated);
    saveStoredGroups(updated);
  };

  const handleDeleteGroupPost = (groupId: string, postId: string) => {
    const updated = groups.map((g) =>
      g.id === groupId
        ? { ...g, posts: g.posts.filter((p) => p.id !== postId) }
        : g
    );
    setGroups(updated);
    saveStoredGroups(updated);
    showToast('Group pitch deleted');
  };

  const unreadMessagesCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  const joinedGroupsCount = groups.filter((g) => g.isJoined).length;

  const bookmarkedPosts = posts.filter((p) => p.isBookmarked);
  const bookmarkedJobs = jobs.filter((j) => j.isSaved);
  const bookmarkedArticles = articles.filter((a) => savedArticleIds[a.id] ?? a.isBookmarked);
  const totalBookmarksCount = bookmarkedPosts.length + bookmarkedJobs.length + bookmarkedArticles.length;

  const navBadges: NavBadges = {
    home: 4,
    articles: articles.length,
    jobs: jobs.length,
    messages: unreadMessagesCount,
    groups: joinedGroupsCount,
    search: 8,
    network: 2,
    events: events.length,
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0A0D12] text-[#111418] dark:text-[#E6EDF3] transition-colors flex flex-col">
      
      {/* Sticky Top Header */}
      <TopHeader
        currentView={currentView}
        feedTab={feedTab}
        onSelectFeedTab={setFeedTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        activeSearchFilter={searchFilter}
        onActiveSearchFilterChange={setSearchFilter}
        currentUser={currentUser}
        notifications={notifications}
        onMarkNotificationsRead={() => {
          const updated = notifications.map((n) => ({ ...n, isRead: true }));
          setNotifications(updated);
          saveStoredNotifications(updated);
        }}
        conversations={conversations}
        onMarkConversationRead={handleMarkConversationRead}
        onMarkAllMessagesRead={handleMarkAllMessagesRead}
        onSelectConversation={(conversationId) => {
          setActiveConversationIdForMessagesView(conversationId);
          handleSelectView('messages');
        }}
        onSelectView={handleSelectView}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenEditProfile={() => setIsHeaderEditProfileOpen(true)}
        onToggleViewAs={() => setIsProfilePublicView(!isProfilePublicView)}
        isPublicView={isProfilePublicView}
        onToast={showToast}
        networkRequestsCount={navBadges.network}
        users={Object.values(MOCK_USERS)}
        projects={projects}
        jobs={jobs}
        articles={articles}
        posts={posts}
        onSelectUser={handleUserClick}
        onSelectJob={() => handleSelectView('jobs')}
        onSelectArticle={(art) => {
          setActiveArticleForReader(art);
          setCurrentView('articles');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSettings={() => handleSelectView('settings')}
        onOpenCreateStartup={() => {
          setActiveCompanyProject(null);
          handleSelectView('create-startup');
        }}
      />

      {/* Main Global Layout */}
      {currentView === 'not-found' ? (
        <main className="flex-1 w-full pb-20 md:pb-12 animate-in fade-in duration-150">
          <NotFoundPage
            requestedPath={
              window.location.pathname !== '/' && window.location.pathname !== '/index.html'
                ? window.location.pathname
                : window.location.hash && window.location.hash !== '#404' && window.location.hash !== '#/404'
                ? window.location.hash
                : undefined
            }
            onGoHome={() => {
              if (window.location.hash || (window.location.pathname !== '/' && window.location.pathname !== '/index.html')) {
                window.history.replaceState(null, '', '/');
              }
              handleSelectView('home');
            }}
            onGoBack={() => {
              if (window.location.hash) {
                window.history.replaceState(null, '', '/');
              }
              handleSelectView(previousView && previousView !== 'not-found' ? previousView : 'home');
            }}
            onNavigate={(view) => {
              if (window.location.hash) {
                window.history.replaceState(null, '', '/');
              }
              handleSelectView(view);
            }}
          />
        </main>
      ) : currentView === 'server-error' ? (
        <main className="flex-1 w-full pb-20 md:pb-12 animate-in fade-in duration-150">
          <ServerErrorPage
            onRetry={() => {
              if (window.location.hash) {
                window.history.replaceState(null, '', '/');
              }
              handleSelectView(previousView && previousView !== 'server-error' ? previousView : 'home');
            }}
            onGoHome={() => {
              if (window.location.hash) {
                window.history.replaceState(null, '', '/');
              }
              handleSelectView('home');
            }}
            onToast={showToast}
          />
        </main>
      ) : currentView === 'legal' ? (
        <main className="flex-1 w-full pb-20 md:pb-12 animate-in fade-in duration-150">
          <LegalView
            activeTab={activeLegalSection}
            onTabChange={setActiveLegalSection}
            onBack={() => handleSelectView(previousView || 'home')}
          />
        </main>
      ) : currentView === 'settings' ? (
        <main className="flex-1 w-full pb-20 md:pb-12 animate-in fade-in duration-150">
          <SettingsView
            currentUser={currentUser}
            onUpdateUser={handleUpdateProfile}
            onBack={() => handleSelectView(previousView || 'home')}
            onSelectView={handleSelectView}
            onToast={showToast}
          />
        </main>
      ) : currentView === 'my-companies' ? (
        <main className="flex-1 w-full pb-20 md:pb-12 animate-in fade-in duration-150">
          <MyCompaniesView
            companies={projects}
            currentUser={currentUser}
            onSelectCompanyAdmin={(proj) => {
              setActiveCompanyProject(proj);
              handleSelectView('company-admin');
            }}
            onSelectCompanyMemberView={(proj) => {
              setActiveCompanyProject(proj);
              handleSelectView('company-admin');
            }}
            onCreateNewPage={() => {
              setActiveCompanyProject(null);
              handleSelectView('create-startup');
            }}
            onToast={showToast}
            onBack={() => handleSelectView(previousView || 'home')}
          />
        </main>
      ) : currentView === 'create-startup' || currentView === 'company-admin' ? (
        <main className="flex-1 w-full pb-20 md:pb-12 animate-in fade-in duration-150">
          <CreateStartupPage
            currentUser={currentUser}
            onBack={() => handleSelectView(previousView || 'home')}
            onCreateStartup={handleCreateStartup}
            onToast={showToast}
            onViewStartup={(proj) => {
              setActiveCompanyProject(proj);
              handleSelectView('company-admin');
            }}
            onSelectView={handleSelectView}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onAddPost={handleAddPostFromCompany}
            onAddJob={handleAddJobFromCompany}
            activeCompanyProject={activeCompanyProject}
            allProjects={projects}
            onToggleFollowProject={handleToggleFollowProject}
            posts={posts}
            onLikePost={handleLikePost}
            onBookmarkPost={handleBookmarkPost}
            onRepost={handleRepost}
            onAddComment={handleAddComment}
            onSharePost={setSharingPost}
            onDeletePost={handleDeletePost}
            onAuthorClick={handleUserClick}
            onHashtagClick={handleHashtagClick}
            onSendCandidateMessage={(recipient, subject, body) => {
              handleCreateMailThread([recipient], subject, body);
              showToast(`Message sent to ${recipient.name}'s mail inbox`);
            }}
          />
        </main>
      ) : (
        <div className="flex-1 max-w-[1266px] w-full mx-auto px-4 sm:px-8 pt-0 pb-6 sm:pb-8 flex gap-4 justify-center">
          
          {/* LEFT COLUMN: Fixed Sticky Navigation Sidebar (Desktop) */}
          <Sidebar
            currentView={currentView}
            onSelectView={handleSelectView}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            unreadMessagesCount={unreadMessagesCount}
            badges={navBadges}
            onToast={showToast}
            onOpenSettings={() => handleSelectView('settings')}
            bookmarksCount={totalBookmarksCount}
            onOpenBookmarks={() => handleSelectView('bookmarks')}
            myCompanies={projects.filter(
              (p) =>
                p.creator?.id === currentUser.id ||
                p.creator?.handle === currentUser.handle ||
                p.id === 'proj_testing_startup_flow'
            )}
            onSelectCompany={(proj) => {
              setActiveCompanyProject(proj);
              handleSelectView('company-admin');
            }}
            onCreateCompany={() => {
              setActiveCompanyProject(null);
              handleSelectView('create-startup');
            }}
            onOpenLegal={(section) => {
              setActiveLegalSection(section);
              handleSelectView('legal');
            }}
          />

        {/* CENTER COLUMN: Main Content Area */}
        <main 
          className={`w-full min-w-0 flex-1 pt-4 sm:pt-6 pb-20 md:pb-12 ${
            currentView === 'profile' || currentView === 'messages' || (currentView === 'events' && Boolean(selectedEventId))
              ? 'max-w-[956px]' 
              : 'max-w-[640px]'
          }`}
        >
          {currentView === 'home' && (
            <div className="space-y-4 sm:space-y-5">
              {/* Post Composer Card */}
              <PostComposer
                currentUser={currentUser}
                onOpenModal={(mode) => {
                  setCreateInitialMode(mode);
                  setIsCreateModalOpen(true);
                }}
              />

              {/* Feed Posts */}
              <div className="space-y-4">
                {displayedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={currentUser}
                    onLike={handleLikePost}
                    onBookmark={handleBookmarkPost}
                    onRepost={handleRepost}
                    onAddComment={handleAddComment}
                    onShare={setSharingPost}
                    onDelete={handleDeletePost}
                    onAuthorClick={handleUserClick}
                    onHashtagClick={handleHashtagClick}
                    onOpenJob={handleOpenJobFromPost}
                    onOpenEvent={handleOpenEventFromPost}
                    onToast={showToast}
                    availableUsers={Object.values(MOCK_USERS)}
                  />
                ))}
              </div>
            </div>
          )}

          {currentView === 'articles' && (
            <ArticlesView
              articles={articles}
              currentUser={currentUser}
              onAuthorClick={handleUserClick}
              selectedCategory={selectedArticleCategory}
              onSelectCategory={setSelectedArticleCategory}
              activeArticle={activeArticleForReader}
              onSelectArticle={setActiveArticleForReader}
              savedArticles={savedArticleIds}
              onToggleSaveArticle={handleToggleSaveArticle}
              clappedArticles={clappedArticles}
              onClap={handleClapArticle}
              onShareArticle={setSharingArticle}
              onToast={showToast}
            />
          )}

          {currentView === 'jobs' && (
            <JobsView
              jobs={jobs}
              onApply={handleApplyJob}
              onSaveJob={handleSaveJob}
              onReshareJob={handleReshareJob}
              onToast={showToast}
              initialJobId={initialJobIdForJobsView}
              onActiveJobChange={setInitialJobIdForJobsView}
            />
          )}

          {currentView === 'messages' && (
            <MessagesView
              conversations={conversations}
              currentUser={currentUser}
              onSendMessage={handleSendMessage}
              onCreateMailThread={handleCreateMailThread}
              contacts={Object.values(MOCK_USERS)}
              onUserClick={handleUserClick}
              onToast={showToast}
              initialConversationId={activeConversationIdForMessagesView}
              onMarkConversationRead={handleMarkConversationRead}
            />
          )}

          {currentView === 'network' && (
            <NetworkView
              currentUser={currentUser}
              suggestions={suggestions}
              onToggleFollow={handleToggleFollow}
              onUserClick={handleUserClick}
            />
          )}

          {currentView === 'events' && (
            <EventsView
              events={events}
              onToggleAttend={handleToggleAttendEvent}
              onShareEvent={setSharingEvent}
              onOrganizerClick={handleUserClick}
              selectedEventId={selectedEventId}
              onSelectEventId={setSelectedEventId}
              onMessageHost={(evt) => {
                handleSelectView('messages');
                showToast(`Opened messages to contact ${evt.organizer.name}`);
              }}
              onToast={showToast}
            />
          )}

          {currentView === 'bookmarks' && (
            <BookmarksView
              bookmarkedPosts={bookmarkedPosts}
              bookmarkedJobs={bookmarkedJobs}
              bookmarkedArticles={bookmarkedArticles}
              onToggleBookmark={handleBookmarkPost}
              onToggleSaveJob={handleSaveJob}
              onToggleSaveArticle={handleToggleSaveArticle}
              onLikePost={handleLikePost}
              onSelectPost={(postId) => {
                handleSelectView('home');
                setTimeout(() => {
                  const el = document.getElementById(`post-${postId}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 150);
              }}
              onSelectJob={(job) => {
                setInitialJobIdForJobsView(job.id);
                handleSelectView('jobs');
                showToast(`Viewing job: ${job.title}`);
              }}
              onSelectArticle={(art) => {
                setActiveArticleForReader(art);
                setCurrentView('articles');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectUser={handleUserClick}
              onSharePost={setSharingPost}
              onExploreFeed={() => handleSelectView('home')}
              onToast={showToast}
            />
          )}

          {currentView === 'search' && (
            <SearchView
              query={searchQuery}
              onQueryChange={setSearchQuery}
              activeFilter={searchFilter}
              onFilterChange={setSearchFilter}
              users={Object.values(MOCK_USERS)}
              projects={projects}
              articles={articles}
              jobs={jobs}
              posts={posts}
              onSelectUser={handleUserClick}
              onSelectArticle={(art) => {
                setActiveArticleForReader(art);
                setCurrentView('articles');
              }}
              onSelectJob={(job) => {
                setCurrentView('jobs');
              }}
            />
          )}

          {currentView === 'profile' && (
            <ProfileView
              key={`${(viewingProfileUser || currentUser).id}-${profileVisitKey}`}
              user={viewingProfileUser || currentUser}
              posts={posts}
              articles={articles}
              projects={projects}
              onOpenCreateStartup={() => {
                setActiveCompanyProject(null);
                handleSelectView('create-startup');
              }}
              onOpenCompanyAdmin={(proj) => {
                setActiveCompanyProject(proj);
                handleSelectView('company-admin');
              }}
              currentUser={currentUser}
              onUpdateProfile={handleUpdateProfile}
              onLikePost={handleLikePost}
              onBookmarkPost={handleBookmarkPost}
              onRepostPost={handleRepost}
              onAddComment={handleAddComment}
              onSharePost={setSharingPost}
              onDeletePost={handleDeletePost}
              onUserClick={handleUserClick}
              onHashtagClick={handleHashtagClick}
              onOpenJob={handleOpenJobFromPost}
              onOpenEvent={handleOpenEventFromPost}
              onSelectArticle={(art) => {
                setActiveArticleForReader(art);
                setCurrentView('articles');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToMessages={(targetUser) => {
                handleSelectView('messages');
              }}
              onToast={showToast}
            />
          )}

          {currentView === 'hashtag' && (
            <HashtagView
              tag={activeHashtag}
              posts={posts}
              currentUser={currentUser}
              availableUsers={Object.values(MOCK_USERS)}
              followedTags={followedHashtags}
              onToggleFollowTag={handleToggleFollowHashtag}
              onSelectTag={handleHashtagClick}
              onBack={() => handleSelectView(previousView === 'hashtag' ? 'home' : (previousView || 'home'))}
              onLike={handleLikePost}
              onBookmark={handleBookmarkPost}
              onRepost={handleRepost}
              onAddComment={handleAddComment}
              onShare={setSharingPost}
              onDelete={handleDeletePost}
              onAuthorClick={handleUserClick}
              onOpenJob={handleOpenJobFromPost}
              onOpenEvent={handleOpenEventFromPost}
              onCreatePostWithTag={(tag) => {
                setCreateInitialMode('photo');
                setCreateInitialText(`\n\n#${tag} `);
                setIsCreateModalOpen(true);
              }}
              onToast={showToast}
            />
          )}

          {currentView === 'groups' && (
            <GroupsView
              groups={groups}
              currentUser={currentUser}
              availableUsers={Object.values(MOCK_USERS)}
              onCreateGroup={handleCreateGroup}
              onToggleJoinGroup={handleToggleJoinGroup}
              onAddGroupPost={handleAddGroupPost}
              onToggleLikeGroupPost={handleToggleLikeGroupPost}
              onVoteGroupPoll={handleVoteGroupPoll}
              onDeleteGroupPost={handleDeleteGroupPost}
              onUserClick={handleUserClick}
              onToast={showToast}
            />
          )}
        </main>

        {/* RIGHT COLUMN: Articles Sidebar (Categories Grid & Article Intelligence) on Articles Page, OR Roles & People on other pages */}
        {currentView !== 'profile' && currentView !== 'messages' && !(currentView === 'events' && selectedEventId) && (
          currentView === 'articles' ? (
            <aside className="w-[300px] shrink-0 hidden lg:flex flex-col gap-3 sticky top-14 pt-4 sm:pt-6 self-start z-10 select-none">
              <ArticlesSidebarWidget
                articles={articles}
                selectedCategory={selectedArticleCategory}
                onSelectCategory={(cat) => {
                  setSelectedArticleCategory(cat);
                  setActiveArticleForReader(null);
                }}
                savedCount={Object.values(savedArticleIds).filter(Boolean).length}
                onSelectArticle={(art) => {
                  setActiveArticleForReader(art);
                }}
                onAuthorClick={handleUserClick}
                onToast={showToast}
              />
            </aside>
          ) : currentView === 'jobs' ? (
            <aside className="w-[300px] shrink-0 hidden lg:flex flex-col gap-4 sticky top-14 pt-4 sm:pt-6 h-[calc(100vh-3.5rem)] overflow-y-auto no-scrollbar self-start pb-8">
              {/* 1. Startups */}
              <StartupsSidebarWidget
                startups={projects}
                onToggleFollow={handleToggleFollowProject}
                onSelectStartup={(startup) => {
                  setActiveCompanyProject(startup);
                  handleSelectView('company-admin');
                }}
                onSeeAll={() => {
                  setSearchQuery('');
                  setSearchFilter('projects');
                  handleSelectView('search');
                }}
              />

              {/* 2. Similar jobs */}
              <SimilarJobsWidget
                jobs={jobs}
                activeJobId={initialJobIdForJobsView}
                onSelectJob={(jobId) => {
                  setInitialJobIdForJobsView(jobId);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToggleSaveJob={handleSaveJob}
                onSeeAll={() => {
                  setInitialJobIdForJobsView(undefined);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />

              {/* 3. Chess Game Promotional Widget */}
              <PromotionalWidget onToast={showToast} />
            </aside>
          ) : (
            <aside className="w-[300px] shrink-0 hidden lg:flex flex-col gap-4 sticky top-14 pt-4 sm:pt-6 h-[calc(100vh-3.5rem)] overflow-y-auto no-scrollbar self-start pb-8">
              {/* 1. Roles for you */}
              <RolesForYouWidget
                onSeeAll={() => {
                  setInitialJobIdForJobsView(undefined);
                  handleSelectView('jobs');
                }}
                onSelectJob={(roleTitle) => {
                  setInitialJobIdForJobsView(roleTitle);
                  handleSelectView('jobs');
                  showToast(`Viewing roles related to "${roleTitle}"`);
                }}
                onToast={showToast}
              />

              {/* 2. People to Follow */}
              <PeopleSuggestions
                suggestions={suggestions}
                onToggleFollow={handleToggleFollow}
                onSeeAll={() => handleSelectView('network')}
                onUserClick={handleUserClick}
              />

              {/* 3. Chess Game Promotional Widget */}
              <PromotionalWidget onToast={showToast} />
            </aside>
          )
        )}

      </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION (Mobile only, translucent with blur) */}
      <MobileBottomNav
        currentView={currentView}
        onSelectView={handleSelectView}
        onOpenCreateModal={() => {
          setCreateInitialMode(undefined);
          setIsCreateModalOpen(true);
        }}
        badges={navBadges}
      />

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setCreateInitialText(undefined);
        }}
        currentUser={currentUser}
        onPublish={handlePublishPost}
        initialMode={createInitialMode}
        initialText={createInitialText}
      />

      {/* Share Post Modal */}
      <ShareModal
        post={sharingPost}
        isOpen={Boolean(sharingPost)}
        onClose={() => setSharingPost(null)}
        onToast={showToast}
        onRepost={(id) => {
          setSharingPost(null);
          handleRepost(id);
        }}
        onShareToMessages={(post) => {
          handleSelectView('messages');
          showToast(`Prepared message link for @${post.author.handle}`);
        }}
      />

      {/* Share Event Modal (Pitchers + External Socials) */}
      <ShareModal
        post={
          sharingEvent
            ? {
                id: sharingEvent.id,
                author: sharingEvent.organizer,
                createdAt: sharingEvent.date,
                title: sharingEvent.title,
                content: sharingEvent.description,
                categoryTag: sharingEvent.category,
                postType: 'event',
                eventData: {
                  title: sharingEvent.title,
                  date: sharingEvent.date,
                  time: sharingEvent.time,
                  location: sharingEvent.location,
                  isVirtual: sharingEvent.isVirtual,
                  attendeesCount: sharingEvent.attendeesCount,
                  isAttending: sharingEvent.isAttending,
                },
                likesCount: 0,
                isLiked: false,
                commentsCount: 0,
                repostsCount: 0,
                isReposted: false,
                isBookmarked: false,
                comments: [],
              }
            : null
        }
        isOpen={Boolean(sharingEvent)}
        onClose={() => setSharingEvent(null)}
        onToast={showToast}
        modalTitle="Share this Event"
        modalSubtitle="Invite others on Pitchers or share across social media"
        customUrl={sharingEvent ? `${window.location.origin}/#event-${sharingEvent.id}` : undefined}
        linkLabel="Direct Event Link"
        repostLabel="Repost Event"
        showCommentBox
        commentPlaceholder="Add a comment or invite note about this event..."
        onRepost={(_, comment) => {
          if (!sharingEvent) return;
          const eventAsPost: Post = {
            id: `event_share_${sharingEvent.id}`,
            author: sharingEvent.organizer,
            createdAt: sharingEvent.date,
            title: sharingEvent.title,
            content: sharingEvent.description,
            categoryTag: sharingEvent.category,
            postType: 'event',
            eventData: {
              title: sharingEvent.title,
              date: sharingEvent.date,
              time: sharingEvent.time,
              location: sharingEvent.location,
              isVirtual: sharingEvent.isVirtual,
              attendeesCount: sharingEvent.attendeesCount,
              isAttending: sharingEvent.isAttending,
            },
            likesCount: 0,
            isLiked: false,
            commentsCount: 0,
            repostsCount: 0,
            isReposted: false,
            isBookmarked: false,
            comments: [],
          };
          setSharingEvent(null);
          if (comment) {
            handleConfirmRepost(eventAsPost, comment, 'quote');
          } else {
            setRepostingPost(eventAsPost);
          }
        }}
        onShareToMessages={(_, comment) => {
          if (!sharingEvent) return;
          handleSelectView('messages');
          showToast(
            comment
              ? `Prepared event invite for "${sharingEvent.title}" with your comment`
              : `Prepared event invite for "${sharingEvent.title}"`
          );
        }}
      />

      {/* Share Article Modal (with optional comment box) */}
      <ShareModal
        post={
          sharingArticle
            ? {
                id: sharingArticle.id,
                author: sharingArticle.author,
                createdAt: sharingArticle.publishedAt,
                title: sharingArticle.title,
                content: sharingArticle.excerpt || sharingArticle.subtitle,
                categoryTag: `📝 ${sharingArticle.category} · ${sharingArticle.readTime}`,
                isEditorial: true,
                postType: 'article',
                mediaUrl: sharingArticle.coverImage,
                mediaType: sharingArticle.coverImage ? 'image' : undefined,
                likesCount: 0,
                isLiked: false,
                commentsCount: 0,
                repostsCount: 0,
                isReposted: false,
                isBookmarked: false,
                comments: [],
              }
            : null
        }
        isOpen={Boolean(sharingArticle)}
        onClose={() => setSharingArticle(null)}
        onToast={showToast}
        modalTitle="Share this Article"
        modalSubtitle="Share with a comment on Pitchers or across social media"
        customUrl={sharingArticle ? `${window.location.origin}/#article-${sharingArticle.id}` : undefined}
        linkLabel="Direct Article Link"
        repostLabel="Repost Article"
        showCommentBox
        commentPlaceholder="Add a comment or key takeaway about this article..."
        onRepost={(_, comment) => {
          if (!sharingArticle) return;
          const articleAsPost: Post = {
            id: `article_share_${sharingArticle.id}`,
            author: sharingArticle.author,
            createdAt: sharingArticle.publishedAt,
            title: sharingArticle.title,
            content: sharingArticle.excerpt || sharingArticle.subtitle,
            categoryTag: `📝 ${sharingArticle.category} · ${sharingArticle.readTime}`,
            isEditorial: true,
            postType: 'article',
            mediaUrl: sharingArticle.coverImage,
            mediaType: sharingArticle.coverImage ? 'image' : undefined,
            likesCount: 0,
            isLiked: false,
            commentsCount: 0,
            repostsCount: 0,
            isReposted: false,
            isBookmarked: false,
            comments: [],
          };
          setSharingArticle(null);
          if (comment) {
            handleConfirmRepost(articleAsPost, comment, 'quote');
          } else {
            setRepostingPost(articleAsPost);
          }
        }}
        onShareToMessages={(_, comment) => {
          if (!sharingArticle) return;
          handleSelectView('messages');
          showToast(
            comment
              ? `Prepared article "${sharingArticle.title}" with your comment`
              : `Prepared article "${sharingArticle.title}" to share`
          );
        }}
      />

      {/* Repost Modal (with optional commentary text & instant repost) */}
      <RepostModal
        post={repostingPost}
        currentUser={currentUser}
        isOpen={Boolean(repostingPost)}
        onClose={() => setRepostingPost(null)}
        onConfirmRepost={handleConfirmRepost}
        onUndoRepost={handleUndoRepost}
      />

      {/* Header Edit Profile Modal */}
      <EditProfileModal
        isOpen={isHeaderEditProfileOpen}
        onClose={() => setIsHeaderEditProfileOpen(false)}
        user={currentUser}
        onSave={handleUpdateProfile}
      />

      {/* Create a Startup Modal */}
      <CreateStartupModal
        isOpen={isCreateStartupModalOpen}
        onClose={() => setIsCreateStartupModalOpen(false)}
        currentUser={currentUser}
        onCreateStartup={handleCreateStartup}
        onToast={showToast}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <span className="w-2 h-2 rounded-full bg-[#FFC928]" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
