import { countryName } from '$constants';
import type { EventType } from '$api';
import type { ExploreLocation } from '$zustand/explore';

const TYPE_LABELS: Record<EventType, string> = {
  concert: 'Concert',
  festival: 'Festival',
  clubbing: 'Clubbing',
  comedy: 'Comedy',
  cultural: 'Cultural',
  sports: 'Sports',
  workshop: 'Workshop',
};

export const eventTypeLabel = (type?: string | null) =>
  type && type in TYPE_LABELS ? TYPE_LABELS[type as EventType] : '';

/**
 * The calendar day at the event. The API sends times with the event's own
 * offset ("2026-12-26T19:00:00+05:30"), so the day is read from the text
 * instead of being converted to the phone's timezone.
 */
export const eventDay = (value?: string | null): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T/.exec(value ?? '');
  return match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : null;
};

const dayText = (date: Date, now: Date) =>
  date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });

export const eventDateLabel = (
  startsAt?: string | null,
  endsAt?: string | null,
  now = new Date(),
) => {
  const start = eventDay(startsAt);
  if (!start) return 'Date TBA';
  const end = eventDay(endsAt);
  // A night that ends the next morning is still one date.
  const nights = end ? (end.getTime() - start.getTime()) / 86_400_000 : 0;
  return end && nights > 1.5
    ? `${dayText(start, now)} – ${dayText(end, now)}`
    : dayText(start, now);
};

/** "₹1,750", "Free", or '' when the price is not known. */
export const priceLabel = (amount?: number | null, currency?: string) => {
  if (amount === null || amount === undefined) return '';
  if (amount === 0) return 'Free';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

/**
 * Events whose closing time is not announced are posted as ending at 23:59.
 * Showing that as a real end time, or a length, would mislead people.
 */
export const endKnown = (endsAt?: string | null) =>
  Boolean(endsAt) && !/T23:59/.test(endsAt ?? '');

/** "6 hours", or '' for unknown and multi-day lengths. */
export const durationLabel = (
  startsAt?: string | null,
  endsAt?: string | null,
) => {
  if (!startsAt || !endsAt || !endKnown(endsAt)) return '';
  const hours =
    (new Date(endsAt).getTime() - new Date(startsAt).getTime()) / 3_600_000;
  if (!(hours > 0) || hours > 24) return '';
  const rounded = Math.round(hours * 2) / 2;
  return rounded === 1 ? '1 hour' : `${Math.max(rounded, 0.5)} hours`;
};

export const eventCount = (count: number) =>
  `${count.toLocaleString()} ${count === 1 ? 'event' : 'events'}`;

export const locationLabel = (location: ExploreLocation) => {
  if (location.kind === 'worldwide') return 'Worldwide';
  if (location.kind === 'near') return 'Near me';
  return location.city || countryName(location.country);
};
