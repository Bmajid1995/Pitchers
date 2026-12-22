import { Post, User, Job, Conversation, PitchEvent, NotificationItem, Project, GroupItem } from '../types';
import { INITIAL_POSTS, COMPANY_DEMO_POSTS, INITIAL_SUGGESTIONS, MOCK_JOBS, MOCK_CONVERSATIONS, MOCK_EVENTS, MOCK_NOTIFICATIONS, CURRENT_USER, MOCK_PROJECTS, MOCK_GROUPS } from '../data/mockData';

const STORAGE_KEYS = {
  POSTS: 'pitchers_posts_v3',
  COMPANY_POSTS_SEEDED: 'pitchers_company_posts_seeded_v1',
  SUGGESTIONS: 'pitchers_suggestions_v1',
  CURRENT_USER: 'pitchers_current_user_v1',
  JOBS: 'pitchers_jobs_v1',
  CONVERSATIONS: 'pitchers_conversations_v1',
  EVENTS: 'pitchers_events_v1',
  NOTIFICATIONS: 'pitchers_notifications_v1',
  PROJECTS: 'pitchers_projects_v1',
  GROUPS: 'pitchers_groups_v1',
  THEME: 'pitchers_theme_mode',
};

export const getStoredPosts = (): Post[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.POSTS);
    const alreadySeeded = localStorage.getItem(STORAGE_KEYS.COMPANY_POSTS_SEEDED) === '1';

    if (raw) {
      const parsed: Post[] = JSON.parse(raw);
      if (!alreadySeeded) {
        const existingIds = new Set(parsed.map((p) => p.id));
        const missingDemo = COMPANY_DEMO_POSTS.filter((p) => !existingIds.has(p.id));
        const merged = [...missingDemo, ...parsed];
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(merged));
        localStorage.setItem(STORAGE_KEYS.COMPANY_POSTS_SEEDED, '1');
        return merged;
      }
      return parsed;
    }

    localStorage.setItem(STORAGE_KEYS.COMPANY_POSTS_SEEDED, '1');
  } catch (e) {
    console.error('Error reading posts from storage', e);
  }
  return [...COMPANY_DEMO_POSTS, ...INITIAL_POSTS];
};

export const saveStoredPosts = (posts: Post[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  } catch (e) {
    console.error('Error saving posts to storage', e);
  }
};

export const getStoredSuggestions = (): User[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUGGESTIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading suggestions', e);
  }
  return INITIAL_SUGGESTIONS;
};

export const saveStoredSuggestions = (users: User[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SUGGESTIONS, JSON.stringify(users));
  } catch (e) {
    console.error('Error saving suggestions', e);
  }
};

export const getStoredCurrentUser = (): User => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.handle === 'chnouman' && parsed.experiences) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading current user', e);
  }
  return CURRENT_USER;
};

export const saveStoredCurrentUser = (user: User) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } catch (e) {
    console.error('Error saving current user', e);
  }
};

export const getStoredJobs = (): Job[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.JOBS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading jobs', e);
  }
  return MOCK_JOBS;
};

export const saveStoredJobs = (jobs: Job[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
  } catch (e) {
    console.error('Error saving jobs', e);
  }
};

export const getStoredConversations = (): Conversation[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading conversations', e);
  }
  return MOCK_CONVERSATIONS;
};

export const saveStoredConversations = (conversations: Conversation[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
  } catch (e) {
    console.error('Error saving conversations', e);
  }
};

export const getStoredEvents = (): PitchEvent[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading events', e);
  }
  return MOCK_EVENTS;
};

export const saveStoredEvents = (events: PitchEvent[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  } catch (e) {
    console.error('Error saving events', e);
  }
};

export const getStoredNotifications = (): NotificationItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading notifications', e);
  }
  return MOCK_NOTIFICATIONS;
};

export const saveStoredNotifications = (notifs: NotificationItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  } catch (e) {
    console.error('Error saving notifications', e);
  }
};

export const getStoredProjects = (): Project[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading projects', e);
  }
  return MOCK_PROJECTS;
};

export const saveStoredProjects = (projects: Project[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  } catch (e) {
    console.error('Error saving projects', e);
  }
};

export const getStoredGroups = (): GroupItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GROUPS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading groups', e);
  }
  return MOCK_GROUPS;
};

export const saveStoredGroups = (groups: GroupItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  } catch (e) {
    console.error('Error saving groups', e);
  }
};
