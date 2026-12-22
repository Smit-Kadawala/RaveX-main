/**
 * iOS shows chat pushes itself; the "chat_message" category registered in
 * AppDelegate adds Reply and Mark as read. AppDelegate catches those button
 * presses and hands them to JavaScript through this native module, which may
 * happen while the app was launched in the background just for the action.
 */
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import { isChatActionId, performChatAction } from './chatActions';

type NativeAction = {
  id: string;
  action: string;
  conversationId: string;
  messageId?: string;
  text?: string;
};

type NativeActionsModule = {
  takePendingActions: () => Promise<NativeAction[]>;
  finishAction: (id: string, succeeded: boolean) => void;
  clearConversation: (conversationId: string) => void;
  addListener: (event: string) => void;
  removeListeners: (count: number) => void;
};

const native: NativeActionsModule | undefined =
  Platform.OS === 'ios' ? NativeModules.RaveXNotificationActions : undefined;

const handled = new Set<string>();

const run = async (item: NativeAction) => {
  if (handled.has(item.id)) return;
  handled.add(item.id);
  let succeeded = false;
  try {
    if (isChatActionId(item.action)) {
      await performChatAction({
        action: item.action,
        conversationId: item.conversationId,
        messageId: item.messageId,
        text: item.text,
      });
      succeeded = true;
    }
  } catch {
    succeeded = false;
  } finally {
    // Lets iOS suspend the app again (and report a failed reply).
    native?.finishAction(item.id, succeeded);
  }
};

/** Starts handling notification button presses. Call once at startup. */
export const startIOSNotificationActions = () => {
  if (!native) return;
  const emitter = new NativeEventEmitter(
    NativeModules.RaveXNotificationActions,
  );
  emitter.addListener('RaveXNotificationAction', item => {
    void run(item as NativeAction);
  });
  // Presses that arrived before JavaScript was listening.
  void native
    .takePendingActions()
    .then(items => items.forEach(item => void run(item)))
    .catch(() => undefined);
};

/** Removes a chat's delivered notifications, e.g. once the chat is opened. */
export const clearIOSChatNotifications = (conversationId: string) =>
  native?.clearConversation(conversationId);
