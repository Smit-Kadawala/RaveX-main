export type TokenPair = {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in?: number;
};

export type AuthResponse = {
  user: UserProfile;
  tokens: TokenPair;
  is_new_user?: boolean;
};

export type SocialAuthProvider = 'google' | 'apple' | 'spotify';

export type SocialAuthRequest =
  | { provider: 'google'; id_token: string; device_info?: string }
  | {
      provider: 'apple';
      identity_token: string;
      nonce: string;
      authorization_code?: string;
      device_info?: string;
    }
  | {
      provider: 'spotify';
      authorization_code: string;
      code_verifier: string;
      redirect_uri: string;
      device_info?: string;
    };

export type UserProfile = {
  id: string;
  email: string;
  handle: string;
  display_name: string;
  bio?: string | null;
  avatar?: string | null;
  is_public?: boolean;
  /** "Admin", "Moderator" or "User". */
  role?: UserRole;
};

export type UserRole = 'Admin' | 'Moderator' | 'User' | (string & {});

/** Only admins and moderators may post Explore announcements. */
export const canPostAnnouncements = (user?: UserProfile | null) => {
  const role = user?.role?.toLowerCase();
  return role === 'admin' || role === 'moderator';
};

export type LoginSession = {
  id: string;
  platform: 'ios' | 'android' | '';
  last_active: string;
  current: boolean;
};

export type RefreshRequest = {
  refresh_token: string;
  device_info?: string;
};

export type PreferencesPayload = {
  experience_modes: string[];
  genres: string[];
  artists: string[];
  festivals: string[];
  things_you_need: string[];
  post_event_ritual: string[];
  crew_roles: string[];
};

export type PreferencesResponse = {
  success: boolean;
  message: string;
  data?: {
    experience_modes: PreferenceOption[];
    taste: {
      genres: PreferenceOption[];
      artists: PreferenceOption[];
      festivals: PreferenceOption[];
    };
    festival_preferences: {
      things_you_need: PreferenceOption[];
      post_event_ritual: PreferenceOption[];
    };
    crew_roles: PreferenceOption[];
  };
};

export type PreferenceOption = {
  id: string;
  name: string;
  selected: boolean;
  description?: string;
  location?: string;
  genre?: string;
  period?: string;
  genres?: string[];
  followers?: number;
  image?: string;
};

export type UsernameAvailabilityResponse = {
  username: string;
  available: boolean;
  reason?: string;
};
