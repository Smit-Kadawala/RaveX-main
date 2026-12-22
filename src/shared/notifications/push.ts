import { getApps } from '@react-native-firebase/app';
import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  hasPermission,
  requestPermission,
  subscribeToTopic,
  unsubscribeFromTopic,
} from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';
import { authApi } from '$api/auth';
import { devicesApi, type DevicePlatform } from '$api/devices';
import { getItem, setItem, storage } from '$storage';

const PUSH_ENABLED_KEY = 'notifications.push.enabled';
const PUSH_TOKEN_KEY = 'notifications.push.token';
/** Every device with push enabled joins this topic to get announcements. */
const ANNOUNCEMENTS_TOPIC = 'announcements';

const joinAnnouncements = () =>
  subscribeToTopic(getMessaging(), ANNOUNCEMENTS_TOPIC).catch(() => undefined);
const leaveAnnouncements = () =>
  unsubscribeFromTopic(getMessaging(), ANNOUNCEMENTS_TOPIC).catch(
    () => undefined,
  );

// The last known "Events & App Updates" choice, for when the phone is offline.
const ANNOUNCEMENTS_KEY = 'notifications.announcements.enabled';

/**
 * Whether this account wants announcement pushes ("Events & App Updates" in
 * Settings). The server copy wins, so a new phone follows the account's
 * choice; the switch saved on this phone is the fallback when offline.
 */
const wantsAnnouncements = async () => {
  try {
    const wanted =
      (await authApi.notificationPreferences()).appUpdates !== false;
    setItem(ANNOUNCEMENTS_KEY, wanted);
    return wanted;
  } catch {
    return getItem<boolean>(ANNOUNCEMENTS_KEY) ?? true;
  }
};

const syncAnnouncements = async () =>
  (await wantsAnnouncements()) ? joinAnnouncements() : leaveAnnouncements();

/** Joins or leaves the announcements topic when its switch changes. */
export const setAnnouncementsEnabled = (enabled: boolean) => {
  setItem(ANNOUNCEMENTS_KEY, enabled);
  if (!supportsPushNotifications) return;
  if (enabled && isPushEnabled()) void joinAnnouncements();
  else void leaveAnnouncements();
};

const platform: DevicePlatform = Platform.OS === 'ios' ? 'ios' : 'android';

/**
 * Push works wherever the native Firebase app is configured: Android builds
 * with a google-services.json for their applicationId, and iOS builds that
 * ship GoogleService-Info.plist.
 */
export const supportsPushNotifications = (() => {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  try {
    return getApps().length > 0;
  } catch {
    return false;
  }
})();

// getToken waits for the APNs token on iOS. If Apple never delivers one (no
// network, or an Apple Silicon simulator, where React Native Firebase skips
// APNs registration), fail instead of leaving the caller waiting forever.
const TOKEN_TIMEOUT_MS = 20000;
const fetchToken = () =>
  new Promise<string>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Timed out waiting for a push token')),
      TOKEN_TIMEOUT_MS,
    );
    getToken(getMessaging()).then(
      token => {
        clearTimeout(timer);
        resolve(token);
      },
      error => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

const isAuthorized = (status: number) =>
  status === AuthorizationStatus.AUTHORIZED ||
  status === AuthorizationStatus.PROVISIONAL;

const hasNotificationPermission = async () => {
  if (!supportsPushNotifications) return false;
  if (Platform.OS === 'ios')
    return isAuthorized(await hasPermission(getMessaging()));
  if (Number(Platform.Version) < 33) return true;
  return PermissionsAndroid.check(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
  );
};

const askNotificationPermission = async () => {
  if (Platform.OS === 'ios') {
    return isAuthorized(await requestPermission(getMessaging()));
  }
  if (Number(Platform.Version) < 33) return true;
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
};

export const requestPushNotifications = async () => {
  if (!supportsPushNotifications) return false;
  if (!(await askNotificationPermission())) return false;

  const token = await fetchToken();
  await registerPushToken(token);
  storage.set(PUSH_ENABLED_KEY, 'true');
  await syncAnnouncements();
  return true;
};

export const registerPushToken = async (token: string) => {
  const previous = storage.getString(PUSH_TOKEN_KEY);
  await devicesApi.register({ token, platform });
  storage.set(PUSH_TOKEN_KEY, token);
  if (previous && previous !== token) {
    void devicesApi
      .remove({ token: previous, platform })
      .catch(() => undefined);
  }
};

export const syncPushRegistration = async () => {
  if (
    !supportsPushNotifications ||
    storage.getString(PUSH_ENABLED_KEY) !== 'true' ||
    !(await hasNotificationPermission())
  ) {
    return;
  }

  const token = await fetchToken();
  await registerPushToken(token);
  await syncAnnouncements();
};

/**
 * Asks for notification permission right after sign-in, unless the user has
 * already decided: push already on, or turned off in Settings. When the OS
 * permission was denied before, the OS shows nothing and this does nothing.
 */
export const promptForPushAfterLogin = async () => {
  if (!supportsPushNotifications) return;
  if (storage.getString(PUSH_ENABLED_KEY) !== undefined) return;
  try {
    // "Don't allow" is a decision too: remember it so the next app start
    // does not ask again. Settings can still turn push on later.
    if (!(await requestPushNotifications()))
      storage.set(PUSH_ENABLED_KEY, 'false');
  } catch {
    // No token yet (offline); Settings can enable it later.
  }
};

export const isPushEnabled = () =>
  storage.getString(PUSH_ENABLED_KEY) === 'true';

/** Push is on here and the phone still allows it. */
export const isPushActive = async () =>
  isPushEnabled() && (await hasNotificationPermission().catch(() => false));

export const disablePushNotifications = async () => {
  storage.set(PUSH_ENABLED_KEY, 'false');
  if (!supportsPushNotifications) return;
  void leaveAnnouncements();

  const token = storage.getString(PUSH_TOKEN_KEY);
  storage.remove(PUSH_TOKEN_KEY);
  if (token)
    await devicesApi.remove({ token, platform }).catch(() => undefined);
};

export const detachPushDevice = () => {
  const token = storage.getString(PUSH_TOKEN_KEY);
  storage.remove(PUSH_TOKEN_KEY);
  if (!supportsPushNotifications) return;
  // Signed-out devices get no announcements either.
  void leaveAnnouncements();
  if (token) {
    void devicesApi.remove({ token, platform }).catch(() => undefined);
  }
};

/** Data the API attaches to chat message pushes. */
export type ChatPushData = {
  type: 'chat_message';
  conversation_id: string;
  message_id?: string;
  sender_id?: string;
};

export const chatPushData = (
  data: Record<string, unknown> | undefined,
): ChatPushData | null =>
  data?.type === 'chat_message' && typeof data.conversation_id === 'string'
    ? (data as ChatPushData)
    : null;
