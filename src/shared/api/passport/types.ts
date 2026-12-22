/** One event in the user's passport, earned by checking in there. */
export type PassportStamp = {
  event_id: string;
  title: string;
  subtitle: string;
  city: string;
  /** ISO 3166-1 alpha-2, e.g. "IN"; '' when unknown. */
  country: string;
  venue: string;
  image_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  timezone: string;
  checked_in_at: string;
};

export type PassportStats = {
  events: number;
  cities: number;
  countries: number;
};

export type PassportData = {
  stats: PassportStats;
  stamps: PassportStamp[];
};

export type CheckInPayload = {
  latitude: number;
  longitude: number;
  /** Radius in metres the phone gives for its position. */
  accuracy: number;
  /** Android: the position came from a fake-GPS app. */
  mocked?: boolean;
};

export type CheckInResult = {
  stamp: PassportStamp;
  /** false when the user already had this stamp. */
  new: boolean;
};

/** Why the server refused a check-in; see passportError in the backend. */
export type CheckInErrorCode =
  | 'too_far'
  | 'not_started'
  | 'ended'
  | 'no_location'
  | 'inaccurate'
  | 'mocked'
  | 'invalid'
  | 'not_found';
