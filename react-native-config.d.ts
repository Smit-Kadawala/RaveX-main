declare module 'react-native-config' {
  export interface NativeConfig {
    APP_NAME?: string;
    API_URL?: string;
    ENV?: string;
    MIXPANEL_TOKEN?: string;
    GOOGLE_WEB_CLIENT_ID?: string;
    GOOGLE_IOS_CLIENT_ID?: string;
    SPOTIFY_CLIENT_ID?: string;
    SPOTIFY_REDIRECT_URI?: string;
  }

  export const Config: NativeConfig;
  export default Config;
}
