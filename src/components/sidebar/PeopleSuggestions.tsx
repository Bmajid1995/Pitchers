import React from 'react';
import { Check } from 'lucide-react';
import { User } from '../../types';
import { Avatar } from '../common/Avatar';

interface PeopleSuggestionsProps {
  suggestions: User[];
  onToggleFollow: (userId: string) => void;
  onSeeAll: () => void;
  onUserClick?: (user: User) => void;
}

export const PeopleSuggestions: React.FC<PeopleSuggestionsProps> = ({
  suggestions,
  onToggleFollow,
  onSeeAll,
  onUserClick,
}) => {
  // Fallback defaults matching screenshot if suggestions list doesn't have these exact 3
  const defaultItems: User[] = [
    {
      id: 'user_liam',
      name: 'Liam Carter',
      handle: 'liamcarter',
      role: 'Head of Design at Halden · 3 mutual',
      company: 'Halden',
      bio: 'Head of Design at Halden',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      followersCount: 640,
      followingCount: 210,
      postsCount: 16,
      connectionsCount: 310,
      mutualConnections: 3,
      isFollowing: false,
    },
    {
      id: 'user_sneha',
      name: 'Sneha Reddy',
      handle: 'snehareddy',
      role: 'UX Researcher at Orbit · 5 mutual',
      company: 'Orbit',
      bio: 'UX Researcher at Orbit',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      followersCount: 520,
      followingCount: 185,
      postsCount: 12,
      connectionsCount: 280,
      mutualConnections: 5,
      isFollowing: false,
    },
    {
      id: 'user_arjun',
      name: 'Arjun Mehta',
      handle: 'arjunmehta',
      role: 'Founder at Kite · Followed by Sophie',
      company: 'Kite',
      bio: 'Founder at Kite',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
      followersCount: 910,
      followingCount: 240,
      postsCount: 29,
      connectionsCount: 440,
      mutualConnections: 4,
      isFollowing: false,
    },
  ];

  // Merge with real state if user toggles follow
  const items = suggestions.length >= 3 
    ? suggestions.slice(0, 3).map((s, idx) => ({
        ...s,
        role: s.mutualConnections 
          ? `${s.role || 'Creator'} · ${s.mutualConnections} mutual`
          : defaultItems[idx]?.role || s.role || 'Founder & Designer',
      }))
    : defaultItems;

  return (
    <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-1">
        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
          People to follow
        </h3>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          See all
        </button>
      </div>

      {/* Suggested Users List */}
      <div className="space-y-3">
        {items.map((user) => {
          const isFollowing = user.isFollowing;
          return (
            <div key={user.id} className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onUserClick?.(user as unknown as User)}
                className="flex items-center gap-3 min-w-0 text-left group flex-1 focus:outline-none cursor-pointer"
              >
                <Avatar src={user.avatar} name={user.name} size="sm" className="w-8 h-8 rounded-full shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-neutral-900 dark:text-white truncate group-hover:underline leading-snug">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {user.role}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onToggleFollow(user.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all shrink-0 active:scale-95 cursor-pointer ${
                  isFollowing
                    ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white border border-transparent'
                    : 'border border-gray-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800'
                }`}
                title={isFollowing ? 'Following' : `Follow ${user.name}`}
                aria-label={isFollowing ? `Following ${user.name}` : `Follow ${user.name}`}
              >
                {isFollowing ? (
                  <span className="flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    <span>Following</span>
                  </span>
                ) : (
                  <span>Follow</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
