import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  Check,
  Share2,
  CalendarPlus,
  Copy,
  CheckCircle2,
  Globe,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { PitchEvent, User } from '../../types';
import { Avatar } from '../common/Avatar';
import { MOCK_USERS } from '../../data/mockData';

interface EventDetailPageProps {
  event: PitchEvent;
  allEvents: PitchEvent[];
  onBack: () => void;
  onSelectEvent: (eventId: string) => void;
  onToggleAttend: (eventId: string) => void;
  onShareEvent: (event: PitchEvent) => void;
  onOrganizerClick?: (user: User) => void;
  onMessageHost?: (event: PitchEvent) => void;
  onToast?: (msg: string) => void;
}

const getEventHighlights = (event: PitchEvent): string[] => {
  const cat = event.category.toLowerCase();
  if (cat.includes('pitch')) {
    return [
      'Curated live 5-minute founder pitches followed by open investor Q&A',
      'Small-group networking breakouts with angels, operators, and venture partners',
      'Post-event deck summaries and founder contacts shared with registered attendees',
    ];
  }
  if (cat.includes('publish') || cat.includes('editorial')) {
    return [
      'Candid roundtable led by experienced editorial and media directors',
      'Actionable frameworks for reader retention, subscriptions, and community trust',
      'Open audience discussion and collaborative note sharing after the session',
    ];
  }
  return [
    'Relaxed afternoon meetup with fellow founders, designers, and product builders',
    'Informal design critiques, early product demos, and peer feedback',
    'Opportunity to find co-founders, collaborators, and early-stage advisors',
  ];
};

const getEventAgenda = (event: PitchEvent) => [
  {
    index: '01',
    time: 'First 15 min',
    title: 'Welcome & Introductions',
    detail: 'Opening remarks, room context, and overview of participating founders and hosts.',
  },
  {
    index: '02',
    time: 'Main Session',
    title: event.isVirtual ? 'Live Session & Featured Demos' : 'Keynote Talks & Showcases',
    detail: `Hosted by ${event.organizer.name} with live commentary and interactive prompts.`,
  },
  {
    index: '03',
    time: 'Final 30 min',
    title: 'Audience Q&A & Open Networking',
    detail: 'Ask questions directly, connect with attendees, and exchange follow-up pitches.',
  },
];

export const EventDetailPage: React.FC<EventDetailPageProps> = ({
  event,
  allEvents,
  onBack,
  onSelectEvent,
  onToggleAttend,
  onShareEvent,
  onOrganizerClick,
  onMessageHost,
  onToast,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  // Scroll to top cleanly when opening or switching events
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [event.id]);

  const highlights = getEventHighlights(event);
  const agenda = getEventAgenda(event);
  const relatedEvents = allEvents.filter((e) => e.id !== event.id).slice(0, 2);

  // Sample attendee avatars drawn from real app users
  const sampleAttendees = Object.values(MOCK_USERS)
    .filter((u) => u.id !== event.organizer.id)
    .slice(0, 4);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/#event-${event.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    onToast?.('Event link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadIcs = () => {
    const cleanTitle = event.title.replace(/[^\w\s-]/g, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Pitchers//Events//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@pitchers.com`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
      `LOCATION:${event.location}`,
      'DTSTART:20260716T180000Z',
      'DTEND:20260716T200000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanTitle.toLowerCase().replace(/\s+/g, '-') || 'pitchers-event'}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Calendar invite (.ics) downloaded');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-10">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Events</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Copy link'}</span>
          </button>
          <button
            type="button"
            onClick={() => onShareEvent(event)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-800 dark:text-neutral-100 bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Full-Page Event Card */}
      <article className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-xs">
        {/* Hero Band */}
        <div className="relative px-6 sm:px-9 pt-8 pb-7 bg-gradient-to-br from-[#FFF9E3] via-[#FFF1BC] to-[#FFE28A] dark:from-[#211C10] dark:via-[#1B1914] dark:to-[#12161D] border-b border-amber-200/70 dark:border-neutral-800">
          {event.coverImage && (
            <>
              <img
                src={event.coverImage}
                alt={event.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-25 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/75 via-transparent to-transparent dark:from-[#12161D]/90 pointer-events-none" />
            </>
          )}

          <div className="relative space-y-4">
            {/* Unboxed Metadata Kicker (zero pill clutter) */}
            <div className="flex items-center gap-2 flex-wrap text-xs font-medium text-neutral-700 dark:text-neutral-300">
              <span className="font-bold text-[#9A6600] dark:text-[#FFC928]">
                {event.category}
              </span>
              <span aria-hidden="true" className="text-neutral-400">·</span>
              <span className="inline-flex items-center gap-1">
                {event.isVirtual ? (
                  <Globe className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                )}
                <span>{event.isVirtual ? 'Virtual stream' : 'In-person event'}</span>
              </span>
              <span aria-hidden="true" className="text-neutral-400">·</span>
              <span>{event.date}</span>
              {event.isAttending && (
                <>
                  <span aria-hidden="true" className="text-neutral-400">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Registered</span>
                  </span>
                </>
              )}
            </div>

            {/* Balanced Display Headline */}
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-tight max-w-3xl text-balance">
              {event.title}
            </h1>

            <p className="text-sm sm:text-[15px] text-neutral-700 dark:text-neutral-300 leading-relaxed max-w-2xl">
              {event.description}
            </p>

            {/* Primary Action Row */}
            <div className="flex items-center gap-2.5 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => onToggleAttend(event.id)}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                  event.isAttending
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90'
                    : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs'
                }`}
              >
                {event.isAttending ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Attending · Cancel RSVP</span>
                  </>
                ) : (
                  <span>RSVP / Join Event</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold bg-white/90 dark:bg-neutral-900/80 text-neutral-800 dark:text-neutral-200 border border-slate-200/90 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CalendarPlus className="w-4 h-4 text-[#B87A00] dark:text-[#FFC928]" />
                <span>Add to Calendar</span>
              </button>

              <button
                type="button"
                onClick={() => onShareEvent(event)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold bg-white/90 dark:bg-neutral-900/80 text-neutral-800 dark:text-neutral-200 border border-slate-200/90 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Event</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Key Info Strip (hairline divided, zero nested boxes) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-neutral-800 border-b border-slate-100 dark:border-neutral-800">
          <div className="px-6 py-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Date</span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white leading-snug">
              {event.date}
            </p>
          </div>

          <div className="px-6 py-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
              <Clock className="w-3.5 h-3.5" />
              <span>Time</span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white leading-snug tabular-nums">
              {event.time}
            </p>
          </div>

          <div className="px-6 py-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>{event.isVirtual ? 'Location & Stream' : 'Venue'}</span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white leading-snug">
              {event.location}
            </p>
          </div>

          <div className="px-6 py-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
              <Users className="w-3.5 h-3.5" />
              <span>Attendance</span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white leading-snug tabular-nums">
              {event.attendeesCount.toLocaleString()} registered
            </p>
          </div>
        </div>

        {/* Two-Column Editorial Content */}
        <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Main Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* About */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                About this Event
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-7 max-w-[68ch]">
                {event.description} Whether you are pitching your next milestone, exploring
                collaborations, or looking to learn directly from founders and operators in the
                Pitchers community, this session is structured to give everyone meaningful
                takeaways and real connections.
              </p>
            </section>

            <hr className="border-slate-100 dark:border-neutral-800" />

            {/* What to Expect */}
            <section className="space-y-3.5">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                What to Expect
              </h2>
              <ul className="space-y-3">
                {highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <hr className="border-slate-100 dark:border-neutral-800" />

            {/* Editorial Session Agenda */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Session Agenda
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-neutral-800">
                {agenda.map((step) => (
                  <div
                    key={step.index}
                    className="py-4 first:pt-1 last:pb-0 flex items-start gap-4"
                  >
                    <span className="text-sm font-bold text-[#B87A00] dark:text-[#FFC928] tabular-nums w-7 shrink-0 pt-0.5">
                      {step.index}.
                    </span>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                          {step.title}
                        </h3>
                        <span className="text-xs text-neutral-400">· {step.time}</span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Side Rail */}
          <aside className="lg:col-span-4 space-y-7 lg:border-l lg:border-slate-100 lg:dark:border-neutral-800 lg:pl-8">
            {/* Host */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-neutral-400 tracking-wide">
                Hosted by
              </h3>
              <button
                type="button"
                onClick={() => onOrganizerClick?.(event.organizer)}
                className="flex items-center gap-3 text-left group cursor-pointer w-full"
              >
                <Avatar
                  src={event.organizer.avatar}
                  name={event.organizer.name}
                  size="md"
                  className="w-11 h-11 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-neutral-900 dark:text-white group-hover:underline truncate">
                      {event.organizer.name}
                    </span>
                    {event.organizer.isVerified && (
                      <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shrink-0">
                        <Check className="w-2 h-2 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  {event.organizer.role && (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      {event.organizer.role}
                    </p>
                  )}
                </div>
              </button>

              {onMessageHost && (
                <button
                  type="button"
                  onClick={() => onMessageHost(event)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span>Message Host</span>
                </button>
              )}
            </section>

            <hr className="border-slate-100 dark:border-neutral-800" />

            {/* Going / Community */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-neutral-400 tracking-wide">
                People Attending
              </h3>
              <div className="flex flex-col gap-2.5">
                <div className="flex -space-x-2 shrink-0">
                  {sampleAttendees.map((person) => (
                    <Avatar
                      key={person.id}
                      src={person.avatar}
                      name={person.name}
                      size="xs"
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-white dark:ring-[#12161D]"
                    />
                  ))}
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 tabular-nums">
                  <span className="font-bold text-neutral-900 dark:text-white">
                    {event.attendeesCount.toLocaleString()}
                  </span>{' '}
                  members going
                </p>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Founders, designers, angel investors, and builders from the Pitchers network.
              </p>
            </section>

            <hr className="border-slate-100 dark:border-neutral-800" />

            {/* Share & Save Links */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold text-neutral-400 tracking-wide mb-2.5">
                Share & Calendar
              </h3>
              <button
                type="button"
                onClick={() => onShareEvent(event)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Share2 className="w-3.5 h-3.5 text-[#B87A00] dark:text-[#FFC928]" />
                  <span>Share on Pitchers & Socials</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-neutral-500" />
                  )}
                  <span>{copiedLink ? 'Link Copied' : 'Copy Direct Link'}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <CalendarPlus className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Download Calendar (.ics)</span>
                </span>
              </button>
            </section>
          </aside>
        </div>
      </article>

      {/* More Upcoming Events */}
      {relatedEvents.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
              More Upcoming Events
            </h2>
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-semibold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
            >
              View all events
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedEvents.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => onSelectEvent(other.id)}
                className="text-left group bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 hover:border-[#FFC928]/70 dark:hover:border-[#FFC928]/50 transition-all space-y-1.5 cursor-pointer"
              >
                <p className="text-xs text-neutral-500">
                  <span className="font-semibold text-[#B87A00] dark:text-[#FFC928]">
                    {other.category}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{other.date}</span>
                </p>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors leading-snug">
                  {other.title}
                </h3>
                <p className="text-xs text-neutral-500 truncate">{other.location}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
