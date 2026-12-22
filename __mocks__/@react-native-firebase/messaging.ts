const unsubscribe = () => undefined;

export const AuthorizationStatus = {
  NOT_DETERMINED: -1,
  DENIED: 0,
  AUTHORIZED: 1,
  PROVISIONAL: 2,
  EPHEMERAL: 3,
};
export const getMessaging = jest.fn(() => ({}));
export const getToken = jest.fn(async () => 'test-push-token');
export const hasPermission = jest.fn(
  async () => AuthorizationStatus.AUTHORIZED,
);
export const requestPermission = jest.fn(
  async () => AuthorizationStatus.AUTHORIZED,
);
export const onMessage = jest.fn(() => unsubscribe);
export const onTokenRefresh = jest.fn(() => unsubscribe);
export const onNotificationOpenedApp = jest.fn(() => unsubscribe);
export const getInitialNotification = jest.fn(async () => null);
export const setBackgroundMessageHandler = jest.fn();
export const subscribeToTopic = jest.fn(async () => undefined);
export const unsubscribeFromTopic = jest.fn(async () => undefined);
