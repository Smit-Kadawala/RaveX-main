import { chatApi } from '$api/chat';
import { useSessionStore } from '$zustand/session';

/** A Reply or Mark as read button pressed on a chat notification. */
export type ChatAction = {
  action: 'reply' | 'mark_read';
  conversationId: string;
  /** The newest message the notification showed. */
  messageId?: string;
  /** What the user typed, for replies. */
  text?: string;
};

export const isChatActionId = (id: unknown): id is ChatAction['action'] =>
  id === 'reply' || id === 'mark_read';

const clientMessageId = () =>
  `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Runs the action against the API. It often runs while the app is in the
 * background, so it relies only on the stored session (the API client
 * refreshes an expired access token by itself). Throws when it fails.
 */
export const performChatAction = async ({
  action,
  conversationId,
  messageId,
  text,
}: ChatAction) => {
  if (!useSessionStore.getState().session) throw new Error('Signed out');

  if (action === 'reply') {
    const body = text?.trim();
    if (!body) return;
    await chatApi.sendMessage(conversationId, {
      body,
      client_message_id: clientMessageId(),
    });
    // Replying means the user has seen the message, as in WhatsApp.
    if (messageId)
      await chatApi.markRead(conversationId, messageId).catch(() => undefined);
    return;
  }

  if (messageId) await chatApi.markRead(conversationId, messageId);
};
