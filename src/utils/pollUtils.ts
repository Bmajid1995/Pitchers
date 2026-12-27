export interface PollDurationPreset {
  id: string;
  label: string;
  hours: number;
}

export const POLL_DURATION_PRESETS: PollDurationPreset[] = [
  { id: '1d', label: '1 Day', hours: 24 },
  { id: '3d', label: '3 Days', hours: 72 },
  { id: '1w', label: '1 Week', hours: 168 },
  { id: '2w', label: '2 Weeks', hours: 336 },
];

export function formatPollEndDate(endsAt: string): string {
  const date = new Date(endsAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getPollTimeStatus(
  endsAt?: string,
  durationLabel?: string
): { label: string; isExpired: boolean } | null {
  if (!endsAt) {
    return durationLabel ? { label: durationLabel, isExpired: false } : null;
  }

  const endMs = new Date(endsAt).getTime();
  if (Number.isNaN(endMs)) {
    return durationLabel ? { label: durationLabel, isExpired: false } : null;
  }

  const diffMs = endMs - Date.now();
  if (diffMs <= 0) {
    return { label: 'Poll ended', isExpired: true };
  }

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const remainingHours = totalHours % 24;
  const remainingMinutes = totalMinutes % 60;

  if (days >= 1) {
    return {
      label: remainingHours > 0 ? `${days}d ${remainingHours}h left` : `${days}d left`,
      isExpired: false,
    };
  }
  if (totalHours >= 1) {
    return {
      label: remainingMinutes > 0 ? `${totalHours}h ${remainingMinutes}m left` : `${totalHours}h left`,
      isExpired: false,
    };
  }
  return {
    label: totalMinutes <= 1 ? 'Less than 1m left' : `${totalMinutes}m left`,
    isExpired: false,
  };
}

export function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}
