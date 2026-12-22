import Config from 'react-native-config';

export const env = {
  APP_NAME: Config.APP_NAME ?? 'RaveX',
  // The Go API is versioned under /api/v1 (see ravexbackend/docs/api.http).
  API_URL: Config.API_URL ?? 'https://ravex.onrender.com/api/v1',
  MIXPANEL_TOKEN: Config.MIXPANEL_TOKEN ?? '',
  GOOGLE_WEB_CLIENT_ID: Config.GOOGLE_WEB_CLIENT_ID ?? '',
  GOOGLE_IOS_CLIENT_ID: Config.GOOGLE_IOS_CLIENT_ID ?? '',
  SPOTIFY_CLIENT_ID: Config.SPOTIFY_CLIENT_ID ?? '',
  SPOTIFY_REDIRECT_URI:
    Config.SPOTIFY_REDIRECT_URI ?? 'com.ravex://oauth2redirect/spotify',
  ENV:
    (Config.ENV as 'development' | 'staging' | 'production') ?? 'development',
} as const;
