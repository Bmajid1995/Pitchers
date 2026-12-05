import React, { useState, useRef } from 'react';
import { X, Check, Sparkles, UploadCloud, RefreshCw, Image as ImageIcon, Trash2 } from 'lucide-react';
import { ARTWORK_PRESETS, ProfileCoverArtwork } from './ProfileCoverArtwork';

interface CoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentColor?: string;
  currentArtwork?: string;
  currentImage?: string;
  onSelectArtwork: (artworkId: string, color: string, customImage?: string) => void;
}

export const CoverModal: React.FC<CoverModalProps> = ({
  isOpen,
  onClose,
  currentColor = '#FFC928',
  currentArtwork = 'signature',
  currentImage,
  onSelectArtwork,
}) => {
  const [selectedArtwork, setSelectedArtwork] = useState<string>(
    currentArtwork === 'modernist' ? 'signature' : (currentArtwork || 'signature')
  );
  const [selectedColor, setSelectedColor] = useState<string>(currentColor || '#FFC928');
  const [uploadedImage, setUploadedImage] = useState<string | undefined>(currentImage);
  const [fileName, setFileName] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'presets' | 'upload'>('presets');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const colorPalettes = [
    { label: 'Signature Yellow', value: '#FFC928' },
    { label: 'Warm Amber', value: '#F59E0B' },
    { label: 'Golden Sunlight', value: '#FBBF24' },
    { label: 'Deep Ochre', value: '#D97706' },
  ];

  // Handle local file upload from computer
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate image type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP, etc.).');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setUploadedImage(dataUrl);
        // Automatically switch live preview to show the uploaded image
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    onSelectArtwork(selectedArtwork, selectedColor, uploadedImage);
    onClose();
  };

  const handleSelectPreset = (presetId: string) => {
    setSelectedArtwork(presetId);
    setUploadedImage(undefined);
    setFileName('');
  };

  const handleResetToDefault = () => {
    setSelectedArtwork('signature');
    setSelectedColor('#FFC928');
    setUploadedImage(undefined);
    setFileName('');
    setActiveTab('presets');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#14171D] border border-slate-200 dark:border-neutral-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFC928]/20 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                Change Cover Artwork
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Choose a minimal signature design or upload your own image.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          
          {/* Live Preview Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              <span className="flex items-center gap-1.5">
                <span>Live Banner Preview</span>
                {uploadedImage && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                    Custom Image
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset to Signature Look</span>
              </button>
            </div>

            {/* Banner Preview Canvas */}
            <div className="relative h-32 sm:h-36 w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-800 shadow-inner">
              {uploadedImage ? (
                <img
                  src={uploadedImage}
                  alt="Custom cover banner preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ProfileCoverArtwork
                  artworkId={selectedArtwork}
                  color={selectedColor}
                />
              )}

              {/* Tag indicator on preview */}
              <div className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white">
                {uploadedImage ? 'Custom Upload' : (ARTWORK_PRESETS.find((p) => p.id === selectedArtwork)?.name || 'Signature')}
              </div>

              {uploadedImage && (
                <button
                  type="button"
                  onClick={() => {
                    setUploadedImage(undefined);
                    setFileName('');
                  }}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/70 hover:bg-red-600 text-white backdrop-blur-md transition-colors cursor-pointer"
                  title="Remove uploaded image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'presets'
                  ? 'bg-white dark:bg-[#14171D] text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Minimal Artwork Designs ({ARTWORK_PRESETS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'upload'
                  ? 'bg-white dark:bg-[#14171D] text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Upload from Computer</span>
            </button>
          </div>

          {/* TAB 1: Minimal Artwork Presets */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ARTWORK_PRESETS.map((preset) => {
                  const isSelected = selectedArtwork === preset.id && !uploadedImage;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`group relative rounded-xl border p-2.5 flex flex-col gap-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#FFC928] bg-[#FFC928]/5 dark:bg-[#FFC928]/10 ring-2 ring-[#FFC928]/40 shadow-xs'
                          : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/40'
                      }`}
                    >
                      {/* Mini Thumbnail */}
                      <div className="relative h-18 w-full rounded-lg overflow-hidden border border-black/5 dark:border-white/5">
                        <ProfileCoverArtwork
                          artworkId={preset.id}
                          color={selectedColor}
                        />
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#FFC928] text-neutral-950 flex items-center justify-center shadow-xs">
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </div>
                        )}
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.2 rounded bg-black/60 text-[9px] font-bold text-white tracking-wider uppercase">
                          {preset.tag}
                        </span>
                      </div>

                      {/* Info */}
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white">
                            {preset.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mt-0.5">
                          {preset.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Color Tone Accent */}
              <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-neutral-800">
                <span className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider block">
                  Color Scheme Tone
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {colorPalettes.map((c) => {
                    const isSelected = selectedColor.toLowerCase() === c.value.toLowerCase();
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setSelectedColor(c.value)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#FFC928] ring-2 ring-[#FFC928]/40 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold'
                            : 'border-gray-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-gray-300 dark:hover:border-neutral-700'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: c.value }}
                        />
                        <span>{c.label}</span>
                        {isSelected && <Check className="w-3 h-3 text-[#D99B00] dark:text-[#FFC928]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Upload from Computer */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 dark:border-neutral-700 hover:border-[#FFC928] dark:hover:border-[#FFC928] rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-neutral-50/50 dark:bg-neutral-900/40 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#FFC928]/20 group-hover:bg-[#FFC928]/30 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center mb-3 transition-transform group-hover:scale-105">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-1">
                  Click to browse from your computer
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mb-3">
                  Upload any JPG, PNG, WEBP or GIF image. Recommended resolution is 1200 × 300px for best quality banner.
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
                    <span className="truncate max-w-[280px] sm:max-w-md">{fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedImage(undefined);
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

        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-neutral-50 dark:bg-neutral-900/60 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <span className="text-xs text-neutral-400">
            {uploadedImage ? 'Custom banner image selected' : `${ARTWORK_PRESETS.find((p) => p.id === selectedArtwork)?.name || 'Signature'} selected`}
          </span>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Apply Cover Artwork</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
