import { create } from 'zustand';
import { storageKey } from '$constants';
import { getItem, removeItem, setItem } from '$storage';

export type Session = {
  userId: string;
  accessToken: string;
  refreshToken: string;
  /** When the access token ends, by this phone's clock. */
  accessExpiresAt?: number;
  isOnboarded?: boolean;
};

/** The phone's own time for a token that lives `expires_in` seconds. */
export const expiresAt = (seconds?: number) =>
  seconds ? Date.now() + seconds * 1000 : undefined;

type SessionStore = {
  session: Session | null;
  setSession: (session: Session) => void;
  clearSession: () => void;
};

const isSession = (value: unknown): value is Session => {
  if (!value || typeof value !== 'object') return false;

  const session = value as Session;
  return Boolean(session.userId && session.accessToken && session.refreshToken);
};

const storedSession = getItem<Session>(storageKey.authSession);

/** Server-authenticated state only. Keep screen-local UI state out of this store. */
export const useSessionStore = create<SessionStore>(set => ({
  session: isSession(storedSession) ? storedSession : null,
  setSession: session => {
    setItem(storageKey.authSession, session);
    set({ session });
  },
  clearSession: () => {
    removeItem(storageKey.authSession);
    set({ session: null });
  },
}));
