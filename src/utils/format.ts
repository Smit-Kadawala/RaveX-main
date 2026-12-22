export function compactNumber(value: number) {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function rupees(value: number) {
  return new Intl.NumberFormat('en-IN', {
    currency: 'INR',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(value);
}

const clockFormat = new Intl.DateTimeFormat('en', {
  hour: 'numeric',
  minute: '2-digit',
});
const weekdayFormat = new Intl.DateTimeFormat('en', { weekday: 'short' });
const dayFormat = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'short',
});
const fullDayFormat = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Clock time for a chat message, e.g. "4:58 PM". */
export function messageTime(iso: string) {
  return clockFormat.format(new Date(iso));
}

/** Inbox timestamp: a clock time today, then "Yesterday", weekday or date. */
export function chatTimestamp(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days <= 0) return clockFormat.format(date);
  if (days === 1) return 'Yesterday';
  if (days < 7) return weekdayFormat.format(date);
  return date.getFullYear() === now.getFullYear()
    ? dayFormat.format(date)
    : fullDayFormat.format(date);
}
