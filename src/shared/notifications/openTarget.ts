import { create } from 'zustand';

/** Where a tapped notification should take the user. */
export type OpenTarget =
  | { kind: 'chat'; conversationId: string }
  | { kind: 'announcement'; announcementId?: string };

type OpenTargetStore = {
  target: OpenTarget | null;
  open: (target: OpenTarget) => void;
  clear: () => void;
};

/**
 * Taps can arrive before the user is signed in or navigation is mounted (cold
 * start, or a headless Android event), so they are parked here and
 * PushNotificationEffects navigates once the app is ready.
 */
export const useOpenTargetStore = create<OpenTargetStore>(set => ({
  target: null,
  open: target => set({ target }),
  clear: () => set({ target: null }),
}));

export const targetFromData = (
  data: Record<string, unknown> | undefined,
): OpenTarget | null => {
  if (data?.type === 'chat_message' && typeof data.conversation_id === 'string')
    return { kind: 'chat', conversationId: data.conversation_id };
  if (data?.type === 'announcement')
    return {
      kind: 'announcement',
      announcementId:
        typeof data.announcement_id === 'string'
          ? data.announcement_id
          : undefined,
    };
  return null;
};
