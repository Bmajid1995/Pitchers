import React from 'react';
import { 
  Home, 
  FileText, 
  Briefcase, 
  Users, 
  Calendar, 
  Mail, 
  UsersRound,
  Sun,
  Moon,
  Bookmark,
  Plus
} from 'lucide-react';
import { ViewType, NavBadges, Project, LegalSection } from '../../types';

interface SidebarProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  unreadMessagesCount?: number;
  badges?: NavBadges;
  onToast?: (msg: string) => void;
  onOpenSettings?: () => void;
  bookmarksCount?: number;
  onOpenBookmarks?: () => void;
  myCompanies?: Project[];
  onSelectCompany?: (project: Project) => void;
  onCreateCompany?: () => void;
  onOpenLegal?: (section: LegalSection) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  isDark,
  onToggleTheme,
  unreadMessagesCount = 3,
  badges,
  onToast,
  onOpenSettings,
  bookmarksCount = 0,
  onOpenBookmarks,
  myCompanies = [],
  onSelectCompany,
  onCreateCompany,
  onOpenLegal,
}) => {
  const navItems = [
    { id: 'home' as ViewType, label: 'Home', icon: Home, badge: badges?.home ?? 4 },
    { id: 'articles' as ViewType, label: 'Articles', icon: FileText, badge: badges?.articles ?? 6 },
    { id: 'jobs' as ViewType, label: 'Jobs', icon: Briefcase, badge: badges?.jobs ?? 5 },
    { id: 'network' as ViewType, label: 'Network', icon: Users, badge: badges?.network ?? 2 },
    { id: 'events' as ViewType, label: 'Events', icon: Calendar, badge: badges?.events ?? 3 },
    { id: 'messages' as ViewType, label: 'Messages', icon: Mail, badge: badges?.messages ?? unreadMessagesCount ?? 3 },
    { id: 'groups' as ViewType, label: 'Groups', icon: UsersRound, badge: badges?.groups },
  ];

  return (
    <aside className="w-[230px] shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] hidden md:flex flex-col justify-between py-5 px-3.5 bg-[#111216] border-r border-neutral-800/80 text-neutral-300 select-none z-20 overflow-y-auto no-scrollbar">
      <div className="space-y-4">
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => onSelectView('home')}
          className="flex items-center gap-2.5 px-2 focus:outline-none group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FFC928] text-neutral-950 font-bold flex items-center justify-center text-sm font-serif shadow-xs transition-transform group-hover:scale-105">
            Pi
          </div>
          <span className="font-serif italic text-xl font-bold tracking-tight text-white">
            Pitchers.
          </span>
        </button>

        {/* Primary Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FFC928] text-neutral-950 shadow-xs'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60 font-medium'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] ${isActive ? 'text-neutral-950 stroke-[2.2]' : 'text-neutral-400 stroke-[1.8]'}`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 ? (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 flex items-center justify-center text-xs font-bold rounded-full tabular-nums ${
                      isActive ? 'bg-neutral-950 text-[#FFC928]' : 'bg-[#FFC928] text-neutral-950 shadow-xs'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Secondary Links: Bookmarks */}
        <div className="space-y-1 pt-2 px-1 border-t border-neutral-800/60 text-xs font-medium">
          <button
            type="button"
            onClick={() => (onOpenBookmarks ? onOpenBookmarks() : onSelectView('bookmarks'))}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors cursor-pointer group ${
              currentView === 'bookmarks'
                ? 'bg-[#FFC928] text-neutral-950 font-bold shadow-xs'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/40'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Bookmark
                className={`w-4 h-4 transition-colors ${
                  currentView === 'bookmarks'
                    ? 'text-neutral-950 stroke-[2.2]'
                    : 'text-neutral-400 group-hover:text-[#FFC928] group-hover:fill-[#FFC928]/20'
                }`}
              />
              <span>Bookmarks</span>
            </div>
            <span
              className={`tabular-nums font-bold px-1.5 py-0.5 rounded-full text-[11px] transition-all ${
                currentView === 'bookmarks'
                  ? 'bg-neutral-950 text-[#FFC928]'
                  : bookmarksCount > 0
                  ? 'bg-[#FFC928] text-neutral-950 shadow-2xs font-extrabold'
                  : 'text-neutral-500'
              }`}
            >
              {bookmarksCount}
            </span>
          </button>
        </div>

        {/* ========================================================
            MY PAGES CARD: LinkedIn Style (Appears when company created)
            ======================================================== */}
        {myCompanies.length > 0 && (
          <div className="mx-0.5 bg-[#17191E] border border-neutral-800/90 rounded-2xl p-3 shadow-2xs space-y-2.5 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800/70">
              <button
                type="button"
                onClick={() => onSelectView('my-companies')}
                className="text-[12.5px] font-bold text-white hover:text-[#FFC928] transition-colors cursor-pointer text-left tracking-tight"
              >
                My pages ({myCompanies.length})
              </button>
              {onCreateCompany && (
                <button
                  type="button"
                  onClick={onCreateCompany}
                  className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  title="Create a new company page"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* List of Pages */}
            <div className="space-y-2.5">
              {myCompanies.slice(0, 3).map((company) => (
                <div
                  key={company.id}
                  onClick={() => onSelectCompany?.(company)}
                  className="group cursor-pointer space-y-1.5"
                >
                  {/* Logo + Company Name */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-[7px] bg-[#0E1015] border border-neutral-700/80 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs group-hover:border-[#FFC928]/60 transition-colors">
                      {company.logo ? (
                        <img src={company.logo} alt={company.title} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[11px] font-bold text-[#FFC928]">
                          {company.title.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="text-[12px] font-bold text-neutral-200 group-hover:text-[#FFC928] transition-colors truncate">
                      {company.title}
                    </span>
                  </div>

                  {/* Activity Row with Blue 0 matching LinkedIn */}
                  <div className="flex items-center justify-between text-[11px] pl-0.5 pb-1 border-b border-neutral-800/50 last:border-b-0">
                    <span className="text-neutral-400 font-medium">Activity</span>
                    <span className="text-[#38BDF8] font-bold tabular-nums">0</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>

      {/* Bottom Area: Theme Toggle & Legal Footer */}
      <div className="pt-4 space-y-2.5">

        {/* Theme mode toggle */}
        <div className="flex items-center justify-between px-2 text-[11px] text-neutral-500">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer py-1"
            title="Toggle Light / Dark mode"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-[#FFC928]" /> : <Moon className="w-3.5 h-3.5 text-neutral-400" />}
            <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
          <span className="text-[10px] font-medium tracking-wider text-neutral-500 uppercase">BETA</span>
        </div>

        {/* Terms · Privacy & Copyright Footer */}
        <div className="pt-2.5 px-2 border-t border-neutral-800/70 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
            <button
              type="button"
              onClick={() => onOpenLegal?.('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span className="text-neutral-600 select-none" aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => onOpenLegal?.('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy
            </button>
          </div>
          <p className="text-[10.5px] text-neutral-500 tracking-tight">
            © 2026 Pitchers Inc
          </p>
        </div>
      </div>
    </aside>
  );
};
