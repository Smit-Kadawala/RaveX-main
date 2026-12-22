import { Platform } from 'react-native';
import { Mixpanel, type MixpanelProperties } from 'mixpanel-react-native';
import { env } from '../../config/env';

// Without a token (e.g. tests or a local .env missing it) every call is a no-op.
const mixpanel = env.MIXPANEL_TOKEN
  ? new Mixpanel(env.MIXPANEL_TOKEN, true)
  : null;

export const initAnalytics = async () => {
  if (!mixpanel) return;
  await mixpanel.init();
  mixpanel.setLoggingEnabled(__DEV__);
  mixpanel.registerSuperProperties({ env: env.ENV, platform: Platform.OS });
};

export const track = (event: string, properties?: MixpanelProperties) =>
  mixpanel?.track(event, properties);

export const trackScreen = (screen: string, properties?: MixpanelProperties) =>
  mixpanel?.track('Screen Viewed', { screen, ...properties });

export const identifyUser = (
  userId: string,
  profile?: { name?: string; email?: string; handle?: string },
) => {
  if (!mixpanel) return;
  void mixpanel.identify(userId);
  if (!profile) return;
  const people = mixpanel.getPeople();
  if (profile.name) people.set('$name', profile.name);
  if (profile.email) people.set('$email', profile.email);
  if (profile.handle) people.set('handle', profile.handle);
};

export const resetAnalytics = () => mixpanel?.reset();
