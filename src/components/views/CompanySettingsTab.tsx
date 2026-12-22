import React, { useEffect, useState } from 'react';
import {
  Shield,
  Globe,
  Bell,
  Users,
  Link2,
  Copy,
  Check,
  UserPlus,
  Trash2,
  Download,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';
import { Project, User } from '../../types';
import { Avatar } from '../common/Avatar';

type AdminRole = 'Admin' | 'Editor' | 'Recruiter';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
  isOwner?: boolean;
}

interface PageSettingsState {
  publicVisibility: boolean;
  allowMessages: boolean;
  openToCollaborations: boolean;
  showInSimilarStartups: boolean;
  autoPostJobs: boolean;
  notifyFollowers: boolean;
  notifyComments: boolean;
  notifyApplications: boolean;
  notifyEvents: boolean;
  isPaused: boolean;
  team: TeamMember[];
}

interface CompanySettingsTabProps {
  project: Project;
  currentUser: User;
  onUpdateProject: (updated: Project) => void;
  onToast?: (msg: string) => void;
  onDeletePage?: () => void;
}

const getStorageKey = (projectId: string) => `pitchers_company_settings_${projectId}`;

const getDefaultSettings = (currentUser: User): PageSettingsState => ({
  publicVisibility: true,
  allowMessages: true,
  openToCollaborations: true,
  showInSimilarStartups: true,
  autoPostJobs: true,
  notifyFollowers: true,
  notifyComments: true,
  notifyApplications: true,
  notifyEvents: false,
  isPaused: false,
  team: [
    {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email || `${currentUser.handle}@pitchers.com`,
      role: 'Admin',
      avatar: currentUser.avatar,
      isOwner: true,
    },
  ],
});

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
    <div className="min-w-0">
      <p className="text-xs sm:text-[13px] font-semibold text-neutral-900 dark:text-white">
        {label}
      </p>
      <p className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
        {description}
      </p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-10 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer flex items-center ${
        checked ? 'bg-[#FFC928] justify-end' : 'bg-neutral-200 dark:bg-neutral-700 justify-start'
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-xs block transition-transform" />
    </button>
  </div>
);

export const CompanySettingsTab: React.FC<CompanySettingsTabProps> = ({
  project,
  currentUser,
  onUpdateProject,
  onToast,
  onDeletePage,
}) => {
  const [settings, setSettings] = useState<PageSettingsState>(() => {
    try {
      const saved = localStorage.getItem(getStorageKey(project.id));
      if (saved) return JSON.parse(saved);
    } catch {}
    return getDefaultSettings(currentUser);
  });

  const [slugInput, setSlugInput] = useState(
    project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  );
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRole>('Editor');
  const [confirmDeleteStep, setConfirmDeleteStep] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(project.id), JSON.stringify(settings));
    } catch {}
  }, [settings, project.id]);

  const updateSetting = <K extends keyof PageSettingsState>(
    key: K,
    value: PageSettingsState[K],
    toastMsg?: string
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (toastMsg) onToast?.(toastMsg);
  };

  const handleSaveSlug = () => {
    const clean = slugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!clean) return;
    setSlugInput(clean);
    onUpdateProject({ ...project, slug: clean });
    onToast?.(`Page URL updated to pitchers.com/company/${clean}`);
  };

  const handleCopyUrl = () => {
    const url = `https://pitchers.com/company/${slugInput}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedUrl(true);
    onToast?.('Public page URL copied');
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteEmail.trim();
    if (!cleaned) return;
    const derivedName = cleaned.includes('@')
      ? cleaned
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : cleaned;

    const newMember: TeamMember = {
      id: `tm_${Date.now()}`,
      name: derivedName,
      email: cleaned.includes('@') ? cleaned : `${cleaned.toLowerCase().replace(/\s+/g, '.')}@pitchers.com`,
      role: inviteRole,
    };

    setSettings((prev) => ({ ...prev, team: [...prev.team, newMember] }));
    setInviteEmail('');
    onToast?.(`${newMember.name} added as ${inviteRole}`);
  };

  const handleChangeRole = (id: string, role: AdminRole) => {
    setSettings((prev) => ({
      ...prev,
      team: prev.team.map((m) => (m.id === id ? { ...m, role } : m)),
    }));
    onToast?.(`Updated member role to ${role}`);
  };

  const handleRemoveMember = (id: string) => {
    const target = settings.team.find((m) => m.id === id);
    setSettings((prev) => ({ ...prev, team: prev.team.filter((m) => m.id !== id) }));
    if (target) onToast?.(`Removed ${target.name} from page admins`);
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      page: project,
      settings: {
        ...settings,
        teamCount: settings.team.length,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugInput || 'company-page'}-export.json`;
    link.click();
    URL.revokeObjectURL(url);
    onToast?.('Company page data exported');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Page Settings Header */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-1 h-5 bg-[#FFC928] rounded-full" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-tight">
              Page Settings
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Control visibility, team access, alerts, and public URL for {project.title}
            </p>
          </div>
        </div>
        {settings.isPaused && (
          <span className="px-3 py-1 rounded-full bg-amber-500/15 text-[#9A6600] dark:text-[#FFC928] text-[11px] font-bold">
            Page Paused
          </span>
        )}
      </div>

      {/* 1. Public Page URL */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Link2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Custom Page URL
            </h3>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Share a clean, memorable link to your company profile
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 flex items-center rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-neutral-50 dark:bg-neutral-900 overflow-hidden focus-within:ring-2 focus-within:ring-[#FFC928]/40 focus-within:border-[#FFC928]">
            <span className="px-3 py-2.5 text-[11px] font-medium text-neutral-400 bg-neutral-100/80 dark:bg-neutral-800/70 border-r border-slate-200 dark:border-neutral-700/80 select-none shrink-0">
              pitchers.com/company/
            </span>
            <input
              type="text"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2.5 bg-transparent text-xs sm:text-[13px] font-medium text-neutral-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedUrl ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveSlug}
              className="px-4 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
            >
              Save URL
            </button>
          </div>
        </div>
      </div>

      {/* 2. Visibility & Discovery */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-neutral-800">
          <div className="w-8 h-8 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Visibility & Discovery
            </h3>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Decide how founders, candidates, and investors interact with this page
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-neutral-800/70">
          <ToggleRow
            label="Public Page Visibility"
            description="Allow anyone on Pitchers to discover and view your company page."
            checked={settings.publicVisibility}
            onChange={(val) =>
              updateSetting(
                'publicVisibility',
                val,
                val ? 'Page is now public' : 'Page hidden from public search'
              )
            }
          />
          <ToggleRow
            label="Direct Messages to Admins"
            description="Let members send partnership, press, or hiring inquiries directly."
            checked={settings.allowMessages}
            onChange={(val) => updateSetting('allowMessages', val, 'Messaging preference saved')}
          />
          <ToggleRow
            label="Open to Collaborations & Pitches"
            description="Highlight that your team welcomes angel intros and co-building."
            checked={settings.openToCollaborations}
            onChange={(val) =>
              updateSetting('openToCollaborations', val, 'Collaboration status updated')
            }
          />
          <ToggleRow
            label="Show in Similar Startups"
            description="Feature this page inside sidebar recommendations on related startups and jobs."
            checked={settings.showInSimilarStartups}
            onChange={(val) =>
              updateSetting('showInSimilarStartups', val, 'Discovery preference saved')
            }
          />
          <ToggleRow
            label="Auto-publish Jobs to Feed"
            description="Automatically announce new open roles on your page activity stream."
            checked={settings.autoPostJobs}
            onChange={(val) => updateSetting('autoPostJobs', val, 'Job publishing preference saved')}
          />
        </div>
      </div>

      {/* 3. Admin Team & Access */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-neutral-800">
          <div className="w-8 h-8 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Admin Team & Access
            </h3>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Assign co-founders, editors, or recruiters to manage {project.title}
            </p>
          </div>
        </div>

        {/* Invite Form */}
        <form onSubmit={handleInviteMember} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Invite by name or email (e.g. alex@startup.com)"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as AdminRole)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white cursor-pointer"
          >
            <option value="Admin">Admin</option>
            <option value="Editor">Editor</option>
            <option value="Recruiter">Recruiter</option>
          </select>
          <button
            type="submit"
            disabled={!inviteEmail.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {/* Team List */}
        <div className="divide-y divide-slate-100 dark:divide-neutral-800/70">
          {settings.team.map((member) => (
            <div
              key={member.id}
              className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={member.avatar} name={member.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-neutral-900 dark:text-white truncate flex items-center gap-1.5">
                    <span>{member.name}</span>
                    {member.isOwner && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FFC928]/20 text-[#9A6600] dark:text-[#FFC928] text-[9.5px] font-bold uppercase">
                        Owner
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                    {member.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {member.isOwner ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                    <Shield className="w-3 h-3 text-[#D99B00] dark:text-[#FFC928]" />
                    Owner
                  </span>
                ) : (
                  <>
                    <select
                      value={member.role}
                      onChange={(e) => handleChangeRole(member.id, e.target.value as AdminRole)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Editor">Editor</option>
                      <option value="Recruiter">Recruiter</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      title="Remove member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Notification Preferences */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-neutral-800">
          <div className="w-8 h-8 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Notification Preferences
            </h3>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Choose which page updates notify your admin team
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-neutral-800/70">
          <ToggleRow
            label="New Follower Alerts"
            description="Notify when founders or investors follow this company page."
            checked={settings.notifyFollowers}
            onChange={(val) => updateSetting('notifyFollowers', val, 'Notification updated')}
          />
          <ToggleRow
            label="Comments & Mentions"
            description="Get alerted when someone comments on or tags your page posts."
            checked={settings.notifyComments}
            onChange={(val) => updateSetting('notifyComments', val, 'Notification updated')}
          />
          <ToggleRow
            label="Job Application Updates"
            description="Receive instant updates for new candidate applications."
            checked={settings.notifyApplications}
            onChange={(val) => updateSetting('notifyApplications', val, 'Notification updated')}
          />
          <ToggleRow
            label="Event RSVP Digests"
            description="Get a daily summary of registrations for hosted events."
            checked={settings.notifyEvents}
            onChange={(val) => updateSetting('notifyEvents', val, 'Notification updated')}
          />
        </div>
      </div>

      {/* 5. Data & Danger Zone */}
      <div className="bg-white dark:bg-[#161B22] border border-rose-200/80 dark:border-rose-900/50 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-rose-100 dark:border-rose-900/40">
          <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Data & Danger Zone
            </h3>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Export your page data, pause visibility, or permanently remove this page
            </p>
          </div>
        </div>

        <div className="space-y-3 divide-y divide-slate-100 dark:divide-neutral-800/70">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                Export Page Data
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Download a JSON snapshot of profile info and page settings.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                {settings.isPaused ? 'Resume Company Page' : 'Pause / Deactivate Page'}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Temporarily hide this page while keeping all posts, jobs, and followers intact.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateSetting(
                  'isPaused',
                  !settings.isPaused,
                  !settings.isPaused ? `${project.title} is now paused` : `${project.title} is live again`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/30 text-xs font-semibold text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer shrink-0"
            >
              {settings.isPaused ? (
                <>
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Resume Page</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-3.5 h-3.5" />
                  <span>Pause Page</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
            <div>
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                Delete Company Page
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Permanently remove {project.title} and return to your home feed.
              </p>
            </div>

            {confirmDeleteStep ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteStep(false)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToast?.(`Deleted ${project.title}`);
                    setConfirmDeleteStep(false);
                    onDeletePage?.();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeleteStep(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/30 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Page</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
