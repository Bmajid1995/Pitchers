import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  Check, 
  Sparkles, 
  Camera, 
  Image as ImageIcon,
  Smile
} from 'lucide-react';
import { Avatar } from '../common/Avatar';

interface ChangePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar: string;
  userName: string;
  onSave: (newAvatarUrl: string) => void;
  onToast?: (message: string) => void;
}

export interface EmojiOption {
  emoji: string;
  label: string;
  category: 'faces' | 'characters' | 'symbols';
}

// Curated collection of clean minimal face emojis, characters, and symbols
const EMOJI_OPTIONS: EmojiOption[] = [
  // --- Face Emojis ---
  { emoji: '🙂', label: 'Classic Smile', category: 'faces' },
  { emoji: '😎', label: 'Cool Shades', category: 'faces' },
  { emoji: '🤓', label: 'Geek Specs', category: 'faces' },
  { emoji: '🧐', label: 'Monocle', category: 'faces' },
  { emoji: '😌', label: 'Serene Zen', category: 'faces' },
  { emoji: '😊', label: 'Warm Smile', category: 'faces' },
  { emoji: '😇', label: 'Halo', category: 'faces' },
  { emoji: '🤩', label: 'Star Eyes', category: 'faces' },
  { emoji: '🤔', label: 'Thinking', category: 'faces' },
  { emoji: '🥳', label: 'Celebration', category: 'faces' },
  { emoji: '🤠', label: 'Adventurer', category: 'faces' },
  { emoji: '🤫', label: 'Stealth Focus', category: 'faces' },
  { emoji: '🤖', label: 'Robot AI', category: 'faces' },
  { emoji: '👽', label: 'Alien', category: 'faces' },
  { emoji: '🐱', label: 'Minimal Cat', category: 'faces' },
  { emoji: '🦊', label: 'Fox', category: 'faces' },
  { emoji: '🐶', label: 'Puppy', category: 'faces' },
  { emoji: '🐼', label: 'Panda', category: 'faces' },

  // --- Character Avatars ---
  { emoji: '🧑‍💻', label: 'Developer', category: 'characters' },
  { emoji: '👩‍🎨', label: 'Artist', category: 'characters' },
  { emoji: '🧑‍🚀', label: 'Astronaut', category: 'characters' },
  { emoji: '🧔‍♂️', label: 'Creative', category: 'characters' },
  { emoji: '🧕', label: 'Persona', category: 'characters' },
  { emoji: '🧑‍🔬', label: 'Scientist', category: 'characters' },
  { emoji: '👩‍💼', label: 'Executive', category: 'characters' },
  { emoji: '🕵️', label: 'Researcher', category: 'characters' },

  // --- Minimal Symbols & Icons ---
  { emoji: '⚡', label: 'Lightning', category: 'symbols' },
  { emoji: '✦', label: 'Sparkle', category: 'symbols' },
  { emoji: '☕', label: 'Coffee', category: 'symbols' },
  { emoji: '🎯', label: 'Target', category: 'symbols' },
  { emoji: '🌿', label: 'Botanical', category: 'symbols' },
  { emoji: '🎨', label: 'Palette', category: 'symbols' },
  { emoji: '👓', label: 'Specs', category: 'symbols' },
  { emoji: '🚀', label: 'Rocket', category: 'symbols' },
  { emoji: '💻', label: 'Laptop', category: 'symbols' },
  { emoji: '📐', label: 'Drafting', category: 'symbols' },
  { emoji: '🪐', label: 'Planet', category: 'symbols' },
  { emoji: '💎', label: 'Gem', category: 'symbols' },
];

// Clean background color options for emoji avatars
const EMOJI_BG_COLORS = [
  { label: 'Pitchers Gold', value: '#FFC928', textColor: '#12161D' },
  { label: 'Obsidian Dark', value: '#161A22', textColor: '#FFFFFF' },
  { label: 'Warm Cream', value: '#FEF3C7', textColor: '#12161D' },
  { label: 'Clean Slate', value: '#334155', textColor: '#FFFFFF' },
  { label: 'Forest Sage', value: '#065F46', textColor: '#FFFFFF' },
  { label: 'Deep Indigo', value: '#312E81', textColor: '#FFFFFF' },
  { label: 'Rose Clay', value: '#881337', textColor: '#FFFFFF' },
  { label: 'Sky Minimal', value: '#0284C7', textColor: '#FFFFFF' },
];

// Default curated portrait presets
const PORTRAIT_PRESETS = [
  {
    id: 'original',
    label: 'Ch Nouman (Original)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'p1',
    label: 'Studio Portrait A',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'p2',
    label: 'Studio Portrait B',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'p3',
    label: 'Studio Portrait C',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  },
];

// Generates an SVG Data URI for an emoji on a styled circular background
export const createEmojiSvgDataUri = (emoji: string, bgColor: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" fill="${bgColor}"/>
    <text x="60" y="70" font-size="56" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, -apple-system, sans-serif">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const ChangePhotoModal: React.FC<ChangePhotoModalProps> = ({
  isOpen,
  onClose,
  currentAvatar,
  userName,
  onSave,
  onToast,
}) => {
  const [selectedAvatar, setSelectedAvatar] = useState<string>(currentAvatar);
  const [activeTab, setActiveTab] = useState<'upload' | 'emoji' | 'presets'>('upload');
  const [emojiCategory, setEmojiCategory] = useState<'all' | 'faces' | 'characters' | 'symbols'>('faces');
  const [fileName, setFileName] = useState<string>('');
  const [selectedEmoji, setSelectedEmoji] = useState<string>('🙂');
  const [selectedEmojiBg, setSelectedEmojiBg] = useState<string>('#FFC928');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Filter emojis based on category
  const filteredEmojis = emojiCategory === 'all'
    ? EMOJI_OPTIONS
    : EMOJI_OPTIONS.filter((item) => item.category === emojiCategory);

  // Handle local computer file upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      if (result) {
        setSelectedAvatar(result);
        onToast?.(`Loaded ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  // Select an emoji and generate SVG avatar data URL
  const handleSelectEmoji = (emoji: string, bg: string = selectedEmojiBg) => {
    setSelectedEmoji(emoji);
    setSelectedEmojiBg(bg);
    const dataUri = createEmojiSvgDataUri(emoji, bg);
    setSelectedAvatar(dataUri);
    setFileName('');
  };

  // Change background color of currently selected emoji
  const handleSelectEmojiBg = (bg: string) => {
    setSelectedEmojiBg(bg);
    const dataUri = createEmojiSvgDataUri(selectedEmoji, bg);
    setSelectedAvatar(dataUri);
  };

  const handleSave = () => {
    onSave(selectedAvatar);
    onToast?.('Profile photo updated successfully!');
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#14171E] border border-gray-200 dark:border-neutral-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-neutral-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                Change Profile Photo
              </h3>
              <p className="text-xs text-neutral-500">
                Upload from your computer or pick face & minimal emojis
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

        {/* Scrollable Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* Live Circular Avatar Preview */}
          <div className="flex flex-col items-center justify-center gap-2 py-1">
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden p-1 bg-white dark:bg-[#161B22] shadow-xl ring-4 ring-[#FFC928]/50">
                <Avatar
                  src={selectedAvatar}
                  name={userName}
                  size="xl"
                  className="w-full h-full text-3xl"
                />
              </div>
              <span className="absolute bottom-0 right-0 px-2 py-0.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[10px] font-bold shadow-md">
                Preview
              </span>
            </div>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
              This will be visible across your profile, posts, and comments
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'upload'
                  ? 'bg-white dark:bg-[#14171E] text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Upload Image</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('emoji');
                handleSelectEmoji(selectedEmoji, selectedEmojiBg);
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'emoji'
                  ? 'bg-white dark:bg-[#14171E] text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <Smile className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Face & Minimal Emojis</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'presets'
                  ? 'bg-white dark:bg-[#14171E] text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Portraits</span>
            </button>
          </div>

          {/* TAB 1: Upload from Computer */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 dark:border-neutral-700 hover:border-[#FFC928] dark:hover:border-[#FFC928] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-neutral-50/50 dark:bg-neutral-900/40 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#FFC928]/20 group-hover:bg-[#FFC928]/30 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center mb-3 transition-transform group-hover:scale-105">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-1">
                  Click to browse image from computer
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs mb-3">
                  Upload any JPG, PNG, WEBP or GIF. Square images work best.
                </p>
                <button
                  type="button"
                  className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold shadow-xs group-hover:bg-neutral-800 transition-colors pointer-events-none"
                >
                  Choose File
                </button>
              </div>

              {fileName && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate max-w-[240px] sm:max-w-xs">{fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(currentAvatar);
                      setFileName('');
                    }}
                    className="text-xs text-red-500 hover:text-red-600 font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Face & Minimal Emoji Options */}
          {activeTab === 'emoji' && (
            <div className="space-y-4">
              
              {/* Category Pills: Faces | Characters | Symbols | All */}
              <div className="flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-850 rounded-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setEmojiCategory('faces')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                    emojiCategory === 'faces'
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  <span>🙂</span>
                  <span>Face Emojis ({EMOJI_OPTIONS.filter((e) => e.category === 'faces').length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEmojiCategory('characters')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                    emojiCategory === 'characters'
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  <span>🧑‍💻</span>
                  <span>Characters</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEmojiCategory('symbols')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                    emojiCategory === 'symbols'
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  <span>✦</span>
                  <span>Symbols</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEmojiCategory('all')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                    emojiCategory === 'all'
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  All ({EMOJI_OPTIONS.length})
                </button>
              </div>

              {/* Emoji Grid */}
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 max-h-56 overflow-y-auto p-1">
                {filteredEmojis.map((item) => {
                  const isSelected = selectedEmoji === item.emoji;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleSelectEmoji(item.emoji)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#FFC928] bg-[#FFC928]/15 ring-2 ring-[#FFC928]/40 scale-105 shadow-xs'
                          : 'border-gray-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 hover:border-gray-300 dark:hover:border-neutral-700'
                      }`}
                      title={item.label}
                    >
                      <span className="text-2xl select-none leading-none">{item.emoji}</span>
                      <span className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1 truncate w-full text-center">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Background Color Accent */}
              <div className="pt-2 border-t border-gray-100 dark:border-neutral-800">
                <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-2 block uppercase tracking-wider">
                  Emoji Background Color
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {EMOJI_BG_COLORS.map((bg) => {
                    const isSelected = selectedEmojiBg.toLowerCase() === bg.value.toLowerCase();
                    return (
                      <button
                        key={bg.value}
                        type="button"
                        onClick={() => handleSelectEmojiBg(bg.value)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#FFC928] ring-2 ring-[#FFC928]/40 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold'
                            : 'border-gray-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-gray-300 dark:hover:border-neutral-700'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: bg.value }}
                        />
                        <span>{bg.label}</span>
                        {isSelected && <Check className="w-3 h-3 text-[#B87A00] dark:text-[#FFC928]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: Professional Portraits */}
          {activeTab === 'presets' && (
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block uppercase tracking-wider">
                Curated Designer Portraits
              </label>
              <div className="grid grid-cols-2 gap-3">
                {PORTRAIT_PRESETS.map((preset) => {
                  const isSelected = selectedAvatar === preset.url;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => {
                        setSelectedAvatar(preset.url);
                        setFileName('');
                      }}
                      className={`group p-2 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#FFC928] bg-[#FFC928]/10 ring-2 ring-[#FFC928]/40'
                          : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/40'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-12 h-12 rounded-xl object-cover ring-1 ring-black/10"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-neutral-900 dark:text-white block truncate">
                          {preset.label}
                        </span>
                        <span className="text-[10px] text-neutral-500">
                          {isSelected ? 'Selected' : 'Click to select'}
                        </span>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#FFC928] text-neutral-950 flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-neutral-50 dark:bg-neutral-900/60 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              setSelectedAvatar(currentAvatar);
              setFileName('');
            }}
            className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Reset
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Save Profile Photo</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
