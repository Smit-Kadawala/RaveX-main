import React, { useEffect, useRef, useState } from 'react';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { initAnalytics, trackScreen } from '$analytics';
import type { RootStackParamList } from './src/navigation/types';
import { NavigationTheme } from './src/theme/theme';
import { RootNavigator } from './src/navigation/RootNavigator';
import { GrowlManager } from './src/components/GrowlManager';
import { RaveXAlertHost } from './src/components/RaveXAlert';
import { AppProviders } from './src/shared/provider';
import { useSessionStore } from './src/zustand/session';
import { useAppStore } from './src/store/useAppStore';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import {
  chatPushData,
  isPushEnabled,
  promptForPushAfterLogin,
  registerPushToken,
  supportsPushNotifications,
  syncPushRegistration,
} from './src/shared/notifications/push';
import {
  targetFromData,
  useOpenTargetStore,
} from './src/shared/notifications/openTarget';
import {
  consumeAndroidInitialNotification,
  onAndroidForegroundEvent,
} from './src/shared/notifications/android';
import { useAuth } from './src/state/AuthContext';

type NavigationRef = ReturnType<
  typeof useNavigationContainerRef<RootStackParamList>
>;

function PushNotificationEffects({
  navigationRef,
  navigationReady,
}: {
  navigationRef: NavigationRef;
  navigationReady: boolean;
}) {
  const accessToken = useSessionStore(state => state.session?.accessToken);
  const { status } = useAuth();
  // Where a tapped notification leads. Taps can arrive before the user is
  // signed in or navigation is mounted (cold start), so they wait here.
  const target = useOpenTargetStore(state => state.target);

  useEffect(() => {
    if (!supportsPushNotifications) return;
    // iOS shows pushes itself, so taps come through Firebase. Android draws
    // them with Notifee, which reports its own taps.
    const open = (message: RemoteMessage | null) => {
      const next = targetFromData(message?.data);
      if (next) useOpenTargetStore.getState().open(next);
    };
    void getInitialNotification(getMessaging()).then(open);
    void consumeAndroidInitialNotification();
    const unsubscribeAndroid = onAndroidForegroundEvent();
    const unsubscribeOpened = onNotificationOpenedApp(getMessaging(), open);
    return () => {
      unsubscribeOpened();
      unsubscribeAndroid?.();
    };
  }, []);

  // Ask for notification permission once the user is signed in and looking
  // at the app (after login, sign-up and onboarding).
  useEffect(() => {
    if (status !== 'signedIn' || !navigationReady) return;
    const timer = setTimeout(() => void promptForPushAfterLogin(), 1200);
    return () => clearTimeout(timer);
  }, [status, navigationReady]);

  useEffect(() => {
    if (!target || !navigationReady || status !== 'signedIn') return;
    if (target.kind === 'chat') {
      navigationRef.navigate('Main', {
        screen: 'Chat',
        initial: false,
        params: { conversationId: target.conversationId },
      });
    } else if (target.announcementId) {
      navigationRef.navigate('Main', {
        screen: 'AnnouncementDetails',
        initial: false,
        params: { announcementId: target.announcementId },
      });
    } else {
      navigationRef.navigate('Main', {
        screen: 'Tabs',
        params: { screen: 'DiscoverTab' },
        // Return to the open tabs instead of stacking a second copy.
        pop: true,
      });
    }
    useOpenTargetStore.getState().clear();
  }, [navigationRef, navigationReady, target, status]);

  useEffect(() => {
    if (!supportsPushNotifications) return;

    return onMessage(getMessaging(), async message => {
      if (!isPushEnabled()) return;
      const chat = chatPushData(message.data);
      if (chat) {
        // Already looking at this conversation: the message shows up live.
        const route = navigationRef.getCurrentRoute();
        const params = route?.params as { conversationId?: string } | undefined;
        if (
          route?.name === 'Chat' &&
          params?.conversationId === chat.conversation_id
        )
          return;
      }
      // Android pushes are data-only, so the copy is in data there.
      const title = message.notification?.title ?? message.data?.title;
      const body = message.notification?.body ?? message.data?.body;
      const copy = [title, body].filter(Boolean).join(': ');
      if (copy) useAppStore.getState().showGrowl(copy, 'info');
    });
  }, [navigationRef]);

  useEffect(() => {
    if (!supportsPushNotifications || !accessToken || !isPushEnabled()) return;

    void syncPushRegistration().catch(() => undefined);
    return onTokenRefresh(getMessaging(), token => {
      if (!isPushEnabled() || !useSessionStore.getState().session) return;
      return registerPushToken(token).catch(() => undefined);
    });
  }, [accessToken]);

  return null;
}

function App(): React.JSX.Element {
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const currentRoute = useRef<string | undefined>(undefined);
  const [navigationReady, setNavigationReady] = useState(false);

  useEffect(() => {
    void initAnalytics();
  }, []);

  const onRouteChange = () => {
    const route = navigationRef.getCurrentRoute();
    if (!route || route.name === currentRoute.current) return;
    trackScreen(route.name, { previous_screen: currentRoute.current });
    currentRoute.current = route.name;
  };

  return (
    <AppProviders>
      <PushNotificationEffects
        navigationRef={navigationRef}
        navigationReady={navigationReady}
      />
      <NavigationContainer
        ref={navigationRef}
        theme={NavigationTheme}
        onReady={() => {
          setNavigationReady(true);
          onRouteChange();
        }}
        onStateChange={onRouteChange}
      >
        <RootNavigator />
      </NavigationContainer>
      <GrowlManager />
      <RaveXAlertHost />
    </AppProviders>
  );
}

export default App;
