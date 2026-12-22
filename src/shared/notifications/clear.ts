import { cancelAndroidChatNotification } from './android';
import { clearIOSChatNotifications } from './ios';

/** Removes a chat's notifications from the tray, e.g. once it is opened. */
export const clearChatNotifications = (conversationId: string) => {
  void cancelAndroidChatNotification(conversationId);
  clearIOSChatNotifications(conversationId);
};
