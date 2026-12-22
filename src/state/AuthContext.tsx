import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { identifyUser, resetAnalytics, track } from '$analytics';
import { authApi, type UserProfile } from '$api/auth';
import { ApiError } from '$api/client';
import { forgetQueries, queryClient } from '$api/query-client';
import { useSessionStore } from '$zustand/session';
import { detachPushDevice } from '../shared/notifications/push';

type AuthStatus = 'signedOut' | 'onboarding' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: UserProfile | null;
  signIn: (isNewUser?: boolean, authenticatedUser?: UserProfile) => void;
  completeOnboarding: () => void;
  signOut: () => Promise<void>;
};

const identify = (user: UserProfile) =>
  identifyUser(user.id, {
    name: user.display_name,
    email: user.email,
    handle: user.handle,
  });

/** Also read by the Settings pages. */
const ME_KEY = ['me'];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(() => {
    const saved = useSessionStore.getState().session;
    if (!saved) return 'signedOut';
    return saved.isOnboarded === false ? 'onboarding' : 'signedIn';
  });
  const [user, setUser] = useState<UserProfile | null>(
    () => queryClient.getQueryData<UserProfile>(ME_KEY) ?? null,
  );
  const session = useSessionStore(state => state.session);

  useEffect(() => {
    if (!session && status !== 'signedOut') {
      setUser(null);
      setStatus('signedOut');
    }
  }, [session, status]);

  // The next person to sign in on this phone must not see this account's data.
  useEffect(() => {
    if (status === 'signedOut') forgetQueries(queryClient);
  }, [status]);

  // Open with what is saved on the phone and check the account meanwhile. The
  // API client renews the session, and clears it when it is no longer valid.
  useEffect(() => {
    if (!useSessionStore.getState().session) return;
    let active = true;
    authApi.me().then(
      me => {
        if (!active || !useSessionStore.getState().session) return;
        identify(me);
        setUser(me);
        queryClient.setQueryData(ME_KEY, me);
      },
      error => {
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        )
          useSessionStore.getState().clearSession();
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      signIn: (isNewUser: boolean = false, authenticatedUser?: UserProfile) => {
        const store = useSessionStore.getState();
        if (store.session) {
          store.setSession({ ...store.session, isOnboarded: !isNewUser });
        }
        if (authenticatedUser) {
          identify(authenticatedUser);
          setUser(authenticatedUser);
        } else {
          void authApi
            .me()
            .then(me => {
              identify(me);
              setUser(me);
            })
            .catch(() => setUser(null));
        }
        track(isNewUser ? 'Sign Up Completed' : 'Logged In');
        setStatus(isNewUser ? 'onboarding' : 'signedIn');
      },
      completeOnboarding: () => {
        const store = useSessionStore.getState();
        if (store.session) {
          store.setSession({ ...store.session, isOnboarded: true });
        }
        void authApi
          .me()
          .then(setUser)
          .catch(() => setUser(null));
        track('Onboarding Completed');
        setStatus('signedIn');
      },
      signOut: async () => {
        const refreshToken = useSessionStore.getState().session?.refreshToken;

        track('Logged Out');
        resetAnalytics();
        detachPushDevice();

        // Local logout happens first so the app never keeps a user signed in
        // while a slow or unavailable network request is in flight.
        useSessionStore.getState().clearSession();
        setUser(null);
        setStatus('signedOut');

        if (refreshToken) {
          try {
            await authApi.logout({
              refresh_token: refreshToken,
              device_info: Platform.OS,
            });
          } catch {
            // The local session remains removed even if the server is offline.
          }
        }
      },
    }),
    [status, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
