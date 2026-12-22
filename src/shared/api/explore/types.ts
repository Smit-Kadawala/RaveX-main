import type { CursorPage, PostAuthor } from '../social/types';

export type AnnouncementMedia = {
  kind: 'image';
  url: string;
  width?: number;
  height?: number;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  media: AnnouncementMedia[];
  created_at: string;
  author: PostAuthor;
};

/** Card payload returned by GET /explore/announcements. */
export type ExploreAnnouncement = {
  id: string;
  title: string;
  subtitle?: string | null;
  city: string;
  /** ISO 3166-1 alpha-2 code such as "IN"; empty when unknown. */
  country?: string | null;
  starts_at: string;
  ends_at?: string | null;
  image_url?: string | null;
  card_label?: string | null;
  posted_at: string;
};

/** Full announcement returned by GET /explore/announcements/:id. */
export type AnnouncementDetail = {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  city: string;
  country?: string | null;
  venue: string;
  venue_address?: string | null;
  starts_at: string;
  ends_at?: string | null;
  timezone?: string | null;
  image_url?: string | null;
  genres: string[] | null;
  lineup: Array<{
    name: string;
    role?: string | null;
    image_url?: string | null;
  }> | null;
  status?: string | null;
  ticket_url?: string | null;
  event_type?: EventType | '';
  /** Cheapest ticket: 0 is free, null is unknown. */
  price_from?: number | null;
  price_currency?: string;
  min_age?: number | null;
  language?: string;
  /** When the signed-in user checked in here; null if they have not. */
  checked_in_at?: string | null;
};

export type CreateAnnouncementPayload = {
  title: string;
  subtitle?: string;
  description?: string;
  city: string;
  /** ISO 3166-1 alpha-2 code such as "IN". */
  country?: string;
  venue: string;
  venue_address?: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  image_url?: string;
  genres: string[];
  lineup: Array<{
    name: string;
    role?: string;
    image_url?: string;
  }>;
  ticket_url?: string;
  card_label: string;
  event_type?: EventType;
  price_from?: number;
  price_currency?: string;
  min_age?: number;
  language?: string;
};

export type EventType =
  | 'concert'
  | 'festival'
  | 'clubbing'
  | 'comedy'
  | 'cultural'
  | 'sports'
  | 'workshop';

/** One event from GET /explore/events. Unknown details are empty or null. */
export type ExploreEvent = ExploreAnnouncement & {
  venue: string;
  genres: string[];
  event_type: EventType | '';
  status: 'upcoming' | 'live';
  /** Cheapest ticket: 0 is free, null is unknown. */
  price_from: number | null;
  price_currency: string;
  /** Set when the request had lat and lng. */
  distance_km: number | null;
};

export type ExploreEventParams = {
  q?: string;
  country?: string;
  city?: string;
  type?: string;
  /** Comma-separated genre keys. */
  genre?: string;
  artist?: string;
  venue?: string;
  from?: string;
  to?: string;
  price?: 'free' | 'paid';
  price_min?: number;
  price_max?: number;
  currency?: string;
  lat?: number;
  lng?: number;
  radius_km?: number;
  sort?: 'soonest' | 'nearby' | 'for_you';
};

export type ExploreEventPage = CursorPage<ExploreEvent> & {
  total: number;
  /** False when a for_you list matched nothing the user likes. */
  personalized: boolean;
};

export type FilterOption = { key: string; name: string; count: number };

/** GET /explore/filters: only choices that have events. */
export type ExploreFilterOptions = {
  types: FilterOption[];
  genres: FilterOption[];
  priced: number;
  currencies: string[];
};

export type ArtistResult = {
  name: string;
  image_url: string | null;
  event_count: number;
};

export type PlaceResult = {
  kind: 'city' | 'venue';
  name: string;
  city: string;
  country: string;
  event_count: number;
};

/** GET /explore/locations: countries and cities that have events. */
export type ExploreLocationCountry = {
  code: string;
  count: number;
  cities: Array<{ name: string; count: number }>;
};
