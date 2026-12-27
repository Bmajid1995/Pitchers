import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Check, Share2, ArrowRight } from 'lucide-react';
import { PitchEvent, User } from '../../types';
import { Badge } from '../common/Badge';
import { EventDetailPage } from '../events/EventDetailPage';

interface EventsViewProps {
  events: PitchEvent[];
  onToggleAttend: (eventId: string) => void;
  onShareEvent?: (event: PitchEvent) => void;
  onOrganizerClick?: (user: User) => void;
  onMessageHost?: (event: PitchEvent) => void;
  onToast?: (msg: string) => void;
  selectedEventId?: string | null;
  onSelectEventId?: (eventId: string | null) => void;
}

export const EventsView: React.FC<EventsViewProps> = ({
  events,
  onToggleAttend,
  onShareEvent,
  onOrganizerClick,
  onMessageHost,
  onToast,
  selectedEventId: controlledSelectedEventId,
  onSelectEventId,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'attending' | 'virtual' | 'inperson'>('all');
  const [localSelectedEventId, setLocalSelectedEventId] = useState<string | null>(null);

  const selectedEventId =
    controlledSelectedEventId !== undefined ? controlledSelectedEventId : localSelectedEventId;
  const setSelectedEventId = (id: string | null) => {
    if (onSelectEventId) {
      onSelectEventId(id);
    } else {
      setLocalSelectedEventId(id);
    }
  };

  const selectedEvent = selectedEventId
    ? events.find((e) => e.id === selectedEventId) || null
    : null;

  const attendingCount = events.filter((e) => e.isAttending).length;
  const virtualCount = events.filter((e) => e.isVirtual).length;
  const inPersonCount = events.filter((e) => !e.isVirtual).length;

  const eventFilterOptions = [
    { id: 'all' as const, label: 'All Events', count: events.length },
    { id: 'attending' as const, label: 'Attending / RSVPs', count: attendingCount },
    { id: 'virtual' as const, label: 'Virtual Pitches', count: virtualCount },
    { id: 'inperson' as const, label: 'In-Person', count: inPersonCount },
  ];

  const filteredEvents = events.filter((evt) => {
    if (selectedFilter === 'attending') return evt.isAttending;
    if (selectedFilter === 'virtual') return evt.isVirtual;
    if (selectedFilter === 'inperson') return !evt.isVirtual;
    return true;
  });

  const handleShare = (evt: PitchEvent) => {
    if (onShareEvent) {
      onShareEvent(evt);
    } else {
      navigator.clipboard?.writeText(`${window.location.origin}/#event-${evt.id}`).catch(() => {});
      onToast?.('Event link copied to clipboard!');
    }
  };

  if (selectedEvent) {
    return (
      <EventDetailPage
        event={selectedEvent}
        allEvents={events}
        onBack={() => setSelectedEventId(null)}
        onSelectEvent={(id) => setSelectedEventId(id)}
        onToggleAttend={onToggleAttend}
        onShareEvent={handleShare}
        onOrganizerClick={onOrganizerClick}
        onMessageHost={onMessageHost}
        onToast={onToast}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Upcoming Pitches & Masterclasses
          </h2>
          <p className="text-xs text-neutral-500">
            Click any event for full agenda, details, calendar invite, and sharing options.
          </p>
        </div>
      </div>

      {/* Filter Options with Badges */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none">
        {eventFilterOptions.map((opt) => {
          const isActive = selectedFilter === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setSelectedFilter(opt.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold shadow-2xs'
                  : 'bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span>{opt.label}</span>
              <Badge
                count={opt.count}
                variant={isActive ? 'accent' : 'neutral'}
                size="xs"
              />
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filteredEvents.map((evt) => {
          return (
            <div
              key={evt.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedEventId(evt.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedEventId(evt.id);
                }
              }}
              className="group bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-[#FFC928]/70 dark:hover:border-[#FFC928]/50 hover:shadow-sm transition-all space-y-3 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
            >
              {/* Top Row: Title + Category + Actions */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928]">
                      {evt.category}
                    </span>
                    <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      {evt.isVirtual ? '🌐 Virtual stream' : '📍 In-person event'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-snug group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                    {evt.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(evt);
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    title="Share event"
                    aria-label="Share event"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleAttend(evt.id);
                    }}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                      evt.isAttending
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                        : 'bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 shadow-xs'
                    }`}
                  >
                    {evt.isAttending ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Attending</span>
                      </>
                    ) : (
                      <span>RSVP / Join</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-2">
                {evt.description}
              </p>

              {/* Bottom Horizontal Metadata Row */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-neutral-800/80 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-neutral-500 dark:text-neutral-400">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>{evt.date}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>{evt.time}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span className="truncate max-w-[260px]">{evt.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
                    <Users className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>{evt.attendeesCount} attending</span>
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928] opacity-85 group-hover:opacity-100 shrink-0">
                  <span>View details</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
