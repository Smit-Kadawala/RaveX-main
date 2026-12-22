import { Platform } from 'react-native';
import type { SettingsPage } from './settingsTypes';

/**
 * The store version of each platform. A test checks these against the native
 * projects, so raising a version there without changing it here fails.
 */
export const APP_VERSIONS = { ios: '1.0.6', android: '1.0' };
export const APP_VERSION =
  Platform.OS === 'ios' ? APP_VERSIONS.ios : APP_VERSIONS.android;

export const SETTINGS_COPY: Record<SettingsPage, string> = {
  main: 'Settings',
  notifications: 'Notifications',
  preferences: 'Music Preferences',
  genres: 'Music Genres',
  artists: 'Artists',
  privacy: 'Privacy & Visibility',
  blocked: 'Blocked Accounts',
  location: 'Location & Discovery',
  help: 'Help & Support',
  safety: 'Safety & Support',
  reportSafety: 'Report a Safety Concern',
  childSafety: 'Child Safety Standards',
  about: 'About',
  account: 'Account & Security',
  sessions: 'Login Sessions',
  logout: 'Log Out',
};
