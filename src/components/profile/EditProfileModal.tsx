import React, { useState } from 'react';
import { X, Check, Camera } from 'lucide-react';
import { User } from '../../types';
import { Avatar } from '../common/Avatar';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSave: (updated: Partial<User>) => void;
  onOpenChangePhoto?: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSave,
  onOpenChangePhoto,
}) => {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [company, setCompany] = useState(user.company);
  const [location, setLocation] = useState(user.location || '');
  const [about, setAbout] = useState(user.about || user.bio || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [website, setWebsite] = useState(user.website || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      role: role.trim(),
      company: company.trim(),
      location: location.trim(),
      about: about.trim(),
      bio: about.trim(),
      email: email.trim(),
      phone: phone.trim(),
      website: website.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Edit Profile
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Avatar Change Row */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <Avatar src={user.avatar} name={user.name} size="md" className="ring-2 ring-[#FFC928]/40 shrink-0" />
              <div>
                <span className="font-bold text-neutral-900 dark:text-white block">Profile Photo</span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Computer upload or minimal emoji</span>
              </div>
            </div>
            {onOpenChangePhoto && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenChangePhoto();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[11px] font-bold text-neutral-800 dark:text-neutral-200 hover:border-[#FFC928] hover:text-[#B87A00] dark:hover:text-[#FFC928] transition-colors cursor-pointer shadow-2xs"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Change Photo</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Location *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. california"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Headline / Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Lead UI/UX Architect"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
                Company / Organization
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. ScaleCraft Labs"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-600 dark:text-neutral-400 font-semibold mb-1">
              About Bio
            </label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              rows={4}
              placeholder="Write a brief professional summary about your background, vision, and pitch..."
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928] leading-relaxed"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 space-y-3">
            <h4 className="font-semibold text-neutral-700 dark:text-neutral-300">
              Contact Information
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-neutral-500 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nauman.za01@gmail.com"
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div>
                <label className="block text-neutral-500 mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 (415) 890-3412"
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>

              <div>
                <label className="block text-neutral-500 mb-1">Website</label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                />
              </div>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-semibold shadow-xs transition-transform active:scale-95"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
