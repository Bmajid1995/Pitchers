import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Video,
  Plus,
  X,
  Share2,
  Trash2,
  CheckCircle2,
  Globe,
  Sparkles,
} from 'lucide-react';
import { Project } from '../../types';

export interface CompanyEvent {
  id: string;
  title: string;
  category: string;
  date: string;
  monthShort: string;
  day: string;
  time: string;
  format: 'virtual' | 'in-person';
  location: string;
  status: 'upcoming' | 'draft' | 'past';
  rsvps: number;
  description: string;
}

interface CompanyEventsTabProps {
  project: Project;
  onToast?: (msg: string) => void;
}

type EventFilter = 'all' | 'upcoming' | 'virtual' | 'in-person' | 'drafts' | 'past';

const getStorageKey = (projectId: string) => `pitchers_company_events_${projectId}`;

const getInitialEvents = (project: Project): CompanyEvent[] => [
  {
    id: `evt_${project.id}_1`,
    title: `${project.title} Live Product Demo & Q&A`,
    category: 'Demo Day',
    date: '2027-01-18',
    monthShort: 'JAN',
    day: '18',
    time: '5:00 PM GMT',
    format: 'virtual',
    location: 'Pitchers Live Stream Room',
    status: 'upcoming',
    rsvps: 42,
    description:
      'Walk through our latest product milestones, upcoming roadmap, and open Q&A with the founding team.',
  },
  {
    id: `evt_${project.id}_2`,
    title: 'Founders & Designers Studio Mixer',
    category: 'Networking',
    date: '2027-02-04',
    monthShort: 'FEB',
    day: '04',
    time: '6:30 PM GMT',
    format: 'in-person',
    location: 'Shoreditch Loft, London',
    status: 'upcoming',
    rsvps: 28,
    description:
      'An intimate evening meetup bringing together early-stage founders, product designers, and angel operators.',
  },
  {
    id: `evt_${project.id}_3`,
    title: 'Spring Community Launch Kickoff',
    category: 'Launch Event',
    date: '2027-03-10',
    monthShort: 'MAR',
    day: '10',
    time: '4:00 PM GMT',
    format: 'virtual',
    location: 'YouTube Live & Pitchers',
    status: 'draft',
    rsvps: 0,
    description:
      'Draft announcement session for our upcoming community toolkit and partner showcase.',
  },
];

const parseDateBadge = (isoDate: string): { monthShort: string; day: string } => {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return { monthShort: 'TBD', day: '--' };
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = parseInt(parts[1], 10);
  const d = parts[2].padStart(2, '0');
  return {
    monthShort: months[(m - 1 + 12) % 12] || 'TBD',
    day: d,
  };
};

export const CompanyEventsTab: React.FC<CompanyEventsTabProps> = ({ project, onToast }) => {
  const [events, setEvents] = useState<CompanyEvent[]>(() => {
    try {
      const saved = localStorage.getItem(getStorageKey(project.id));
      if (saved) return JSON.parse(saved);
    } catch {}
    return getInitialEvents(project);
  });

  const [filter, setFilter] = useState<EventFilter>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Create form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Workshop');
  const [format, setFormat] = useState<'virtual' | 'in-person'>('virtual');
  const [date, setDate] = useState('2027-02-20');
  const [time, setTime] = useState('5:00 PM GMT');
  const [location, setLocation] = useState('Pitchers Live Stream');
  const [status, setStatus] = useState<'upcoming' | 'draft'>('upcoming');
  const [description, setDescription] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(project.id), JSON.stringify(events));
    } catch {}
  }, [events, project.id]);

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (filter === 'all') return true;
      if (filter === 'upcoming') return evt.status === 'upcoming';
      if (filter === 'drafts') return evt.status === 'draft';
      if (filter === 'past') return evt.status === 'past';
      if (filter === 'virtual') return evt.format === 'virtual';
      if (filter === 'in-person') return evt.format === 'in-person';
      return true;
    });
  }, [events, filter]);

  const upcomingCount = events.filter((e) => e.status === 'upcoming').length;
  const totalRsvps = events.reduce((acc, e) => acc + e.rsvps, 0);
  const virtualCount = events.filter((e) => e.format === 'virtual').length;
  const avgRsvps = events.length > 0 ? Math.round(totalRsvps / events.length) : 0;

  const resetForm = () => {
    setTitle('');
    setCategory('Workshop');
    setFormat('virtual');
    setDate('2027-02-20');
    setTime('5:00 PM GMT');
    setLocation('Pitchers Live Stream');
    setStatus('upcoming');
    setDescription('');
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const badge = parseDateBadge(date);
    const newEvt: CompanyEvent = {
      id: `evt_${Date.now()}`,
      title: title.trim(),
      category,
      date,
      monthShort: badge.monthShort,
      day: badge.day,
      time: time.trim() || '5:00 PM GMT',
      format,
      location: location.trim() || (format === 'virtual' ? 'Online Stream' : 'TBD'),
      status,
      rsvps: status === 'upcoming' ? 1 : 0,
      description: description.trim() || `Hosted by ${project.title}.`,
    };
    setEvents((prev) => [newEvt, ...prev]);
    setIsCreateOpen(false);
    resetForm();
    onToast?.(
      status === 'upcoming'
        ? `Event "${newEvt.title}" published`
        : `Event "${newEvt.title}" saved as draft`
    );
  };

  const handleTogglePublish = (evtId: string) => {
    const target = events.find((e) => e.id === evtId);
    if (!target) return;
    const nextStatus: CompanyEvent['status'] = target.status === 'draft' ? 'upcoming' : 'draft';
    setEvents((prev) =>
      prev.map((e) => (e.id === evtId ? { ...e, status: nextStatus } : e))
    );
    onToast?.(
      nextStatus === 'upcoming'
        ? `"${target.title}" is now live`
        : `"${target.title}" moved to drafts`
    );
  };

  const handleDeleteEvent = (evtId: string) => {
    const target = events.find((e) => e.id === evtId);
    setEvents((prev) => prev.filter((e) => e.id !== evtId));
    if (target) onToast?.(`Removed "${target.title}"`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Filter Bar */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-2.5 flex-wrap shadow-xs">
        <span className="text-[11px] sm:text-xs font-bold text-neutral-400 dark:text-neutral-500 tracking-wider uppercase mr-1">
          FILTER BY:
        </span>
        {(
          [
            { id: 'all', label: 'All Events' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'virtual', label: 'Virtual' },
            { id: 'in-person', label: 'In-Person' },
            { id: 'drafts', label: 'Drafts' },
            { id: 'past', label: 'Past' },
          ] as const
        ).map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#FFC928] text-neutral-950 font-bold shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 2. 4 Stat Cards (2x2 Grid matching Jobs tab) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
          <div>
            <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
              UPCOMING EVENTS
            </span>
            <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
              {upcomingCount}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
              <span>Live & accepting RSVPs</span>
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6 stroke-[2]" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
          <div>
            <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
              TOTAL RSVPS
            </span>
            <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
              {totalRsvps}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
              <span>↑</span>
              <span>18% from last month</span>
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6 stroke-[2]" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
          <div>
            <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
              VIRTUAL SESSIONS
            </span>
            <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
              {virtualCount}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 dark:text-neutral-400 mt-2">
              <span>Global audience reach</span>
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Video className="w-6 h-6 stroke-[2]" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-2xl p-5 sm:p-6 shadow-xs flex justify-between items-start">
          <div>
            <span className="block text-[11px] sm:text-xs font-bold text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
              AVG. RSVPS / EVENT
            </span>
            <span className="block text-3xl sm:text-4xl font-extrabold text-[#D99B00] dark:text-[#FFC928] mt-1.5 tabular-nums">
              {avgRsvps}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
              <span>↑</span>
              <span>Steady growth</span>
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 text-[#D99B00] dark:text-[#FFC928] flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6 stroke-[2]" />
          </div>
        </div>
      </div>

      {/* 3. Hosted Events List Card */}
      <div className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-neutral-800/80 flex-wrap">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
              Hosted & Upcoming Events
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Manage webinars, mixers, and product launches for {project.title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Event</span>
          </button>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="py-12 sm:py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-400 mx-auto flex items-center justify-center">
              <Calendar className="w-7 h-7 stroke-[1.5]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                No Events Found
              </h3>
              <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
                Host a live demo, founder roundtable, or community meetup to engage your followers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Create Event</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-neutral-800">
            {filteredEvents.map((evt) => (
              <div
                key={evt.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {/* Date Badge */}
                  <div className="w-13 h-14 rounded-2xl bg-[#FFF6D6] dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/40 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-extrabold tracking-wider text-[#B87A00] dark:text-[#FFC928] leading-none">
                      {evt.monthShort}
                    </span>
                    <span className="text-lg font-extrabold text-neutral-900 dark:text-white leading-tight mt-0.5 tabular-nums">
                      {evt.day}
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-sm sm:text-[15px] text-neutral-900 dark:text-white">
                        {evt.title}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                          evt.status === 'upcoming'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : evt.status === 'draft'
                            ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                            : 'bg-slate-100 dark:bg-neutral-800/60 text-neutral-500'
                        }`}
                      >
                        {evt.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                        {evt.category}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="flex items-center gap-3 flex-wrap text-[11px] text-neutral-500 dark:text-neutral-400 pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {evt.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {evt.format === 'virtual' ? (
                          <Globe className="w-3.5 h-3.5" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5" />
                        )}
                        {evt.location}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-neutral-700 dark:text-neutral-300 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFC928]" />
                        {evt.rsvps} RSVPs
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(evt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      evt.status === 'draft'
                        ? 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950'
                        : 'border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {evt.status === 'draft' ? 'Publish' : 'Move to Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href).catch(() => {});
                      onToast?.(`Event link copied for "${evt.title}"`);
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    title="Copy event link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(evt.id)}
                    className="p-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                    title="Delete event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {isCreateOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
            onClick={() => setIsCreateOpen(false)}
          >
            <form
              onSubmit={handleCreateEvent}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-800 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            >
              <div className="px-5 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white leading-tight">
                      Create Company Event
                    </h3>
                    <p className="text-[11px] text-neutral-500">
                      Hosting as {project.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                    Event Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Founder Pitch Night & Product Demo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 focus:border-[#FFC928]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 cursor-pointer"
                    >
                      <option value="Workshop">Workshop</option>
                      <option value="Demo Day">Demo Day</option>
                      <option value="Webinar">Webinar</option>
                      <option value="Networking">Networking</option>
                      <option value="Launch Event">Launch Event</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                      Format
                    </label>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700">
                      {(['virtual', 'in-person'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => {
                            setFormat(fmt);
                            setLocation(fmt === 'virtual' ? 'Pitchers Live Stream' : '');
                          }}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                            format === fmt
                              ? 'bg-[#FFC928] text-neutral-950'
                              : 'text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                      Time
                    </label>
                    <input
                      type="text"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      placeholder="5:00 PM GMT"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                    {format === 'virtual' ? 'Stream Platform / Link' : 'Venue Address'}
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={
                      format === 'virtual'
                        ? 'e.g. Zoom / Pitchers Stream'
                        : 'e.g. Shoreditch Loft, London'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What will attendees learn or experience?"
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40 resize-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setStatus('upcoming')}
                    className={`flex-1 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      status === 'upcoming'
                        ? 'border-[#FFC928] bg-[#FFC928]/15 text-neutral-900 dark:text-[#FFC928]'
                        : 'border-slate-200 dark:border-neutral-700 text-neutral-500'
                    }`}
                  >
                    Publish Immediately
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('draft')}
                    className={`flex-1 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      status === 'draft'
                        ? 'border-[#FFC928] bg-[#FFC928]/15 text-neutral-900 dark:text-[#FFC928]'
                        : 'border-slate-200 dark:border-neutral-700 text-neutral-500'
                    }`}
                  >
                    Save as Draft
                  </button>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{status === 'upcoming' ? 'Publish Event' : 'Save Draft'}</span>
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};
