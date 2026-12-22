/**
 * Android draws every push itself (the server sends data-only messages) so
 * notifications carry the RaveX icon and, for chats, Reply and Mark as read
 * buttons like WhatsApp. iOS does not use this file.
 */
import { Platform } from 'react-native';
import type {
  AndroidAction,
  AndroidMessagingStyleMessage,
  Event,
  Notification,
} from '@notifee/react-native';
import { useSessionStore } from '$zustand/session';
import { isChatActionId, performChatAction } from './chatActions';
import { targetFromData, useOpenTargetStore } from './openTarget';

// Loaded lazily: the native module is only linked on Android.
type NotifeeModule = typeof import('@notifee/react-native');
const lib: NotifeeModule | null =
  Platform.OS === 'android' ? require('@notifee/react-native') : null;

const CHAT_CHANNEL = 'chat';
const ANNOUNCEMENT_CHANNEL = 'announcements';
const BRAND_COLOR = '#7B4DFF';
const MAX_STACKED_MESSAGES = 8;

const APP_ICON = require('../../assets/notifications/app-icon.png');

type PushData = Record<string, string>;

const chatActions: AndroidAction[] = [
  {
    title: 'Reply',
    pressAction: { id: 'reply' },
    input: { allowFreeFormInput: true, placeholder: 'Message' },
  },
  { title: 'Mark as read', pressAction: { id: 'mark_read' } },
];

let channelsReady: Promise<unknown> | null = null;
const ensureChannels = () => {
  if (!lib) return Promise.resolve();
  const notifee = lib.default;
  channelsReady ??= notifee.createChannels([
    {
      id: CHAT_CHANNEL,
      name: 'Messages',
      importance: lib.AndroidImportance.HIGH,
      sound: 'default',
    },
    {
      id: ANNOUNCEMENT_CHANNEL,
      name: 'Announcements',
      importance: lib.AndroidImportance.HIGH,
      sound: 'default',
    },
  ]);
  return channelsReady;
};

const baseAndroid = (channelId: string) => ({
  channelId,
  smallIcon: 'ic_notification',
  color: BRAND_COLOR,
  largeIcon: APP_ICON,
  timestamp: Date.now(),
  showTimestamp: true,
  pressAction: { id: 'default', launchActivity: 'default' },
});

/** Messages already shown for this chat, so new ones stack like WhatsApp. */
const shownMessages = async (
  id: string,
): Promise<AndroidMessagingStyleMessage[]> => {
  if (!lib) return [];
  const shown = await lib.default.getDisplayedNotifications().catch(() => []);
  const style = shown.find(item => item.id === id)?.notification.android?.style;
  return style && style.type === lib.AndroidStyle.MESSAGING
    ? style.messages
    : [];
};

const displayChat = async (data: PushData) => {
  if (!lib) return;
  const id = data.conversation_id;
  const isGroup = data.conversation_kind === 'group';
  const messages = [
    ...(await shownMessages(id)),
    {
      text: data.preview || data.body,
      timestamp: Date.now(),
      person: { name: data.sender_name || data.title },
    },
  ].slice(-MAX_STACKED_MESSAGES);

  await lib.default.displayNotification({
    id,
    title: data.title,
    body: data.body,
    data,
    android: {
      ...baseAndroid(CHAT_CHANNEL),
      category: lib.AndroidCategory.MESSAGE,
      style: {
        type: lib.AndroidStyle.MESSAGING,
        person: { name: 'You' },
        messages,
        group: isGroup,
        // Notifee rejects an undefined title, so only groups pass one.
        ...(isGroup ? { title: data.title } : {}),
      },
      // Message requests have no actions: replying would answer a request
      // the user has not accepted yet.
      actions: data.actions === 'none' ? undefined : chatActions,
    },
  });
};

const displayAnnouncement = async (data: PushData) => {
  if (!lib) return;
  await lib.default.displayNotification({
    id: data.thread_id || `announcement-${data.announcement_id}`,
    title: data.title,
    body: data.body,
    data,
    android: {
      ...baseAndroid(ANNOUNCEMENT_CHANNEL),
      style: { type: lib.AndroidStyle.BIGTEXT, text: data.body },
    },
  });
};

/** Shows a data-only push from the RaveX API. */
export const displayAndroidPush = async (
  data: Record<string, unknown> | undefined,
) => {
  if (!lib || !data || !useSessionStore.getState().session) return;
  await ensureChannels();
  const pushData = data as PushData;
  if (pushData.type === 'chat_message' && pushData.conversation_id)
    await displayChat(pushData);
  else if (pushData.type === 'announcement')
    await displayAnnouncement(pushData);
};

/** Removes a chat's notification, e.g. once the user opens that chat. */
export const cancelAndroidChatNotification = (conversationId: string) =>
  lib?.default.cancelNotification(conversationId).catch(() => undefined);

const showActionFailed = async (notification: Notification, action: string) => {
  if (!lib || !notification.id) return;
  await lib.default.displayNotification({
    id: notification.id,
    title: notification.title,
    body:
      action === 'reply'
        ? "Couldn't send your reply. Tap to open the chat."
        : "Couldn't mark the chat as read. Tap to open it.",
    data: notification.data,
    android: baseAndroid(CHAT_CHANNEL),
  });
};

/**
 * After an inline reply Android keeps the notification alive and ignores a
 * cancel until the app posts an update. So post one that shows the reply,
 * without buttons, and let Android remove it shortly after, like WhatsApp.
 */
const showReplySent = async (notification: Notification, reply?: string) => {
  if (!lib || !notification.id) return;
  const style = notification.android?.style;
  const messages =
    style?.type === lib.AndroidStyle.MESSAGING ? style.messages : [];
  await lib.default.displayNotification({
    ...notification,
    android: {
      ...notification.android,
      channelId: notification.android?.channelId ?? CHAT_CHANNEL,
      onlyAlertOnce: true,
      actions: undefined,
      timeoutAfter: 2000,
      ...(style?.type === lib.AndroidStyle.MESSAGING && reply
        ? {
            style: {
              ...style,
              messages: [
                ...messages,
                { text: reply, timestamp: Date.now() },
              ].slice(-MAX_STACKED_MESSAGES),
            },
          }
        : {}),
    },
  });
};

/**
 * Handles taps and button presses. Registered for both foreground events (in
 * the app) and background events (index.js), so it must not depend on React.
 */
export const handleAndroidNotificationEvent = async ({
  type,
  detail,
}: Event) => {
  if (!lib) return;
  const { notification, pressAction, input } = detail;
  const data = notification?.data as PushData | undefined;

  if (type === lib.EventType.PRESS) {
    const target = targetFromData(data);
    if (target) useOpenTargetStore.getState().open(target);
    return;
  }

  if (
    type !== lib.EventType.ACTION_PRESS ||
    !notification ||
    !data?.conversation_id ||
    !isChatActionId(pressAction?.id)
  )
    return;

  try {
    await performChatAction({
      action: pressAction.id,
      conversationId: data.conversation_id,
      messageId: data.message_id,
      text: input,
    });
    if (pressAction.id === 'reply') await showReplySent(notification, input);
    else if (notification.id)
      await lib.default.cancelNotification(notification.id);
  } catch {
    await showActionFailed(notification, pressAction.id);
  }
};

/** The notification that launched the app from a killed state, if any. */
export const consumeAndroidInitialNotification = async () => {
  if (!lib) return;
  const initial = await lib.default.getInitialNotification();
  const target = targetFromData(
    initial?.notification.data as PushData | undefined,
  );
  if (target) useOpenTargetStore.getState().open(target);
};

export const onAndroidForegroundEvent = () =>
  lib?.default.onForegroundEvent(event => {
    void handleAndroidNotificationEvent(event);
  });

/** Handles taps and button presses while the app is in the background. */
export const registerAndroidBackgroundEvents = () =>
  lib?.default.onBackgroundEvent(handleAndroidNotificationEvent);
