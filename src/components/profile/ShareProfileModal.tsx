import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Share2, 
  QrCode, 
  Mail, 
  Globe, 
  Send, 
  Smartphone,
  ExternalLink 
} from 'lucide-react';
import { User } from '../../types';
import { Avatar } from '../common/Avatar';

interface ShareProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onToast?: (message: string) => void;
}

export const ShareProfileModal: React.FC<ShareProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  if (!isOpen) return null;

  // Build clean vanity share URL
  const username = (user.handle || user.name.toLowerCase().replace(/\s+/g, '')).replace('@', '');
  const profileUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/@${username}`
    : `https://pitchers.io/@${username}`;

  const shareText = `Check out ${user.name}'s profile on Pitchers — ${user.role || 'Creative & Tech Professional'}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      onToast?.('Profile link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onToast?.('Failed to copy to clipboard');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${user.name} on Pitchers`,
          text: shareText,
          url: profileUrl,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopyLink();
    }
  };

  const shareLinks = [
    {
      name: 'X (Twitter)',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      color: 'hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black',
      onClick: () => {
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(profileUrl)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      name: 'LinkedIn',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      ),
      color: 'hover:bg-[#0A66C2] hover:text-white',
      onClick: () => {
        const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(profileUrl)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      name: 'WhatsApp',
      icon: <Send className="w-4 h-4" />,
      color: 'hover:bg-[#25D366] hover:text-white',
      onClick: () => {
        const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + profileUrl)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      },
    },
    {
      name: 'Email',
      icon: <Mail className="w-4 h-4" />,
      color: 'hover:bg-neutral-800 hover:text-white dark:hover:bg-neutral-200 dark:hover:text-neutral-900',
      onClick: () => {
        const subject = encodeURIComponent(`${user.name}'s profile on Pitchers`);
        const body = encodeURIComponent(`Hi,\n\nTake a look at ${user.name}'s profile on Pitchers:\n${profileUrl}\n\nBest regards`);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
      },
    },
  ];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md bg-white dark:bg-[#14171E] border border-gray-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                Share Profile
              </h3>
              <p className="text-xs text-neutral-500">
                Share {user.name}&apos;s profile link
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

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Profile Card Summary */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-gray-100 dark:border-neutral-800/80">
            <Avatar
              src={user.avatar}
              name={user.name}
              size="md"
              className="w-12 h-12 ring-2 ring-[#FFC928]/40 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                  {user.name}
                </h4>
                {user.isVerified && (
                  <span className="text-[10px] text-[#B87A00] dark:text-[#FFC928]">★</span>
                )}
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                {user.role || user.handle}
              </p>
              <p className="text-[11px] text-neutral-400">
                {user.location || 'Pitchers Member'}
              </p>
            </div>
          </div>

          {/* Copy Link Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Profile Link
            </label>
            <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl border border-gray-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/90 focus-within:border-[#FFC928] focus-within:ring-1 focus-within:ring-[#FFC928]">
              <Globe className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="text"
                readOnly
                value={profileUrl}
                className="w-full bg-transparent text-xs text-neutral-900 dark:text-neutral-200 font-mono truncate focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 active:scale-95'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Social Share Grid */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block">
              Share to platform
            </span>
            <div className="grid grid-cols-4 gap-2">
              {shareLinks.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={item.onClick}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border border-gray-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 text-neutral-700 dark:text-neutral-300 transition-all cursor-pointer ${item.color}`}
                >
                  <div className="w-6 h-6 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-[11px] font-medium truncate w-full text-center">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* QR Code & Mobile Share Row */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-neutral-800/80">
            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                showQr
                  ? 'border-[#FFC928] bg-[#FFC928]/10 text-neutral-900 dark:text-white'
                  : 'border-gray-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
              <span>{showQr ? 'Hide QR Code' : 'Show QR Code'}</span>
            </button>

            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-semibold transition-colors cursor-pointer"
                title="Share via device menu"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Device</span>
              </button>
            )}
          </div>

          {/* QR Code Display when toggled */}
          {showQr && (
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-gray-200 dark:border-neutral-700 animate-in zoom-in-95 duration-150 text-neutral-900">
              <div className="w-40 h-40 bg-neutral-900 p-2 rounded-xl flex items-center justify-center shadow-inner">
                {/* SVG QR Code Simulation with Pitchers Logo center */}
                <svg viewBox="0 0 100 100" className="w-full h-full fill-white">
                  <path d="M10,10 h30 v30 h-30 z M15,15 v20 h20 v-20 z M20,20 h10 v10 h-10 z" />
                  <path d="M60,10 h30 v30 h-30 z M65,15 v20 h20 v-20 z M70,20 h10 v10 h-10 z" />
                  <path d="M10,60 h30 v30 h-30 z M15,65 v20 h20 v-20 z M20,70 h10 v10 h-10 z" />
                  <rect x="45" y="10" width="10" height="10" />
                  <rect x="45" y="25" width="10" height="20" />
                  <rect x="45" y="55" width="10" height="15" />
                  <rect x="60" y="45" width="15" height="10" />
                  <rect x="80" y="45" width="10" height="10" />
                  <rect x="60" y="60" width="10" height="20" />
                  <rect x="75" y="65" width="15" height="10" />
                  <rect x="70" y="80" width="20" height="10" />
                  <rect x="15" y="45" width="20" height="10" />
                  <circle cx="50" cy="50" r="7" fill="#FFC928" />
                </svg>
              </div>
              <p className="text-[11px] text-neutral-600 mt-2 font-medium">
                Scan with camera to view @{username}
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-neutral-50 dark:bg-neutral-900/60 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between">
          <span className="text-xs text-neutral-400">
            Public link accessible to anyone
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
