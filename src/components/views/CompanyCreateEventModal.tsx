import React, { useState, useRef } from 'react';
import {
  Calendar,
  X,
  Clock,
  MapPin,
  Globe,
  Video,
  Users,
  Upload,
  Plus,
  Trash2,
  Bold,
  Italic,
  Heading2,
  List,
  Sparkles,
  Link2,
  Save,
  CheckCircle2,
  AlertCircle,
  Ticket,
  Mic,
} from 'lucide-react';
import { Project } from '../../types';

export interface CompanyEventAgendaItem {
  id: string;
  time: string;
  title: string;
}

export interface CompanyEventPayload {
  title: string;
  category: string;
  format: 'virtual' | 'in-person' | 'hybrid';
  date: string;
  time: string;
  timezone: string;
  location: string;
  registrationUrl?: string;
  capacity?: string;
  price?: string;
  coverImage?: string;
  speakers: string[];
  agenda: CompanyEventAgendaItem[];
  description: string;
  status: 'upcoming' | 'draft';
}

interface CompanyCreateEventModalProps {
  project: Project;
  onClose: () => void;
  onSubmit: (payload: CompanyEventPayload) => void;
}

const CATEGORIES = [
  'Workshop',
  'Demo Day',
  'Webinar',
  'Networking',
  'Launch Event',
  'Fireside / AMA',
  'Hackathon',
];

const TIMEZONES = ['GMT', 'UTC', 'EST', 'PST', 'CET', 'PKT', 'IST', 'GST'];

const parseDateBadge = (isoDate: string): { monthShort: string; day: string; weekday: string } => {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return { monthShort: 'TBD', day: '--', weekday: '' };
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = parseInt(parts[1], 10);
  const d = parts[2].padStart(2, '0');
  const dt = new Date(`${isoDate}T12:00:00`);
  const weekday = Number.isNaN(dt.getTime())
    ? ''
    : dt.toLocaleDateString('en-US', { weekday: 'short' });
  return { monthShort: months[(m - 1 + 12) % 12] || 'TBD', day: d, weekday };
};

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/60 focus:border-[#FFC928] transition-all';
const labelCls = 'block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1.5';

export const CompanyCreateEventModal: React.FC<CompanyCreateEventModalProps> = ({
  project,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Workshop');
  const [format, setFormat] = useState<'virtual' | 'in-person' | 'hybrid'>('virtual');
  const [date, setDate] = useState('2027-02-20');
  const [time, setTime] = useState('5:00 PM');
  const [timezone, setTimezone] = useState('GMT');
  const [location, setLocation] = useState('Pitchers Live Stream');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [description, setDescription] = useState('');
  const [coverPreview, setCoverPreview] = useState('');
  const [coverName, setCoverName] = useState('');

  // Optional extras
  const [showExtras, setShowExtras] = useState(false);
  const [capacity, setCapacity] = useState('');
  const [price, setPrice] = useState('Free');
  const [speakers, setSpeakers] = useState<string[]>([]);
  const [speakerDraft, setSpeakerDraft] = useState('');
  const [agenda, setAgenda] = useState<CompanyEventAgendaItem[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const coverInputRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  const badge = parseDateBadge(date);
  const initials = project.title
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleCoverFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a PNG, JPG, or WEBP banner image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Cover image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverPreview(reader.result);
        setCoverName(file.name);
        setErrorMsg('');
      }
    };
    reader.readAsDataURL(file);
  };

  const insertFormat = (prefix: string, suffix = '', placeholder = 'text') => {
    const el = descRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = description.slice(start, end) || placeholder;
    setDescription(description.slice(0, start) + prefix + selected + suffix + description.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const applyTemplate = () => {
    const eventTitle = title.trim() || `${project.title} Live Session`;
    setDescription(
      `## About ${eventTitle}\nJoin ${project.title} for an interactive ${category.toLowerCase()} exploring what we're building, practical lessons learned, and open community Q&A.\n\n## What You'll Learn\n- Live walkthrough of our latest release and roadmap\n- Behind-the-scenes product & growth insights\n- Direct networking and Q&A with our team`
    );
    if (errorMsg) setErrorMsg('');
  };

  const addSpeaker = () => {
    const clean = speakerDraft.trim();
    if (!clean) return;
    if (!speakers.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSpeakers((prev) => [...prev, clean]);
    }
    setSpeakerDraft('');
  };

  const addAgendaItem = () => {
    setAgenda((prev) => [
      ...prev,
      { id: `ag_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, time: '', title: '' },
    ]);
  };

  const handleAction = (status: 'upcoming' | 'draft') => {
    if (!title.trim()) {
      setErrorMsg('Please enter an event title.');
      return;
    }
    if (status === 'upcoming' && !date) {
      setErrorMsg('Please pick a date for your event.');
      return;
    }
    onSubmit({
      title: title.trim(),
      category,
      format,
      date,
      time: `${time.trim() || '5:00 PM'} ${timezone}`.trim(),
      timezone,
      location:
        location.trim() ||
        (format === 'virtual' ? 'Pitchers Live Stream' : format === 'hybrid' ? 'Venue + Live Stream' : 'Venue TBD'),
      registrationUrl: registrationUrl.trim() || undefined,
      capacity: capacity.trim() || undefined,
      price: price.trim() || 'Free',
      coverImage: coverPreview || undefined,
      speakers,
      agenda: agenda.filter((a) => a.title.trim()),
      description:
        description.trim() ||
        `Join ${project.title} for ${title.trim()} — a ${category.toLowerCase()} bringing our community together.`,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 border border-[#F4DC8C] dark:border-amber-800/50 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-neutral-950 dark:text-white truncate">
                Create Company Event
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                Hosting as {project.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable 2-Column Body */}
        <div className="overflow-y-auto flex-1 px-5 sm:px-7 py-5">
          {errorMsg && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Form Controls */}
            <div className="lg:col-span-8 space-y-5">
              {/* Cover Banner Upload */}
              <div>
                <label className={labelCls}>Event Cover Banner (optional)</label>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleCoverFile(f);
                  }}
                />
                {coverPreview ? (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-neutral-800 h-32 group">
                    <img src={coverPreview} alt="Event cover preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-xl bg-white text-neutral-900 text-xs font-bold cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoverPreview('');
                          setCoverName('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-neutral-700 hover:border-[#FFC928] bg-neutral-50/60 dark:bg-[#0D1117]/60 p-4 flex items-center gap-3.5 cursor-pointer transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                      <Upload className="w-5 h-5 text-neutral-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                        {coverName || 'Upload event banner image'}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        PNG, JPG, WEBP · Recommended 1600 × 800 px
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Title */}
              <div>
                <label className={labelCls}>
                  Event Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="e.g. Founder Pitch Night & Product Demo"
                  className={inputCls}
                  autoFocus
                />
              </div>

              {/* Category + Format */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Event Format</label>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-slate-200/80 dark:border-neutral-700/70">
                    {(
                      [
                        { id: 'virtual', label: 'Virtual' },
                        { id: 'in-person', label: 'In-Person' },
                        { id: 'hybrid', label: 'Hybrid' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setFormat(opt.id);
                          if (opt.id === 'virtual' && !location) setLocation('Pitchers Live Stream');
                          else if (opt.id === 'in-person' && location === 'Pitchers Live Stream') setLocation('');
                        }}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          format === opt.id
                            ? 'bg-[#FFC928] text-neutral-950 shadow-2xs'
                            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Date, Time & Timezone */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                <div className="sm:col-span-5">
                  <label className={labelCls}>
                    Event Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className={labelCls}>Start Time</label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      placeholder="5:00 PM"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Timezone</label>
                  <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputCls}>
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stream / Venue + Registration Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>
                    {format === 'virtual'
                      ? 'Stream Platform / Link'
                      : format === 'hybrid'
                      ? 'Venue & Stream Details'
                      : 'Venue Address'}
                  </label>
                  <div className="relative">
                    {format === 'virtual' ? (
                      <Video className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    ) : (
                      <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    )}
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={
                        format === 'virtual'
                          ? 'Zoom / Pitchers Live Stream'
                          : 'e.g. Shoreditch Loft, London'
                      }
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Registration URL (optional)</label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={registrationUrl}
                      onChange={(e) => setRegistrationUrl(e.target.value)}
                      placeholder="https://luma.com/..."
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
              </div>

              {/* Description with Rich Toolbar */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Event Description
                  </label>
                  <button
                    type="button"
                    onClick={applyTemplate}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Use starter template
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-neutral-700/80 overflow-hidden focus-within:ring-2 focus-within:ring-[#FFC928]/60 focus-within:border-[#FFC928]">
                  <div className="flex items-center gap-1 px-2.5 py-2 bg-neutral-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
                    <button type="button" onClick={() => insertFormat('**', '**', 'bold')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer" title="Bold"><Bold className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => insertFormat('*', '*', 'italic')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer" title="Italic"><Italic className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => insertFormat('\n## ', '', 'Heading')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer" title="Heading"><Heading2 className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => insertFormat('\n- ', '', 'Key takeaway')} className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer" title="Bullet list"><List className="w-3.5 h-3.5" /></button>
                    <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">{description.length} chars</span>
                  </div>
                  <textarea
                    ref={descRef}
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What will attendees learn, build, or experience at this event?"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y leading-relaxed"
                  />
                </div>
              </div>

              {/* Optional Extras: Capacity, Price, Speakers & Agenda */}
              <div className="pt-2 border-t border-slate-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowExtras((v) => !v)}
                  className="text-xs font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B87A00] dark:hover:text-[#FFC928] flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className={`w-3.5 h-3.5 transition-transform ${showExtras ? 'rotate-45' : ''}`} />
                  <span>{showExtras ? 'Hide speakers, agenda & ticketing' : 'Add speakers, agenda, capacity & ticketing (optional)'}</span>
                </button>

                {showExtras && (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={labelCls}>Max Capacity / Seats</label>
                        <div className="relative">
                          <Users className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="number"
                            min={1}
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                            placeholder="e.g. 150 (leave blank for unlimited)"
                            className={`${inputCls} pl-9 tabular-nums`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelCls}>Ticket Price</label>
                        <div className="relative">
                          <Ticket className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="Free or e.g. $25"
                            className={`${inputCls} pl-9`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Speakers */}
                    <div>
                      <label className={labelCls}>Speakers / Hosts</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={speakerDraft}
                          onChange={(e) => setSpeakerDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSpeaker();
                            }
                          }}
                          placeholder="e.g. Alex Rivera (CEO)"
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={addSpeaker}
                          className="px-4 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] hover:text-neutral-950 transition-colors cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>
                      {speakers.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {speakers.map((sp) => (
                            <span
                              key={sp}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FFF6D6] dark:bg-amber-950/40 text-[#8A5B00] dark:text-amber-200 border border-[#F4DC8C] dark:border-amber-800/50"
                            >
                              <Mic className="w-3 h-3" />
                              {sp}
                              <button
                                type="button"
                                onClick={() => setSpeakers((prev) => prev.filter((x) => x !== sp))}
                                className="cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Agenda */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          Session Agenda
                        </label>
                        <button
                          type="button"
                          onClick={addAgendaItem}
                          className="text-xs font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                        >
                          + Add Agenda Item
                        </button>
                      </div>
                      {agenda.map((item) => (
                        <div key={item.id} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={item.time}
                            onChange={(e) =>
                              setAgenda((prev) =>
                                prev.map((a) => (a.id === item.id ? { ...a, time: e.target.value } : a))
                              )
                            }
                            placeholder="5:00 PM"
                            className="w-28 px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-white dark:bg-[#0D1117] text-xs"
                          />
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              setAgenda((prev) =>
                                prev.map((a) => (a.id === item.id ? { ...a, title: e.target.value } : a))
                              )
                            }
                            placeholder="e.g. Live Product Demo & Q&A"
                            className={`${inputCls} py-2 text-xs`}
                          />
                          <button
                            type="button"
                            onClick={() => setAgenda((prev) => prev.filter((a) => a.id !== item.id))}
                            className="p-2 text-neutral-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Sticky Live Event Card Preview */}
            <div className="lg:col-span-4 lg:sticky lg:top-2 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Live Event Preview
              </p>

              <div className="rounded-2xl border border-slate-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#0D1117] overflow-hidden">
                {/* Banner */}
                <div className="relative h-28 bg-gradient-to-br from-[#FFE07D] via-[#FFC928] to-[#F4B400] overflow-hidden">
                  {coverPreview && (
                    <img src={coverPreview} alt="" className="w-full h-full object-cover" />
                  )}
                  <div className="absolute top-3 left-3 w-12 h-13 rounded-xl bg-white dark:bg-[#161B22] shadow-md flex flex-col items-center justify-center border border-slate-100 dark:border-neutral-700">
                    <span className="text-[9px] font-extrabold text-[#B87A00] dark:text-[#FFC928] tracking-wider leading-none">
                      {badge.monthShort}
                    </span>
                    <span className="text-lg font-extrabold text-neutral-950 dark:text-white leading-tight tabular-nums">
                      {badge.day}
                    </span>
                  </div>
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-neutral-950/75 text-white text-[10px] font-bold capitalize backdrop-blur-xs">
                    {format}
                  </span>
                </div>

                {/* Details */}
                <div className="p-4 space-y-3">
                  <div className="space-y-1">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-[#8A5B00] dark:text-[#FFC928]">
                      {category}
                    </span>
                    <h4 className="font-bold text-sm text-neutral-950 dark:text-white leading-snug">
                      {title.trim() || 'Your Event Title'}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {project.logo ? (
                      <img src={project.logo} alt={project.title} className="w-5 h-5 rounded-md object-cover bg-white shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-md bg-neutral-900 dark:bg-[#FFC928] text-white dark:text-neutral-950 text-[9px] font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                    )}
                    <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 truncate">
                      Hosted by <strong className="text-neutral-900 dark:text-white">{project.title}</strong>
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-neutral-600 dark:text-neutral-400 border-t border-slate-200/70 dark:border-neutral-800 pt-2.5">
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span>
                        {badge.weekday ? `${badge.weekday} · ` : ''}
                        {time.trim() || '5:00 PM'} {timezone}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      {format === 'virtual' ? (
                        <Globe className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      )}
                      <span className="truncate">{location.trim() || 'Pitchers Live Stream'}</span>
                    </p>
                  </div>

                  <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-3 leading-relaxed">
                    {description.trim()
                      ? description.replace(/##\s*/g, '').replace(/\*\*/g, '')
                      : 'Event description preview appears here.'}
                  </p>

                  {speakers.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {speakers.slice(0, 3).map((sp) => (
                        <span key={sp} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300">
                          {sp}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-neutral-800 text-[11px] font-semibold">
                    <span className="text-emerald-700 dark:text-emerald-400">{price.trim() || 'Free'}</span>
                    <span className="text-neutral-500 tabular-nums">
                      {capacity ? `${capacity} seats` : 'Open RSVP'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/50 p-3 flex items-start gap-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Events with a banner and clear agenda receive higher RSVPs from followers.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-[#0D1117]/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAction('draft')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:border-[#FFC928] transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleAction('upcoming')}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Publish Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
