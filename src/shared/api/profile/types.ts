export type ImageRef = { url: string; thumbnail_url: string };

export type ProfileCounts = {
  posts: number;
  events: number;
  followers: number;
  following: number;
};

export type PassportSummary = {
  events: number;
  cities: number;
  countries: number;
};

export type ProfileHeader = {
  id: string;
  handle: string;
  display_name: string;
  bio: string;
  location: string;
  interests: string[];
  avatar: ImageRef;
  cover: ImageRef;
  verified: boolean;
  is_own_profile: boolean;
  is_following: boolean;
  counts: ProfileCounts;
  passport: PassportSummary;
  created_at: string;
  updated_at: string;
};

export type GridTab = 'posts' | 'events' | 'saved' | 'tagged';

export type GridItem = {
  id: string;
  kind: 'text' | 'image' | 'reel' | 'carousel';
  thumbnail_url: string;
  media_count: number;
  created_at: string;
};

export type UpdateProfilePayload = {
  display_name?: string;
  handle?: string;
  bio?: string;
  location?: string;
  interests?: string[];
  /** An upload's media_url, or '' to remove the photo. */
  avatar_url?: string;
  cover_url?: string;
};

/** PATCH returns the edited fields only, without counts or follow state. */
export type UpdatedProfile = Pick<
  ProfileHeader,
  | 'id'
  | 'handle'
  | 'display_name'
  | 'bio'
  | 'location'
  | 'interests'
  | 'avatar'
  | 'cover'
  | 'updated_at'
>;

export type FollowResult = {
  is_following: boolean;
  counts: { followers: number; following: number };
};
