import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Sliders, 
  Check, 
  Moon, 
  Sun, 
  Globe, 
  Lock,
  Eye,
  LogOut,
  Smartphone
} from 'lucide-react';
import { User as UserType } from '../../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserType;
  isDark: boolean;
  onToggleTheme: () => void;
  onToast?: (message: string) => void;
  onUpdateUser?: (updated: Partial<UserType>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  isDark,
  onToggleTheme,
  onToast,
  onUpdateUser,
}) => {
  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'privacy' | 'appearance'>('account');

  // Form states
  const [displayName, setDisplayName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email || 'nouman@pitchers.studio');
  const [bio, setBio] = useState(currentUser.bio || currentUser.about || '');
  const [location, setLocation] = useState(currentUser.location || 'California');
  
  // Notification toggles
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pitchAlerts, setPitchAlerts] = useState(true);
  const [networkRequests, setNetworkRequests] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  // Privacy toggles
  const [isProfilePublic, setIsProfilePublic] = useState(true);
  const [showActivityStatus, setShowActivityStatus] = useState(true);
  const [allowDirectMessages, setAllowDirectMessages] = useState(true);

  if (!isOpen) return null;

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser?.({
      name: displayName.trim(),
      email: email.trim(),
      bio: bio.trim(),
      location: location.trim(),
    });
    onToast?.('Settings and profile updated successfully');
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#14171E] border border-gray-200 dark:border-neutral-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-neutral-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                Settings & Preferences
              </h3>
              <p className="text-xs text-neutral-500">
                Manage your account, privacy, notifications and appearance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content with Side Tabs */}
        <div className="flex flex-col sm:flex-row flex-1 overflow-hidden">
          
          {/* Side Tabs */}
          <div className="w-full sm:w-48 p-3 sm:border-r border-b sm:border-b-0 border-gray-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 shrink-0 flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible">
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer text-left ${
                activeTab === 'account'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs font-bold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Account & Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer text-left ${
                activeTab === 'notifications'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs font-bold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <Bell className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Notifications</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer text-left ${
                activeTab === 'privacy'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs font-bold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Privacy & Safety</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('appearance')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer text-left ${
                activeTab === 'appearance'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs font-bold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Appearance</span>
            </button>
          </div>

          {/* Active Tab Panel */}
          <div className="flex-1 p-6 overflow-y-auto space-y-5 text-xs">
            
            {/* TAB: Account & Profile */}
            {activeTab === 'account' && (
              <form onSubmit={handleSaveAccount} className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    Account Details
                  </h4>
                  <p className="text-neutral-500 text-xs">
                    Update your primary account identity and contact info.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-gray-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-gray-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. California"
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-gray-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                      Bio / Tagline
                    </label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-gray-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB: Notifications */}
            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    Notification Preferences
                  </h4>
                  <p className="text-neutral-500 text-xs">
                    Choose what alerts and digest emails you receive.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Email Notifications
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Receive important updates about your account via email
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailNotifs}
                      onChange={(e) => {
                        setEmailNotifs(e.target.checked);
                        onToast?.('Notification settings updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Pitch & Post Alerts
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Notify me when someone likes, comments, or reposts my pitches
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={pitchAlerts}
                      onChange={(e) => {
                        setPitchAlerts(e.target.checked);
                        onToast?.('Pitch alerts updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Network Connection Requests
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Get alerted when other designers and founders request to connect
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={networkRequests}
                      onChange={(e) => {
                        setNetworkRequests(e.target.checked);
                        onToast?.('Network alert settings updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Weekly Digest & Trending Pitches
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Curated weekly summary of top design launches and jobs
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={weeklyDigest}
                      onChange={(e) => {
                        setWeeklyDigest(e.target.checked);
                        onToast?.('Weekly digest updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB: Privacy & Safety */}
            {activeTab === 'privacy' && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    Privacy Controls
                  </h4>
                  <p className="text-neutral-500 text-xs">
                    Control who can see your portfolio, projects, and online presence.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Public Profile Discoverability
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Allow non-registered users and search engines to view your profile
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isProfilePublic}
                      onChange={(e) => {
                        setIsProfilePublic(e.target.checked);
                        onToast?.('Profile discoverability updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Active Presence Indicator
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Show green activity dot when you are online on Pitchers
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={showActivityStatus}
                      onChange={(e) => {
                        setShowActivityStatus(e.target.checked);
                        onToast?.('Activity presence updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 cursor-pointer">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Direct Inquiries & Messages
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        Allow members outside your 1st connections to send messages
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={allowDirectMessages}
                      onChange={(e) => {
                        setAllowDirectMessages(e.target.checked);
                        onToast?.('Direct messaging permissions updated');
                      }}
                      className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB: Appearance */}
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    Theme & Display
                  </h4>
                  <p className="text-neutral-500 text-xs">
                    Choose your interface color scheme and density.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => {
                      if (isDark) onToggleTheme();
                      onToast?.('Switched to Light mode');
                    }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                      !isDark
                        ? 'border-[#FFC928] bg-[#FFC928]/10 ring-2 ring-[#FFC928]/40'
                        : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shadow-xs">
                      <Sun className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-neutral-900 dark:text-white">Light Mode</span>
                    {!isDark && (
                      <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[2.5]" /> Active
                      </span>
                    )}
                  </div>

                  <div
                    onClick={() => {
                      if (!isDark) onToggleTheme();
                      onToast?.('Switched to Dark mode');
                    }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                      isDark
                        ? 'border-[#FFC928] bg-[#FFC928]/10 ring-2 ring-[#FFC928]/40'
                        : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#FFC928] flex items-center justify-center shadow-xs">
                      <Moon className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-neutral-900 dark:text-white">Dark Mode</span>
                    {isDark && (
                      <span className="text-[10px] text-[#B87A00] dark:text-[#FFC928] font-bold flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[2.5]" /> Active
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-gray-100 dark:border-neutral-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white block">
                      Accent Palette
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      Pitchers Signature Gold (#FFC928)
                    </span>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#FFC928] ring-2 ring-black/10 shadow-xs" />
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-neutral-50 dark:bg-neutral-900/60 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <span className="text-xs text-neutral-400">
            Pitchers Studio App v2.4
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
