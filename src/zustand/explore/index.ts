import { create } from 'zustand';
import type { ExploreEventParams } from '$api';
import { getItem, setItem } from '$storage';

export type ExploreLocation =
  | { kind: 'worldwide' }
  | { kind: 'near'; lat: number; lng: number }
  | { kind: 'place'; country: string; city?: string };

export type DatePreset =
  'any' | 'today' | 'weekend' | 'week' | 'month' | 'custom';

export type PriceFilter =
  | { kind: 'all' | 'free' | 'paid' }
  | { kind: 'range'; min?: number; max?: number; currency: string };

export type ExploreFilters = {
  location: ExploreLocation;
  /** Custom dates are the first and last day, both included. */
  date: { preset: DatePreset; first?: number; last?: number };
  type: string;
  genres: string[];
  price: PriceFilter;
};

/** How far "Near me" looks, in km. Chosen in Settings and kept on the phone. */
export const NEAR_RADIUS_MIN = 10;
export const NEAR_RADIUS_MAX = 200;
const NEAR_RADIUS_DEFAULT = 100;
const NEAR_RADIUS_KEY = 'explore.near-radius-km';

const savedNearRadius = () => {
  const km = getItem<number>(NEAR_RADIUS_KEY) ?? NEAR_RADIUS_DEFAULT;
  return km >= NEAR_RADIUS_MIN && km <= NEAR_RADIUS_MAX
    ? km
    : NEAR_RADIUS_DEFAULT;
};

export const NO_FILTERS: ExploreFilters = {
  location: { kind: 'worldwide' },
  date: { preset: 'any' },
  type: '',
  genres: [],
  price: { kind: 'all' },
};

const startOfDay = (value: Date | number, addDays = 0) => {
  const date = new Date(value);
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + addDays,
  );
};

/** First moment and end (not included) of a date filter, in phone time. */
export const dateRange = (
  { preset, first, last }: ExploreFilters['date'],
  now = new Date(),
): { from?: Date; to?: Date } => {
  const today = startOfDay(now);
  switch (preset) {
    case 'today':
      return { from: today, to: startOfDay(now, 1) };
    case 'weekend': {
      const day = now.getDay();
      // On Sunday only today is left of the weekend.
      const from = day === 0 ? today : startOfDay(now, 6 - day);
      return { from, to: startOfDay(now, day === 0 ? 1 : 8 - day) };
    }
    case 'week':
      return { from: today, to: startOfDay(now, 7) };
    case 'month':
      return {
        from: today,
        to: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      };
    case 'custom':
      return {
        from: first === undefined ? undefined : startOfDay(first),
        to: last === undefined ? undefined : startOfDay(last, 1),
      };
    default:
      return {};
  }
};

export const toEventParams = (
  filters: ExploreFilters,
  nearRadius?: number,
  now = new Date(),
): ExploreEventParams => {
  const { location, price } = filters;
  const { from, to } = dateRange(filters.date, now);
  const params: ExploreEventParams = {};
  if (location.kind === 'place') {
    params.country = location.country;
    if (location.city) params.city = location.city;
  } else if (location.kind === 'near') {
    params.lat = location.lat;
    params.lng = location.lng;
    params.radius_km = nearRadius;
  }
  if (filters.type) params.type = filters.type;
  if (filters.genres.length) params.genre = filters.genres.join(',');
  if (from) params.from = from.toISOString();
  if (to) params.to = to.toISOString();
  if (price.kind === 'free' || price.kind === 'paid') params.price = price.kind;
  if (
    price.kind === 'range' &&
    (price.min !== undefined || price.max !== undefined)
  ) {
    params.price_min = price.min;
    params.price_max = price.max;
    params.currency = price.currency;
  }
  return params;
};

/** How many filters are on besides the location and type shown on Explore. */
export const hiddenFilterCount = ({ date, genres, price }: ExploreFilters) =>
  Number(date.preset !== 'any') +
  Number(genres.length > 0) +
  Number(price.kind !== 'all');

type ExploreStore = {
  /** What Explore shows now. */
  applied: ExploreFilters;
  /** What the Filters screen is editing. */
  draft: ExploreFilters;
  nearRadius: number;
  setNearRadius: (km: number) => void;
  setApplied: (patch: Partial<ExploreFilters>) => void;
  setDraft: (patch: Partial<ExploreFilters>) => void;
  startDraft: () => void;
  applyDraft: () => void;
  reset: () => void;
};

export const useExploreStore = create<ExploreStore>(set => ({
  applied: NO_FILTERS,
  draft: NO_FILTERS,
  nearRadius: savedNearRadius(),
  setNearRadius: km => {
    setItem(NEAR_RADIUS_KEY, km);
    set({ nearRadius: km });
  },
  setApplied: patch =>
    set(state => ({ applied: { ...state.applied, ...patch } })),
  setDraft: patch => set(state => ({ draft: { ...state.draft, ...patch } })),
  startDraft: () => set(state => ({ draft: state.applied })),
  applyDraft: () => set(state => ({ applied: state.draft })),
  reset: () => set({ applied: NO_FILTERS, draft: NO_FILTERS }),
}));
