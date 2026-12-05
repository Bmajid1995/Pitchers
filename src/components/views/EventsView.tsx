import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Check, ExternalLink } from 'lucide-react';
import { PitchEvent } from '../../types';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

interface EventsViewProps {
  events: PitchEvent[];
  onToggleAttend: (eventId: string) => void;
}

export const EventsView: React.FC<EventsViewProps> = ({ events, onToggleAttend }) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'attending' | 'virtual' | 'inperson'>('all');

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

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Upcoming Pitches & Masterclasses
          </h2>
          <p className="text-xs text-neutral-500">
            Live pitch nights, venture office hours, and curated creator roundtables.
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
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
              className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors flex flex-col justify-between space-y-4"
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

                <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-snug">
                  {evt.title}
                </h3>

                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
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
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                  <Users className="w-3.5 h-3.5" />
                  <span className="tabular-nums font-medium">{evt.attendeesCount} attending</span>
                </div>

                <button
                  onClick={() => onToggleAttend(evt.id)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 ${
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
          );
        })}
      </div>
    </div>
  );
};
