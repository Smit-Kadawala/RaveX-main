/**
 * @format
 */

import { getApps } from '@react-native-firebase/app';
import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import { AppRegistry, Platform } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import {
  displayAndroidPush,
  registerAndroidBackgroundEvents,
} from './src/shared/notifications/android';
import { startIOSNotificationActions } from './src/shared/notifications/ios';

// These handlers must be registered outside React: they also run when the app
// is started in the background just to show a push or handle a button press.
if (getApps().length > 0) {
  // Android pushes are data-only; the app draws them (icon, Reply, Mark as
  // read). On iOS the system shows the alert and this handler does nothing.
  setBackgroundMessageHandler(getMessaging(), message =>
    displayAndroidPush(message.data),
  );
}

if (Platform.OS === 'android') {
  registerAndroidBackgroundEvents();
} else {
  startIOSNotificationActions();
}

AppRegistry.registerComponent(appName, () => App);
