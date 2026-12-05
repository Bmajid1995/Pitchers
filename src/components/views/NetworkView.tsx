import React, { useState } from 'react';
import { Users, UserPlus, Check, X, MapPin, Link2 } from 'lucide-react';
import { User } from '../../types';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { MOCK_USERS } from '../../data/mockData';

interface NetworkViewProps {
  currentUser: User;
  suggestions: User[];
  onToggleFollow: (userId: string) => void;
  onUserClick?: (user: User) => void;
}

export const NetworkView: React.FC<NetworkViewProps> = ({
  currentUser,
  suggestions,
  onToggleFollow,
  onUserClick,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'invitations' | 'suggestions' | 'connections'>('all');

  // Pending connection requests
  const [pendingRequests, setPendingRequests] = useState([
    {
      id: 'req_1',
      user: {
        id: 'user_marcus',
        name: 'Marcus Vance',
        role: 'Venture Partner at NorthGrid Capital',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
        mutual: 14,
      },
      time: '3h ago',
    },
    {
      id: 'req_2',
      user: {
        id: 'user_elena',
        name: 'Elena Rostova',
        role: 'Design Director at Kroma Design System',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
        mutual: 29,
      },
      time: '1d ago',
    }
  ]);

  const [connectedUsers, setConnectedUsers] = useState<string[]>([]);

  const handleAccept = (reqId: string, name: string) => {
    setPendingRequests(prev => prev.filter(r => r.id !== reqId));
    setConnectedUsers(prev => [...prev, name]);
  };

  const handleIgnore = (reqId: string) => {
    setPendingRequests(prev => prev.filter(r => r.id !== reqId));
  };

  const networkOptions = [
    { id: 'all' as const, label: 'Overview', count: pendingRequests.length + suggestions.length },
    { id: 'invitations' as const, label: 'Invitations', count: pendingRequests.length, pulse: pendingRequests.length > 0 },
    { id: 'suggestions' as const, label: 'Discover Creators', count: suggestions.length },
    { id: 'connections' as const, label: 'My Connections', count: currentUser.connectionsCount ?? 524 },
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Stats */}
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Professional Network
          </h2>
          <p className="text-xs text-neutral-500">
            Expand your ecosystem of co-founders, angels, and design collaborators.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-right">
          <div>
            <span className="block font-bold text-neutral-900 dark:text-white text-base tabular-nums">
              {currentUser.connectionsCount || 524}
            </span>
            <span className="text-neutral-400">Connections</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-neutral-800" />
          <div>
            <span className="block font-bold text-neutral-900 dark:text-white text-base tabular-nums">
              {currentUser.followingCount}
            </span>
            <span className="text-neutral-400">Following</span>
          </div>
        </div>
      </div>

      {/* Segmented Network Options with Number Badges */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none">
        {networkOptions.map((opt) => {
          const isActive = activeTab === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setActiveTab(opt.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold shadow-2xs'
                  : 'bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span>{opt.label}</span>
              <Badge
                count={opt.count}
                variant={isActive ? 'accent' : opt.pulse ? 'accent' : 'neutral'}
                size="xs"
                pulse={opt.pulse}
              />
            </button>
          );
        })}
      </div>

      {/* Pending Invitations Section */}
      {(activeTab === 'all' || activeTab === 'invitations') && pendingRequests.length > 0 && (
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                Pending Invitations
              </h3>
              <Badge count={pendingRequests.length} variant="accent" size="xs" pulse />
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-neutral-800/80">
            {pendingRequests.map((req) => {
              const reqUserObj: User = Object.values(MOCK_USERS).find((u) => u.id === req.user.id) || {
                id: req.user.id,
                name: req.user.name,
                handle: req.user.name.toLowerCase().replace(/[^a-z0-9]+/g, ''),
                role: req.user.role,
                company: req.user.role.split(' at ')[1] || 'Pitchers Network',
                avatar: req.user.avatar,
                bio: req.user.role,
                followersCount: 420,
                followingCount: 180,
                postsCount: 14,
                connectionsCount: req.user.mutual * 12,
                mutualConnections: req.user.mutual,
              };
              return (
                <div key={req.id} className="py-3 flex items-center justify-between gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onUserClick?.(reqUserObj)}
                    className="flex items-center gap-3 text-left group cursor-pointer"
                  >
                    <Avatar src={req.user.avatar} name={req.user.name} size="md" />
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-900 dark:text-white group-hover:underline">
                        {req.user.name}
                      </h4>
                      <p className="text-[11px] text-neutral-500">
                        {req.user.role}
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        {req.user.mutual} mutual connections · {req.time}
                      </p>
                    </div>
                  </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleIgnore(req.id)}
                    className="p-1.5 px-3 rounded-lg border border-slate-200 dark:border-neutral-700 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    Ignore
                  </button>
                  <button
                    onClick={() => handleAccept(req.id, req.user.name)}
                    className="p-1.5 px-3 rounded-lg bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-semibold shadow-xs transition-transform active:scale-95"
                  >
                    Accept
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Suggested People Grid */}
      {(activeTab === 'all' || activeTab === 'suggestions') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
              Recommended Pitchers & Leaders
            </h3>
            <Badge count={suggestions.length} variant="neutral" size="xs" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {suggestions.map((user) => {
              const isFollowing = user.isFollowing;
              return (
                <div
                  key={user.id}
                  className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onUserClick?.(user)}
                      className="shrink-0 cursor-pointer focus:outline-none"
                      aria-label={`View ${user.name}'s profile`}
                    >
                      <Avatar src={user.avatar} name={user.name} size="md" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <h4
                        onClick={() => onUserClick?.(user)}
                        className="text-xs font-semibold text-neutral-900 dark:text-white truncate hover:underline cursor-pointer"
                      >
                        {user.name}
                      </h4>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {user.role}
                      </p>
                      {user.location && (
                        <p className="text-[10px] text-neutral-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-2.5 h-2.5" />
                          <span>{user.location}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] text-neutral-400 pt-1 border-t border-slate-100 dark:border-neutral-800">
                    {user.mutualConnections || 8} mutual connections
                  </div>

                  <button
                    onClick={() => onToggleFollow(user.id)}
                    className={`w-full py-1.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-95 ${
                      isFollowing
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                        : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Connect</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* My Connections Grid */}
      {(activeTab === 'connections') && (
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
              My Network Connections
            </h3>
            <Badge count={currentUser.connectionsCount || 524} variant="accent" size="xs" />
          </div>
          <p className="text-xs text-neutral-500">
            You are directly connected with {currentUser.connectionsCount || 524} industry professionals, founders, and investors across Pitchers.
          </p>
        </div>
      )}

    </div>
  );
};
