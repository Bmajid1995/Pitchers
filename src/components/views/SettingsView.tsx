import React, { useState } from 'react';
import { 
  ArrowLeft, 
  User as UserIcon, 
  Bell, 
  Shield, 
  MessageSquare, 
  Mail, 
  AlertOctagon, 
  Camera, 
  Eye, 
  EyeOff, 
  Check, 
  ShieldCheck, 
  Laptop, 
  Smartphone,
  Lock,
  Download,
  ChevronDown,
  X,
  UserX,
  Trash2
} from 'lucide-react';
import { User, ViewType } from '../../types';
import { Avatar } from '../common/Avatar';
import { ChangePhotoModal } from '../profile/ChangePhotoModal';

interface SettingsViewProps {
  currentUser: User;
  onUpdateUser: (updated: Partial<User>) => void;
  onBack: () => void;
  onSelectView: (view: ViewType) => void;
  onToast?: (message: string) => void;
}

export type SettingsTab = 
  | 'account' 
  | 'notifications' 
  | 'safety' 
  | 'communication' 
  | 'messaging' 
  | 'closing';

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onUpdateUser,
  onBack,
  onSelectView,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  // Profile Information Form State
  const [fullName, setFullName] = useState(currentUser.name || 'Ch Nouman');
  const nameParts = fullName.split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] || 'Ch');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || 'Nouman');
  const [email, setEmail] = useState(currentUser.email || 'nauman.za01@gmail.com');
  const [phone, setPhone] = useState(currentUser.phone || '+1 555 000 0000');
  const [location, setLocation] = useState(currentUser.location || 'california');
  const [website, setWebsite] = useState(currentUser.website || 'https://yoursite.com');
  const [roleHeadline, setRoleHeadline] = useState(currentUser.role || 'Lead UI/UX Architect at ScaleCraft Labs');

  // Language & Region State
  const [language, setLanguage] = useState('English (US)');
  const [timezone, setTimezone] = useState('Karachi (PKT)');

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);

  // Accessibility Form State
  const [fontSize, setFontSize] = useState<'Small' | 'Medium' | 'Large' | 'Extra Large'>('Medium');
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Notifications State
  const [notifPitchLikes, setNotifPitchLikes] = useState(true);
  const [notifComments, setNotifComments] = useState(true);
  const [notifConnections, setNotifConnections] = useState(true);
  const [notifMessages, setNotifMessages] = useState(true);
  const [notifNewsletter, setNotifNewsletter] = useState(false);

  // Safety & Privacy State
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'connections'>('public');
  const [emailVisibility, setEmailVisibility] = useState<'private' | 'connections'>('private');
  const [phoneVisibility, setPhoneVisibility] = useState<'private' | 'connections'>('private');
  const [readReceipts, setReadReceipts] = useState(true);

  // Communication Settings (Matching Screenshot 2)
  const [whoCanSendMessages, setWhoCanSendMessages] = useState<string>(() => {
    return localStorage.getItem('pitchers_comm_send_messages') || 'Everyone';
  });
  const [whoCanInviteConnect, setWhoCanInviteConnect] = useState<string>(() => {
    return localStorage.getItem('pitchers_comm_invite_connect') || 'Everyone';
  });
  const [whoCanInviteEvents, setWhoCanInviteEvents] = useState<string>(() => {
    return localStorage.getItem('pitchers_comm_invite_events') || 'Everyone';
  });
  const [whoCanInviteGroups, setWhoCanInviteGroups] = useState<string>(() => {
    return localStorage.getItem('pitchers_comm_invite_groups') || 'Everyone';
  });

  const [allowMessageRequests, setAllowMessageRequests] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_comm_allow_requests');
    return saved !== null ? saved === 'true' : true;
  });
  const [allowVoicePlayback, setAllowVoicePlayback] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_comm_voice_playback');
    return saved !== null ? saved === 'true' : false;
  });
  const [allowMessageReadReceipts, setAllowMessageReadReceipts] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_comm_read_receipts');
    return saved !== null ? saved === 'true' : true;
  });

  const handleSaveCommunication = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('pitchers_comm_send_messages', whoCanSendMessages);
    localStorage.setItem('pitchers_comm_invite_connect', whoCanInviteConnect);
    localStorage.setItem('pitchers_comm_invite_events', whoCanInviteEvents);
    localStorage.setItem('pitchers_comm_invite_groups', whoCanInviteGroups);
    localStorage.setItem('pitchers_comm_allow_requests', String(allowMessageRequests));
    localStorage.setItem('pitchers_comm_voice_playback', String(allowVoicePlayback));
    localStorage.setItem('pitchers_comm_read_receipts', String(allowMessageReadReceipts));
    onToast?.('Communication preferences saved successfully');
  };

  const handleCancelCommunication = () => {
    setWhoCanSendMessages(localStorage.getItem('pitchers_comm_send_messages') || 'Everyone');
    setWhoCanInviteConnect(localStorage.getItem('pitchers_comm_invite_connect') || 'Everyone');
    setWhoCanInviteEvents(localStorage.getItem('pitchers_comm_invite_events') || 'Everyone');
    setWhoCanInviteGroups(localStorage.getItem('pitchers_comm_invite_groups') || 'Everyone');
    const savedReq = localStorage.getItem('pitchers_comm_allow_requests');
    setAllowMessageRequests(savedReq !== null ? savedReq === 'true' : true);
    const savedVoice = localStorage.getItem('pitchers_comm_voice_playback');
    setAllowVoicePlayback(savedVoice !== null ? savedVoice === 'true' : false);
    const savedReceipts = localStorage.getItem('pitchers_comm_read_receipts');
    setAllowMessageReadReceipts(savedReceipts !== null ? savedReceipts === 'true' : true);
    onToast?.('Changes reverted');
  };

  // Messaging Settings (Matching Uploaded Screenshot screencapture-pitchdin-settings)
  // 1. Message Notifications
  const [msgNotifications, setMsgNotifications] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_notifications');
    return saved !== null ? saved === 'true' : true;
  });
  const [msgNotificationSound, setMsgNotificationSound] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_sound');
    return saved !== null ? saved === 'true' : true;
  });
  const [msgVibration, setMsgVibration] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_vibration');
    return saved !== null ? saved === 'true' : true;
  });
  const [msgPreviewInNotifications, setMsgPreviewInNotifications] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_preview');
    return saved !== null ? saved === 'true' : true;
  });

  // 2. Chat Indicators
  const [msgShowTyping, setMsgShowTyping] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_show_typing');
    return saved !== null ? saved === 'true' : true;
  });
  const [msgSeeTyping, setMsgSeeTyping] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_see_typing');
    return saved !== null ? saved === 'true' : true;
  });
  const [msgReadReceipts, setMsgReadReceipts] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_read_receipts');
    return saved !== null ? saved === 'true' : true;
  });

  // 3. Media Settings
  const [msgAutoDownloadMedia, setMsgAutoDownloadMedia] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_auto_download');
    return saved !== null ? saved === 'true' : true;
  });
  const [msgMediaQuality, setMsgMediaQuality] = useState<string>(() => {
    return localStorage.getItem('pitchers_msg_media_quality') || 'Auto';
  });

  // 4. Data & Privacy
  const [msgExpiration, setMsgExpiration] = useState<string>(() => {
    return localStorage.getItem('pitchers_msg_expiration') || 'Never';
  });
  const [msgChatBackup, setMsgChatBackup] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_chat_backup');
    return saved !== null ? saved === 'true' : false; // default OFF in screenshot
  });

  // 5. Blocked & Spam
  const [msgSpamFilter, setMsgSpamFilter] = useState<boolean>(() => {
    const saved = localStorage.getItem('pitchers_msg_spam_filter');
    return saved !== null ? saved === 'true' : true;
  });

  // Modals for Messaging View
  const [isBlockedModalOpen, setIsBlockedModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [blockedUsersList, setBlockedUsersList] = useState<string[]>(() => {
    const saved = localStorage.getItem('pitchers_blocked_users');
    return saved ? JSON.parse(saved) : ['spambot_crypto', 'promo_marketer_99'];
  });

  const handleSaveMessaging = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('pitchers_msg_notifications', String(msgNotifications));
    localStorage.setItem('pitchers_msg_sound', String(msgNotificationSound));
    localStorage.setItem('pitchers_msg_vibration', String(msgVibration));
    localStorage.setItem('pitchers_msg_preview', String(msgPreviewInNotifications));
    localStorage.setItem('pitchers_msg_show_typing', String(msgShowTyping));
    localStorage.setItem('pitchers_msg_see_typing', String(msgSeeTyping));
    localStorage.setItem('pitchers_msg_read_receipts', String(msgReadReceipts));
    localStorage.setItem('pitchers_msg_auto_download', String(msgAutoDownloadMedia));
    localStorage.setItem('pitchers_msg_media_quality', msgMediaQuality);
    localStorage.setItem('pitchers_msg_expiration', msgExpiration);
    localStorage.setItem('pitchers_msg_chat_backup', String(msgChatBackup));
    localStorage.setItem('pitchers_msg_spam_filter', String(msgSpamFilter));
    onToast?.('Messaging settings saved successfully');
  };

  const handleCancelMessaging = () => {
    const getBool = (key: string, def: boolean) => {
      const val = localStorage.getItem(key);
      return val !== null ? val === 'true' : def;
    };
    setMsgNotifications(getBool('pitchers_msg_notifications', true));
    setMsgNotificationSound(getBool('pitchers_msg_sound', true));
    setMsgVibration(getBool('pitchers_msg_vibration', true));
    setMsgPreviewInNotifications(getBool('pitchers_msg_preview', true));
    setMsgShowTyping(getBool('pitchers_msg_show_typing', true));
    setMsgSeeTyping(getBool('pitchers_msg_see_typing', true));
    setMsgReadReceipts(getBool('pitchers_msg_read_receipts', true));
    setMsgAutoDownloadMedia(getBool('pitchers_msg_auto_download', true));
    setMsgMediaQuality(localStorage.getItem('pitchers_msg_media_quality') || 'Auto');
    setMsgExpiration(localStorage.getItem('pitchers_msg_expiration') || 'Never');
    setMsgChatBackup(getBool('pitchers_msg_chat_backup', false));
    setMsgSpamFilter(getBool('pitchers_msg_spam_filter', true));
    onToast?.('Changes reverted');
  };

  const handleClearCache = () => {
    onToast?.('Message storage cache cleared successfully (18.4 MB freed)');
  };

  const handleConfirmClearAllMessages = () => {
    setIsClearModalOpen(false);
    onToast?.('All conversations permanently cleared');
  };

  const handleUnblockUser = (username: string) => {
    const updated = blockedUsersList.filter(u => u !== username);
    setBlockedUsersList(updated);
    localStorage.setItem('pitchers_blocked_users', JSON.stringify(updated));
    onToast?.(`Unblocked @${username}`);
  };

  // Save Profile Handler
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const combinedName = `${firstName.trim()} ${lastName.trim()}`.trim();
    onUpdateUser({
      name: combinedName || currentUser.name,
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      website: website.trim(),
      role: roleHeadline.trim(),
    });
    onToast?.('Profile information updated successfully');
  };

  // Save Language Handler
  const handleSaveLanguage = (e: React.FormEvent) => {
    e.preventDefault();
    onToast?.(`Language set to ${language}, Timezone: ${timezone}`);
  };

  // Change Password Handler
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      onToast?.('Please enter your current password');
      return;
    }
    if (newPassword.length < 8) {
      onToast?.('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast?.('Passwords do not match');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onToast?.('Password changed successfully');
  };

  // Save Accessibility Handler
  const handleSaveAccessibility = (e: React.FormEvent) => {
    e.preventDefault();
    onToast?.(`Accessibility saved (Font size: ${fontSize})`);
  };

  const menuItems = [
    { id: 'account' as SettingsTab, label: 'Account Settings', icon: UserIcon },
    { id: 'notifications' as SettingsTab, label: 'Notifications', icon: Bell },
    { id: 'safety' as SettingsTab, label: 'Safety & Privacy', icon: Shield },
    { id: 'communication' as SettingsTab, label: 'Communication', icon: MessageSquare },
    { id: 'messaging' as SettingsTab, label: 'Messaging', icon: Mail },
    { id: 'closing' as SettingsTab, label: 'Account Closing', icon: AlertOctagon },
  ];

  return (
    <div className="w-full max-w-[1240px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        
        {/* ========================================================
            LEFT COLUMN: Mini Profile Card + Settings Menu (Fixed/Sticky)
            ======================================================== */}
        <div className="w-full lg:w-[280px] shrink-0 space-y-4 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar">
          
          {/* Mini Profile Card (matching screenshot) */}
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs">
            {/* Top yellow banner */}
            <div className="h-16 bg-[#FFC928] relative" />
            
            {/* Centered avatar overlapping banner */}
            <div className="flex justify-center -mt-9 relative px-4">
              <div className="p-1 rounded-full bg-white dark:bg-[#161B22] shadow-md ring-2 ring-white dark:ring-[#161B22]">
                <Avatar
                  src={currentUser.avatar}
                  name={currentUser.name}
                  size="xl"
                  className="w-16 h-16 text-lg"
                />
              </div>
            </div>

            {/* Profile info */}
            <div className="px-4 pt-2 pb-4 text-center">
              <h3 className="font-bold text-neutral-900 dark:text-white text-base">
                {currentUser.name}
              </h3>
              <p className="text-xs text-neutral-500 capitalize">
                {currentUser.location || 'california'}
              </p>

              {/* Stats row */}
              <div className="flex items-center justify-around pt-3 mt-3 border-t border-slate-100 dark:border-neutral-800/80 text-center">
                <div>
                  <span className="block font-bold text-neutral-900 dark:text-white text-xs">
                    {currentUser.connectionsCount ?? 3}
                  </span>
                  <span className="text-[10px] text-neutral-500">Connections</span>
                </div>
                <div className="w-px h-6 bg-slate-200 dark:bg-neutral-800" />
                <div>
                  <span className="block font-bold text-neutral-900 dark:text-white text-xs">
                    {currentUser.followersCount ?? 0}
                  </span>
                  <span className="text-[10px] text-neutral-500">Followers</span>
                </div>
                <div className="w-px h-6 bg-slate-200 dark:bg-neutral-800" />
                <div>
                  <span className="block font-bold text-neutral-900 dark:text-white text-xs">
                    {currentUser.postsCount ?? 22}
                  </span>
                  <span className="text-[10px] text-neutral-500">Posts</span>
                </div>
              </div>
            </div>
          </div>

          {/* SETTINGS Navigation Card */}
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-2.5 shadow-xs space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              SETTINGS
            </div>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#FFC928]/20 text-neutral-900 dark:text-white font-bold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#B87A00] dark:text-[#FFC928]' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Back to Profile Button */}
          <button
            type="button"
            onClick={() => onSelectView('profile')}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Profile</span>
          </button>
        </div>

        {/* ========================================================
            RIGHT COLUMN: Settings Header + Cards
            ======================================================== */}
        <div className="flex-1 w-full space-y-6">
          
          {/* Section Header */}
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 mt-0.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
                {activeTab === 'messaging'
                  ? 'Messaging Settings'
                  : (menuItems.find((i) => i.id === activeTab)?.label || 'Account Settings')}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500">
                {activeTab === 'account' && 'Edit profile, language, accessibility, and security settings'}
                {activeTab === 'notifications' && 'Configure email alerts, mobile notifications, and digests'}
                {activeTab === 'safety' && 'Manage your account safety, discoverability, and data visibility'}
                {activeTab === 'communication' && 'Manage who can reach you and invitation settings'}
                {activeTab === 'messaging' && 'Manage notifications, indicators, and message privacy'}
                {activeTab === 'closing' && 'Temporary deactivation or permanent account deletion'}
              </p>
            </div>
          </div>

          {/* ========================================================
              TAB: Account Settings
              ======================================================== */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              
              {/* CARD 1: Profile Information */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
                <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Profile Information
                </h2>

                {/* Avatar with Camera Overlay */}
                <div className="flex items-center gap-4">
                  <div className="relative group">
                    <div className="w-16 h-16 rounded-full overflow-hidden p-0.5 bg-white dark:bg-[#161B22] ring-2 ring-slate-200 dark:ring-neutral-700 shadow-sm">
                      <Avatar
                        src={currentUser.avatar}
                        name={currentUser.name}
                        size="lg"
                        className="w-full h-full text-xl"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPhotoModalOpen(true)}
                      className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#12161D] hover:bg-neutral-800 text-white ring-2 ring-white dark:ring-[#161B22] shadow-xs transition-transform active:scale-90 cursor-pointer"
                      title="Update photo"
                    >
                      <Camera className="w-3 h-3 text-[#FFC928]" />
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setIsPhotoModalOpen(true)}
                      className="text-xs font-bold text-neutral-900 dark:text-white hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-colors cursor-pointer text-left block"
                    >
                      Click the camera icon to update your photo
                    </button>
                    <span className="text-[11px] text-neutral-400 block mt-0.5">
                      JPG, PNG or WEBP · Max 5 MB
                    </span>
                  </div>
                </div>

                {/* Profile Form */}
                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  {/* First Name & Last Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Visibility is controlled in Safety & Privacy.
                    </p>
                  </div>

                  {/* Phone Number & Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <label className="text-neutral-600 dark:text-neutral-400 font-semibold">
                          Phone Number
                        </label>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          Private
                        </span>
                      </div>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                      <p className="text-[11px] text-neutral-400 mt-1">
                        Visibility is controlled in Safety & Privacy.
                      </p>
                    </div>

                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                      <p className="text-[11px] text-neutral-400 mt-1">
                        Visibility is controlled in Safety & Privacy.
                      </p>
                    </div>
                  </div>

                  {/* Website */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <label className="text-neutral-600 dark:text-neutral-400 font-semibold">
                        Website
                      </label>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Public link
                      </span>
                    </div>
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Shown on your profile. Email and phone stay private here.
                    </p>
                  </div>

                  {/* Job Title / Headline */}
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                      Job Title / Headline
                    </label>
                    <input
                      type="text"
                      value={roleHeadline}
                      onChange={(e) => setRoleHeadline(e.target.value)}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Visibility is controlled in Safety & Privacy.
                    </p>
                  </div>

                  {/* Save Button */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Save Profile</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* CARD 2: Language & Region */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Language & Region
                </h2>

                <form onSubmit={handleSaveLanguage} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                        Language
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] cursor-pointer"
                      >
                        <option value="English (US)">English (US)</option>
                        <option value="English (UK)">English (UK)</option>
                        <option value="Spanish (Español)">Spanish (Español)</option>
                        <option value="French (Français)">French (Français)</option>
                        <option value="German (Deutsch)">German (Deutsch)</option>
                        <option value="Japanese (日本語)">Japanese (日本語)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                        Timezone
                      </label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] cursor-pointer"
                      >
                        <option value="Karachi (PKT)">Karachi (PKT)</option>
                        <option value="Pacific Time (PT) - Los Angeles">Pacific Time (PT) - Los Angeles</option>
                        <option value="Eastern Time (ET) - New York">Eastern Time (ET) - New York</option>
                        <option value="London (GMT/BST)">London (GMT/BST)</option>
                        <option value="Central European Time (CET) - Berlin">Central European Time (CET) - Berlin</option>
                        <option value="Singapore (SGT)">Singapore (SGT)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Save</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* CARD 3: Security */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
                <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Security
                </h2>

                {/* Change Password Sub-section */}
                <form onSubmit={handleChangePassword} className="space-y-3.5 text-xs">
                  <h3 className="font-semibold text-neutral-800 dark:text-neutral-200">
                    Change Password
                  </h3>

                  {/* Current Password */}
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPass ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Your current password"
                        className="w-full px-3 py-2 pr-9 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPass(!showCurrentPass)}
                        className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
                      >
                        {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full px-3 py-2 pr-9 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPass ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="w-full px-3 py-2 pr-9 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
                      >
                        {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
                    >
                      Change Password
                    </button>
                  </div>
                </form>

                {/* Two-Factor Authentication Toggle */}
                <div className="pt-4 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                      Two-Factor Authentication
                    </span>
                    <span className="text-[11px] text-neutral-500 block">
                      Add an extra layer of security with a verification code on login.
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={twoFactorAuth}
                      onChange={(e) => {
                        setTwoFactorAuth(e.target.checked);
                        onToast?.(`Two-factor authentication ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer dark:bg-neutral-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928]" />
                  </label>
                </div>

                {/* Active Sessions */}
                <div className="pt-4 border-t border-slate-100 dark:border-neutral-800/80 space-y-2">
                  <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                    Active Sessions
                  </span>
                  <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-100 dark:border-neutral-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                        <Laptop className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-neutral-900 dark:text-white">
                            Chrome on macOS
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                            Current session
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-400">
                          California, United States · IP: 192.168.1.1
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* CARD 4: Accessibility */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Accessibility
                </h2>

                <form onSubmit={handleSaveAccessibility} className="space-y-4 text-xs">
                  {/* Font Size Selector */}
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-2">
                      Font Size
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(['Small', 'Medium', 'Large', 'Extra Large'] as const).map((size) => {
                        const isSelected = fontSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setFontSize(size)}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFC928] text-neutral-950 shadow-xs font-bold'
                                : 'border border-slate-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-700 dark:text-neutral-300 hover:border-slate-300'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* High Contrast Mode Toggle */}
                  <div className="pt-3 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        High Contrast Mode
                      </span>
                      <span className="text-[11px] text-neutral-500 block">
                        Increases contrast for better readability.
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={highContrast}
                        onChange={(e) => {
                          setHighContrast(e.target.checked);
                          onToast?.(`High contrast ${e.target.checked ? 'enabled' : 'disabled'}`);
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer dark:bg-neutral-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928]" />
                    </label>
                  </div>

                  {/* Reduce Motion Toggle */}
                  <div className="pt-3 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-white block">
                        Reduce Motion
                      </span>
                      <span className="text-[11px] text-neutral-500 block">
                        Minimise animations and transitions.
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reduceMotion}
                        onChange={(e) => {
                          setReduceMotion(e.target.checked);
                          onToast?.(`Reduce motion ${e.target.checked ? 'enabled' : 'disabled'}`);
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer dark:bg-neutral-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928]" />
                    </label>
                  </div>

                  {/* Save Accessibility Button */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Save Accessibility</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* ========================================================
              TAB: Notifications
              ======================================================== */}
          {activeTab === 'notifications' && (
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                Notification Preferences
              </h2>
              <p className="text-xs text-neutral-500">
                Choose what notifications you want to receive on your devices and via email.
              </p>

              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-100 dark:border-neutral-800/80 cursor-pointer">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                      Pitch Reactions & Likes
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      When someone stars or upvotes your design launches
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifPitchLikes}
                    onChange={(e) => {
                      setNotifPitchLikes(e.target.checked);
                      onToast?.('Notification preferences saved');
                    }}
                    className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-100 dark:border-neutral-800/80 cursor-pointer">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                      Comments & Feed Replies
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      When someone comments on your pitch or mentions you
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifComments}
                    onChange={(e) => {
                      setNotifComments(e.target.checked);
                      onToast?.('Notification preferences saved');
                    }}
                    className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-100 dark:border-neutral-800/80 cursor-pointer">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                      Network Invitations
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      When designers or startup founders invite you to connect
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifConnections}
                    onChange={(e) => {
                      setNotifConnections(e.target.checked);
                      onToast?.('Notification preferences saved');
                    }}
                    className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-100 dark:border-neutral-800/80 cursor-pointer">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                      Direct Inquiries & Messages
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      When recruiters or clients message your inbox
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifMessages}
                    onChange={(e) => {
                      setNotifMessages(e.target.checked);
                      onToast?.('Notification preferences saved');
                    }}
                    className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 border border-slate-100 dark:border-neutral-800/80 cursor-pointer">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white text-xs block">
                      Weekly Pitchers Spotlight Digest
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      Weekly curated summary of top pitches, articles, and job postings
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifNewsletter}
                    onChange={(e) => {
                      setNotifNewsletter(e.target.checked);
                      onToast?.('Notification preferences saved');
                    }}
                    className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB: Safety & Privacy
              ======================================================== */}
          {activeTab === 'safety' && (
            <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                Safety & Privacy
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                    Profile Discoverability
                  </label>
                  <select
                    value={profileVisibility}
                    onChange={(e) => {
                      setProfileVisibility(e.target.value as any);
                      onToast?.('Profile discoverability updated');
                    }}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  >
                    <option value="public">Public (Everyone on web can view your profile)</option>
                    <option value="connections">Connections Only (Only approved connections can view profile)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                    Email Address Visibility
                  </label>
                  <select
                    value={emailVisibility}
                    onChange={(e) => {
                      setEmailVisibility(e.target.value as any);
                      onToast?.('Email visibility updated');
                    }}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  >
                    <option value="private">Private (Only you)</option>
                    <option value="connections">Connections Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                    Phone Number Visibility
                  </label>
                  <select
                    value={phoneVisibility}
                    onChange={(e) => {
                      setPhoneVisibility(e.target.value as any);
                      onToast?.('Phone visibility updated');
                    }}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  >
                    <option value="private">Private (Only you)</option>
                    <option value="connections">Connections Only</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white block">
                      Read Receipts
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      Let other members see when you have seen their messages
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={readReceipts}
                    onChange={(e) => {
                      setReadReceipts(e.target.checked);
                      onToast?.('Read receipts updated');
                    }}
                    className="w-4 h-4 accent-[#FFC928] rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB: Communication (Exact Match to Screenshot 2)
              ======================================================== */}
          {activeTab === 'communication' && (
            <form onSubmit={handleSaveCommunication} className="space-y-6">
              {/* CARD 1: Who Can Reach You */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Who Can Reach You
                </h2>

                <div className="space-y-6">
                  {/* 1. Who Can Send You Messages */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="font-semibold text-sm text-neutral-900 dark:text-white">
                      Who Can Send You Messages
                    </span>
                    <div className="relative min-w-[150px] sm:w-52">
                      <select
                        value={whoCanSendMessages}
                        onChange={(e) => setWhoCanSendMessages(e.target.value)}
                        className="w-full appearance-none px-3.5 py-2.5 pr-9 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] cursor-pointer"
                      >
                        <option value="Everyone">Everyone</option>
                        <option value="Connections Only">Connections Only</option>
                        <option value="Nobody">Nobody</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* 2. Who Can Invite You to Connect */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="font-semibold text-sm text-neutral-900 dark:text-white">
                      Who Can Invite You to Connect
                    </span>
                    <div className="relative min-w-[150px] sm:w-52">
                      <select
                        value={whoCanInviteConnect}
                        onChange={(e) => setWhoCanInviteConnect(e.target.value)}
                        className="w-full appearance-none px-3.5 py-2.5 pr-9 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] cursor-pointer"
                      >
                        <option value="Everyone">Everyone</option>
                        <option value="Connections of connections">Connections of connections</option>
                        <option value="Nobody">Nobody</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* 3. Who Can Invite You to Events */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="font-semibold text-sm text-neutral-900 dark:text-white">
                      Who Can Invite You to Events
                    </span>
                    <div className="relative min-w-[150px] sm:w-52">
                      <select
                        value={whoCanInviteEvents}
                        onChange={(e) => setWhoCanInviteEvents(e.target.value)}
                        className="w-full appearance-none px-3.5 py-2.5 pr-9 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] cursor-pointer"
                      >
                        <option value="Everyone">Everyone</option>
                        <option value="Connections Only">Connections Only</option>
                        <option value="Nobody">Nobody</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* 4. Who Can Invite You to Groups */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="font-semibold text-sm text-neutral-900 dark:text-white">
                      Who Can Invite You to Groups
                    </span>
                    <div className="relative min-w-[150px] sm:w-52">
                      <select
                        value={whoCanInviteGroups}
                        onChange={(e) => setWhoCanInviteGroups(e.target.value)}
                        className="w-full appearance-none px-3.5 py-2.5 pr-9 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] cursor-pointer"
                      >
                        <option value="Everyone">Everyone</option>
                        <option value="Connections Only">Connections Only</option>
                        <option value="Nobody">Nobody</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: Message Features */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Message Features
                </h2>

                <div className="space-y-6">
                  {/* Feature 1: Allow message requests */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Allow message requests
                      </span>
                      <p className="text-xs text-neutral-500">
                        Receive messages from people you're not connected with in your message requests
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={allowMessageRequests}
                        onChange={(e) => setAllowMessageRequests(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Feature 2: Allow voice message playback */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Allow voice message playback
                      </span>
                      <p className="text-xs text-neutral-500">
                        Allow automatic playback of voice messages in conversations
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={allowVoicePlayback}
                        onChange={(e) => setAllowVoicePlayback(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Feature 3: Allow message read receipts */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Allow message read receipts
                      </span>
                      <p className="text-xs text-neutral-500">
                        Let others know when you've read their messages
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={allowMessageReadReceipts}
                        onChange={(e) => setAllowMessageReadReceipts(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Bottom Actions (Screenshot 2) */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancelCommunication}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-sm hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors cursor-pointer shadow-2xs"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-sm shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================
              TAB: Messaging Settings (Exact Match to Screenshot)
              ======================================================== */}
          {activeTab === 'messaging' && (
            <form onSubmit={handleSaveMessaging} className="space-y-6">
              {/* CARD 1: Message Notifications */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Message Notifications
                </h2>

                <div className="space-y-6">
                  {/* Row 1: Message notifications */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Message notifications
                      </span>
                      <p className="text-xs text-neutral-500">
                        Receive notifications for new messages
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgNotifications}
                        onChange={(e) => setMsgNotifications(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 2: Notification sound */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Notification sound
                      </span>
                      <p className="text-xs text-neutral-500">
                        Play sound for incoming messages
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgNotificationSound}
                        onChange={(e) => setMsgNotificationSound(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 3: Vibration */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Vibration
                      </span>
                      <p className="text-xs text-neutral-500">
                        Vibrate for incoming messages
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgVibration}
                        onChange={(e) => setMsgVibration(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 4: Preview in notifications */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Preview in notifications
                      </span>
                      <p className="text-xs text-neutral-500">
                        Show message preview in notification
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgPreviewInNotifications}
                        onChange={(e) => setMsgPreviewInNotifications(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>
                </div>
              </div>

              {/* CARD 2: Chat Indicators */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Chat Indicators
                </h2>

                <div className="space-y-6">
                  {/* Row 1: Show when you're typing */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Show when you're typing
                      </span>
                      <p className="text-xs text-neutral-500">
                        Let others see when you're composing a message
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgShowTyping}
                        onChange={(e) => setMsgShowTyping(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 2: See when others are typing */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        See when others are typing
                      </span>
                      <p className="text-xs text-neutral-500">
                        Show typing indicators from your contacts
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgSeeTyping}
                        onChange={(e) => setMsgSeeTyping(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 3: Read receipts */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Read receipts
                      </span>
                      <p className="text-xs text-neutral-500">
                        Show when you've read messages
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgReadReceipts}
                        onChange={(e) => setMsgReadReceipts(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>
                </div>
              </div>

              {/* CARD 3: Media Settings */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Media Settings
                </h2>

                <div className="space-y-6">
                  {/* Row 1: Auto-download media */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Auto-download media
                      </span>
                      <p className="text-xs text-neutral-500">
                        Automatically download photos and videos
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgAutoDownloadMedia}
                        onChange={(e) => setMsgAutoDownloadMedia(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 2: Media quality */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Media quality
                      </span>
                      <p className="text-xs text-neutral-500">
                        Control photo and video quality in messages
                      </p>
                    </div>
                    <div className="relative min-w-[130px] sm:w-44 shrink-0">
                      <select
                        value={msgMediaQuality}
                        onChange={(e) => setMsgMediaQuality(e.target.value)}
                        className="w-full appearance-none px-3.5 py-2 pr-9 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] cursor-pointer"
                      >
                        <option value="Auto">Auto</option>
                        <option value="High Quality">High Quality</option>
                        <option value="Standard">Standard</option>
                        <option value="Data Saver">Data Saver</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Row 3: Manage storage */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Manage storage
                      </span>
                      <p className="text-xs text-neutral-500">
                        Clear cache and manage message storage
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearCache}
                      className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#12161D] text-neutral-700 dark:text-neutral-300 font-medium text-xs sm:text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0 shadow-2xs self-start sm:self-center"
                    >
                      Clear Cache
                    </button>
                  </div>
                </div>
              </div>

              {/* CARD 4: Data & Privacy */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Data & Privacy
                </h2>

                <div className="space-y-6">
                  {/* Row 1: Message expiration */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Message expiration
                      </span>
                      <p className="text-xs text-neutral-500">
                        Auto-delete messages after the selected time
                      </p>
                    </div>
                    <div className="relative min-w-[130px] sm:w-44 shrink-0">
                      <select
                        value={msgExpiration}
                        onChange={(e) => setMsgExpiration(e.target.value)}
                        className="w-full appearance-none px-3.5 py-2 pr-9 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-700 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928] cursor-pointer"
                      >
                        <option value="Never">Never</option>
                        <option value="24 Hours">24 Hours</option>
                        <option value="7 Days">7 Days</option>
                        <option value="30 Days">30 Days</option>
                        <option value="90 Days">90 Days</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Row 2: Chat backup */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Chat backup
                      </span>
                      <p className="text-xs text-neutral-500">
                        Back up your messages to cloud storage
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgChatBackup}
                        onChange={(e) => setMsgChatBackup(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>

                  {/* Row 3: Clear all messages */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Clear all messages
                      </span>
                      <p className="text-xs text-neutral-500">
                        Permanently delete all your conversations
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsClearModalOpen(true)}
                      className="px-4 py-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#12161D] text-red-500 hover:text-red-600 dark:text-red-400 font-medium text-xs sm:text-sm hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer shrink-0 shadow-2xs self-start sm:self-center"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              </div>

              {/* CARD 5: Blocked & Spam */}
              <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white pb-4 border-b border-slate-100 dark:border-neutral-800/80">
                  Blocked & Spam
                </h2>

                <div className="space-y-6">
                  {/* Row 1: Blocked users */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Blocked users
                      </span>
                      <p className="text-xs text-neutral-500">
                        Manage users you've blocked
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsBlockedModalOpen(true)}
                      className="px-5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#12161D] text-neutral-700 dark:text-neutral-300 font-medium text-xs sm:text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0 shadow-2xs self-start sm:self-center"
                    >
                      View
                    </button>
                  </div>

                  {/* Row 2: Spam filter */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                        Spam filter
                      </span>
                      <p className="text-xs text-neutral-500">
                        Automatically filter and report spam messages
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={msgSpamFilter}
                        onChange={(e) => setMsgSpamFilter(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFC928] border border-transparent peer-checked:border-[#FFC928]" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Bottom Actions (Screenshot Match) */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancelMessaging}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-sm hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors cursor-pointer shadow-2xs"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-sm shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================
              TAB: Account Closing
              ======================================================== */}
          {activeTab === 'closing' && (
            <div className="bg-white dark:bg-[#161B22] border border-red-200 dark:border-red-950/60 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <h2 className="text-sm font-bold text-red-600 dark:text-red-400">
                  Account Closing & Deactivation
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Temporarily pause your account or permanently delete your profile and pitch archive.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-xs space-y-3">
                <div className="flex items-start gap-2 text-red-800 dark:text-red-300">
                  <AlertOctagon className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Closing your account is permanent</span>
                    <p className="text-[11px] text-red-700 dark:text-red-400 mt-0.5">
                      You will lose access to your posted pitches, portfolio articles, and active connections.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onToast?.('Archived your Pitchers profile data download');
                    }}
                    className="px-3.5 py-1.5 rounded-lg border border-red-300 dark:border-red-800 bg-white dark:bg-neutral-900 text-red-700 dark:text-red-300 font-semibold text-xs hover:bg-red-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Data Archive</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Are you sure you want to deactivate your Pitchers account? You can reactivate anytime by logging back in.')) {
                        onToast?.('Your account has been deactivated');
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Close Account
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Change Profile Photo & Emoji Modal */}
      <ChangePhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        currentAvatar={currentUser.avatar}
        userName={currentUser.name}
        onSave={(newAvatarUrl) => {
          onUpdateUser({ avatar: newAvatarUrl });
        }}
        onToast={onToast}
      />

      {/* Blocked Users Modal */}
      {isBlockedModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-neutral-500" />
                <h3 className="font-bold text-neutral-900 dark:text-white text-base">
                  Blocked Users
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBlockedModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[360px] overflow-y-auto space-y-3">
              {blockedUsersList.length === 0 ? (
                <div className="text-center py-8">
                  <UserX className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    No blocked users
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    You haven't blocked any accounts yet.
                  </p>
                </div>
              ) : (
                blockedUsersList.map((user) => (
                  <div
                    key={user}
                    className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 border border-slate-100 dark:border-neutral-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#FFC928]/20 text-[#B87A00] font-bold text-xs flex items-center justify-center">
                        {user.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-semibold text-sm text-neutral-900 dark:text-white block">
                          @{user}
                        </span>
                        <span className="text-[11px] text-neutral-500">
                          Blocked from messaging
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblockUser(user)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 hover:text-neutral-900 transition-colors cursor-pointer shadow-2xs"
                    >
                      Unblock
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-900/40 border-t border-slate-100 dark:border-neutral-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsBlockedModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs sm:text-sm cursor-pointer shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Messages Confirmation Modal */}
      {isClearModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161B22] border border-red-200 dark:border-red-900/60 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-full bg-red-100 dark:bg-red-950/50 text-red-600 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                  Permanently clear all messages?
                </h3>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  This action will permanently delete all your chat threads, direct messages, and shared media across your conversations. This cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setIsClearModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-xs sm:text-sm hover:bg-neutral-50 cursor-pointer shadow-2xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAllMessages}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-xs transition-colors"
              >
                Clear All Conversations
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
