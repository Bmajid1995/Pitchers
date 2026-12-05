import React from 'react';
import { PitchEvent } from '../../types';

interface UpcomingEventsWidgetProps {
  events: PitchEvent[];
  onToggleAttend?: (eventId: string) => void;
  onSeeAllEvents: () => void;
  onSelectEvent?: (eventId: string) => void;
}

interface DisplayEvent {
  id: string;
  month: string;
  day: string;
  title: string;
  subtitle: string;
}

const DEFAULT_EVENTS: DisplayEvent[] = [
  {
    id: 'evt_1',
    month: 'OCT',
    day: '14',
    title: 'Design Systems Meetup',
    subtitle: 'Online · 128 going',
  },
  {
    id: 'evt_2',
    month: 'OCT',
    day: '22',
    title: 'Founders & Designers Coffee',
    subtitle: 'In person, London · 34 going',
  },
];

export const UpcomingEventsWidget: React.FC<UpcomingEventsWidgetProps> = ({
  events,
  onSeeAllEvents,
  onSelectEvent,
}) => {
  // Format events or use standard defaults
  const displayEvents: DisplayEvent[] = events && events.length > 0
    ? events.slice(0, 2).map((e) => {
        const cleaned = e.date.replace(/^[a-zA-Z]+,\s*/, '').trim();
        const parts = cleaned.split(' ');
        const month = (parts[0] || 'OCT').slice(0, 3).toUpperCase();
        const day = (parts[1] || '14').replace(/[^0-9]/g, '');
        const formatLocation = e.isVirtual ? 'Online' : (e.location ? e.location.split(',')[0] : 'In person');
        return {
          id: e.id,
          month: month || 'OCT',
          day: day || '15',
          title: e.title,
          subtitle: `${formatLocation} · ${e.attendeesCount} going`,
        };
      })
    : DEFAULT_EVENTS;

  return (
    <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-1">
        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
          Upcoming events
        </h3>
        <button
          type="button"
          onClick={onSeeAllEvents}
          className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          See all
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-3.5">
        {displayEvents.map((evt) => (
          <div
            key={evt.id}
            onClick={() => {
              if (onSelectEvent) onSelectEvent(evt.id);
              else onSeeAllEvents();
            }}
            className="flex items-center gap-3 group cursor-pointer"
          >
            {/* Date Block */}
            <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-neutral-800/90 flex flex-col items-center justify-center shrink-0 border border-gray-200/50 dark:border-neutral-700/50">
              <span className="text-[9px] font-bold uppercase text-neutral-500 dark:text-neutral-400 tracking-wider leading-none">
                {evt.month}
              </span>
              <span className="text-sm font-extrabold text-neutral-900 dark:text-white leading-none mt-0.5">
                {evt.day}
              </span>
            </div>

            {/* Title & Subtitle */}
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-neutral-900 dark:text-white group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors truncate leading-snug">
                {evt.title}
              </h4>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                {evt.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
