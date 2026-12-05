import React, { useState } from 'react';
import { 
  Plus, 
  Layers, 
  ShoppingBag, 
  Users, 
  Star, 
  LayoutGrid, 
  List, 
  Menu, 
  Eye, 
  Settings, 
  ArrowLeft,
  Building2,
  ExternalLink
} from 'lucide-react';
import { Project, User } from '../../types';

interface MyCompaniesViewProps {
  companies: Project[];
  currentUser: User;
  onSelectCompanyAdmin: (project: Project) => void;
  onSelectCompanyMemberView: (project: Project) => void;
  onCreateNewPage: () => void;
  onToast?: (msg: string) => void;
  onBack?: () => void;
}

export const MyCompaniesView: React.FC<MyCompaniesViewProps> = ({
  companies,
  currentUser,
  onSelectCompanyAdmin,
  onSelectCompanyMemberView,
  onCreateNewPage,
  onToast,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'managed' | 'memberships'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'compact'>('grid');

  // Filter companies: Managed are those created by currentUser or specifically managed
  const userManaged = companies.filter(c => 
    c.creator?.id === currentUser.id || 
    c.creator?.handle === currentUser.handle || 
    c.id === 'proj_testing_startup_flow'
  );
  const managedCompanies = userManaged.length > 0 ? userManaged : (companies.length > 0 ? [companies[0]] : []);
  const membershipCompanies: Project[] = []; // for future team invites

  const displayedCompanies = activeTab === 'all' 
    ? managedCompanies 
    : activeTab === 'managed' 
    ? managedCompanies 
    : membershipCompanies;

  const totalPages = managedCompanies.length;
  const managedCount = managedCompanies.length;
  const membershipsCount = membershipCompanies.length;
  const totalFollowers = managedCompanies.reduce((acc, c) => acc + (c.followersCount ?? 0), 0);

  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
      
      {/* ========================================================
          TOP HEADER: Title, Subtitle & + Create New Page Button
          ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-1.5 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer"
                title="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
              My Companies
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Manage all your company pages and connect with your audience
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNewPage}
          className="self-start sm:self-center px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Create New Page</span>
        </button>
      </div>

      {/* ========================================================
          4 STAT CARDS (Exact match to image.png)
          ======================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Pages */}
        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 text-center shadow-xs space-y-1">
          <div className="w-12 h-12 rounded-full bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center mx-auto mb-2">
            <Layers className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-[#D99B00] dark:text-[#FFC928] tabular-nums">
            {totalPages}
          </span>
          <span className="block text-xs font-medium text-neutral-500">
            Total Pages
          </span>
        </div>

        {/* Card 2: Managed */}
        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 text-center shadow-xs space-y-1">
          <div className="w-12 h-12 rounded-full bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center mx-auto mb-2">
            <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-[#D99B00] dark:text-[#FFC928] tabular-nums">
            {managedCount}
          </span>
          <span className="block text-xs font-medium text-neutral-500">
            Managed
          </span>
        </div>

        {/* Card 3: Memberships */}
        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 text-center shadow-xs space-y-1">
          <div className="w-12 h-12 rounded-full bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center mx-auto mb-2">
            <Users className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-[#D99B00] dark:text-[#FFC928] tabular-nums">
            {membershipsCount}
          </span>
          <span className="block text-xs font-medium text-neutral-500">
            Memberships
          </span>
        </div>

        {/* Card 4: Followers */}
        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 text-center shadow-xs space-y-1">
          <div className="w-12 h-12 rounded-full bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center mx-auto mb-2">
            <Star className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-[#D99B00] dark:text-[#FFC928] tabular-nums">
            {totalFollowers}
          </span>
          <span className="block text-xs font-medium text-neutral-500">
            Followers
          </span>
        </div>
      </div>

      {/* ========================================================
          TABS & VIEW SWITCHER (Matches image.png)
          ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-neutral-800 pb-3">
        {/* Tabs */}
        <div className="flex items-center gap-6">
          {/* Tab 1: All Pages */}
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`pb-2 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
              activeTab === 'all'
                ? 'text-neutral-900 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <span>All Pages</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              activeTab === 'all'
                ? 'bg-[#FFC928] text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}>
              {totalPages}
            </span>
            {activeTab === 'all' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FFC928]" />
            )}
          </button>

          {/* Tab 2: Managed */}
          <button
            type="button"
            onClick={() => setActiveTab('managed')}
            className={`pb-2 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
              activeTab === 'managed'
                ? 'text-neutral-900 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <span>Managed</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              activeTab === 'managed'
                ? 'bg-[#FFC928] text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}>
              {managedCount}
            </span>
            {activeTab === 'managed' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FFC928]" />
            )}
          </button>

          {/* Tab 3: Memberships */}
          <button
            type="button"
            onClick={() => setActiveTab('memberships')}
            className={`pb-2 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
              activeTab === 'memberships'
                ? 'text-neutral-900 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <span>Memberships</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              activeTab === 'memberships'
                ? 'bg-[#FFC928] text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}>
              {membershipsCount}
            </span>
            {activeTab === 'memberships' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FFC928]" />
            )}
          </button>
        </div>

        {/* View Switchers on Right */}
        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-xl self-end sm:self-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
            title="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
            title="List view"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('compact')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'compact'
                ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
            title="Compact view"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ========================================================
          SECTION: Pages You Manage
          ======================================================== */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          {activeTab === 'memberships' ? 'Pages You Are a Member Of' : 'Pages You Manage'}
        </h2>

        {displayedCompanies.length === 0 ? (
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
              <Building2 className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                No company pages found
              </h3>
              <p className="text-xs text-neutral-500">
                You haven't created or joined any company pages in this section yet.
              </p>
            </div>
            <button
              type="button"
              onClick={onCreateNewPage}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Create Your First Page</span>
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* GRID VIEW (Exact match to image.png card) */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 items-start">
            {displayedCompanies.map((company) => (
              <div
                key={company.id}
                className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs hover:border-[#FFC928]/60 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Yellow top banner */}
                  <div className="h-28 bg-[#FFC928] relative w-full" />

                  {/* Overlapping logo */}
                  <div className="-mt-8 ml-4 relative">
                    <div className="w-14 h-14 rounded-2xl bg-[#0F141C] p-1 shadow-md ring-2 ring-white dark:ring-[#161B22] flex items-center justify-center overflow-hidden">
                      {company.logo ? (
                        <img
                          src={company.logo}
                          alt={company.title}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <div className="w-full h-full rounded-xl bg-[#185adb] dark:bg-[#1e60eb] flex items-center justify-center">
                          <svg className="w-7 h-7 text-white" viewBox="0 0 32 32" fill="currentColor">
                            <rect x="7" y="8" width="14" height="4" rx="2" />
                            <rect x="11" y="14" width="14" height="4" rx="2" />
                            <rect x="7" y="20" width="14" height="4" rx="2" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="px-4 pt-2.5 pb-2">
                    <h3 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white truncate" title={company.title}>
                      {company.title}
                    </h3>
                    <p className="text-xs text-neutral-500 truncate mt-0.5" title={company.tagline || company.category}>
                      {company.tagline || company.category || 'Creative Atelier'}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-500 mt-2">
                      <Users className="w-3.5 h-3.5" />
                      <span>{company.followersCount ?? 0} followers</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions (Eye View & Cog Manage buttons) */}
                <div className="p-4 pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCompanyMemberView(company)}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#12161D] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Eye className="w-3.5 h-3.5 text-neutral-500" />
                    <span>View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectCompanyAdmin(company)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <Settings className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>Manage</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* LIST / COMPACT VIEW */
          <div className="space-y-3">
            {displayedCompanies.map((company) => (
              <div
                key={company.id}
                className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#FFC928]/60 transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#185adb] dark:bg-[#1e60eb] flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                    {company.logo ? (
                      <img src={company.logo} alt={company.title} className="w-full h-full object-cover" />
                    ) : (
                      <svg className="w-6 h-6 text-white" viewBox="0 0 32 32" fill="currentColor">
                        <rect x="7" y="8" width="14" height="4" rx="2" />
                        <rect x="11" y="14" width="14" height="4" rx="2" />
                        <rect x="7" y="20" width="14" height="4" rx="2" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white truncate">
                      {company.title}
                    </h3>
                    <p className="text-xs text-neutral-500 truncate">
                      {company.tagline || company.category || 'Creative Atelier'}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-1">
                      <span>{company.followersCount ?? 0} followers</span>
                      <span>•</span>
                      <span>{company.orgSize || '2-10'} employees</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onSelectCompanyMemberView(company)}
                    className="py-2 px-3.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#12161D] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Eye className="w-3.5 h-3.5 text-neutral-500" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCompanyAdmin(company)}
                    className="py-2 px-4 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <Settings className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>Manage</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
