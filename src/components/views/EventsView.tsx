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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              className="group bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs hover:border-[#FFC928]/70 dark:hover:border-[#FFC928]/50 hover:shadow-sm transition-all flex flex-col justify-between space-y-4 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC928]/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#B87A00] dark:text-[#FFC928]">
                    {evt.category}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    {evt.isVirtual ? '🌐 Virtual stream' : '📍 In-person event'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-snug group-hover:text-[#B87A00] dark:group-hover:text-[#FFC928] transition-colors">
                  {evt.title}
                </h3>

                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-3">
                  {evt.description}
                </p>

                <div className="space-y-1.5 pt-2 text-xs text-neutral-500">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{evt.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                    <span className="truncate">{evt.location}</span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928] opacity-85 group-hover:opacity-100 pt-1">
                  <span>View details</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                  <Users className="w-3.5 h-3.5" />
                  <span className="tabular-nums font-medium">{evt.attendeesCount} attending</span>
                </div>

                <div className="flex items-center gap-2">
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
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${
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
            </div>
          );
        })}
      </div>
    </div>
  );
};
