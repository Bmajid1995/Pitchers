import React from 'react';
import { Home, Search, Plus, Users, User as UserIcon } from 'lucide-react';
import { ViewType, NavBadges } from '../../types';
import { Badge } from '../common/Badge';

interface MobileBottomNavProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  onOpenCreateModal: () => void;
  badges?: NavBadges;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onSelectView,
  onOpenCreateModal,
  badges,
}) => {
  return (
    <div className="md:hidden fixed bottom-3 left-4 right-4 z-40">
      <nav className="mx-auto max-w-md bg-white/90 dark:bg-[#161B22]/90 backdrop-blur-lg border border-slate-200/80 dark:border-neutral-800/80 rounded-2xl shadow-lg px-3 py-2 flex items-center justify-around transition-all">
        <button
          onClick={() => onSelectView('home')}
          className={`relative flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
            currentView === 'home'
              ? 'text-neutral-900 dark:text-white font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
          aria-label="Home Feed"
        >
          <div className="relative">
            <Home className="w-5 h-5" strokeWidth={currentView === 'home' ? 2.4 : 1.8} />
            {badges?.home && badges.home > 0 ? (
              <span className="absolute -top-1.5 -right-2 px-1 min-w-[15px] h-[15px] flex items-center justify-center rounded-full bg-[#FFC928] text-neutral-950 font-bold text-[9px] shadow-2xs">
                {badges.home}
              </span>
            ) : null}
          </div>
          <span className="text-[10px]">Home</span>
        </button>

        <button
          onClick={() => onSelectView('search')}
          className={`relative flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
            currentView === 'search'
              ? 'text-neutral-900 dark:text-white font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
          aria-label="Search"
        >
          <div className="relative">
            <Search className="w-5 h-5" strokeWidth={currentView === 'search' ? 2.4 : 1.8} />
            {badges?.search && badges.search > 0 ? (
              <span className="absolute -top-1.5 -right-2 px-1 min-w-[15px] h-[15px] flex items-center justify-center rounded-full bg-[#FFC928] text-neutral-950 font-bold text-[9px] shadow-2xs">
                {badges.search}
              </span>
            ) : null}
          </div>
          <span className="text-[10px]">Search</span>
        </button>

        {/* Emphasized Create Button */}
        <button
          onClick={onOpenCreateModal}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-[#FFC928] text-neutral-950 shadow-md hover:bg-[#F0BC1F] active:scale-95 transition-transform -mt-3 ring-4 ring-white dark:ring-[#0E1116]"
          aria-label="Create new pitch or post"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
        </button>

        <button
          onClick={() => onSelectView('network')}
          className={`relative flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
            currentView === 'network'
              ? 'text-neutral-900 dark:text-white font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
          aria-label="Network"
        >
          <div className="relative">
            <Users className="w-5 h-5" strokeWidth={currentView === 'network' ? 2.4 : 1.8} />
            {badges?.network && badges.network > 0 ? (
              <span className="absolute -top-1.5 -right-2 px-1 min-w-[15px] h-[15px] flex items-center justify-center rounded-full bg-[#FFC928] text-neutral-950 font-bold text-[9px] shadow-2xs">
                {badges.network}
              </span>
            ) : null}
          </div>
          <span className="text-[10px]">Network</span>
        </button>

        <button
          onClick={() => onSelectView('profile')}
          className={`relative flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
            currentView === 'profile'
              ? 'text-neutral-900 dark:text-white font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
          aria-label="Profile"
        >
          <UserIcon className="w-5 h-5" strokeWidth={currentView === 'profile' ? 2.4 : 1.8} />
          <span className="text-[10px]">Profile</span>
        </button>
      </nav>
    </div>
  );
};
