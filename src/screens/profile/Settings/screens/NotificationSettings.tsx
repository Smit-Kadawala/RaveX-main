import React, { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { track } from '$analytics';
import { authApi } from '$api/auth';
import { RaveXAlert } from '$components/RaveXAlert';
import { useAppStore } from '$zustand/app';
import {
  disablePushNotifications,
  isPushActive,
  isPushEnabled,
  requestPushNotifications,
  setAnnouncementsEnabled,
  supportsPushNotifications,
} from '../../../../shared/notifications/push';
import {
  SettingsError,
  SettingsSection,
  SettingsToggle,
} from '../components/SettingsPrimitives';

type Preferences = Record<string, boolean>;
const KEY = ['notification-preferences'];

/** Only switches the server acts on are shown here. */
const SECTIONS = [
  {
    title: 'SOCIAL',
    rows: [
      {
        key: 'messages',
        title: 'Messages',
        subtitle: 'Pushes for direct messages and group chats',
      },
      {
        key: 'newFollowers',
        title: 'New Followers',
        subtitle: 'In your activity, when someone follows you',
      },
      {
        key: 'mentions',
        title: 'Likes & Comments',
        subtitle: 'In your activity, when someone reacts to your posts',
      },
    ],
  },
  {
    title: 'APP',
    rows: [
      {
        key: 'appUpdates',
        title: 'Events & App Updates',
        subtitle: 'Pushes for new events and announcements',
      },
    ],
  },
];

export function NotificationSettings() {
  const client = useQueryClient();
  const showGrowl = useAppStore(state => state.showGrowl);
  const preferences = useQuery({
    queryKey: KEY,
    queryFn: authApi.notificationPreferences,
    staleTime: 0,
  });
  const [push, setPush] = useState(isPushEnabled);
  const [pushBusy, setPushBusy] = useState(false);
  useEffect(() => {
    // The permission may have been taken away in the phone's settings.
    void isPushActive().then(setPush);
  }, []);

  const switchPush = async (on: boolean) => {
    if (on && !supportsPushNotifications) {
      showGrowl('This version of RaveX cannot receive pushes.', 'info');
      return;
    }
    track('Setting Toggled', { setting: 'push', enabled: on });
    setPush(on);
    setPushBusy(true);
    try {
      if (!on) {
        await disablePushNotifications();
      } else if (!(await requestPushNotifications())) {
        setPush(false);
        RaveXAlert.alert(
          'Notifications are off for RaveX',
          'Allow notifications in your phone’s settings, then turn this on again.',
          [
            { text: 'Not now', style: 'cancel' },
            {
              text: 'Open settings',
              onPress: () => void Linking.openSettings().catch(() => undefined),
            },
          ],
        );
      }
    } catch {
      setPush(false);
      showGrowl('Could not enable notifications. Please try again.', 'error');
    } finally {
      setPushBusy(false);
    }
  };

  const setPreference = async (key: string, on: boolean) => {
    const show = (value: boolean) =>
      client.setQueryData<Preferences>(KEY, current => ({
        ...current,
        [key]: value,
      }));
    track('Setting Toggled', { setting: key, enabled: on });
    // A load still running would put the old value back.
    await client.cancelQueries({ queryKey: KEY });
    show(on);
    try {
      await authApi.updateNotificationPreferences({ [key]: on });
      if (key === 'appUpdates') setAnnouncementsEnabled(on);
    } catch {
      show(!on);
      showGrowl('Could not save that setting. Please try again.', 'error');
    }
  };

  return (
    <>
      <SettingsSection title="PUSH NOTIFICATIONS">
        <SettingsToggle
          disabled={pushBusy}
          onChange={value => void switchPush(value)}
          subtitle="Allow RaveX to send notifications to this phone"
          title="Push Notifications"
          value={push}
        />
      </SettingsSection>
      {preferences.isError && !preferences.data ? (
        <SettingsError
          onRetry={() => void preferences.refetch()}
          text="Couldn’t load your notification settings."
        />
      ) : (
        SECTIONS.map(section => (
          <SettingsSection key={section.title} title={section.title}>
            {section.rows.map(({ key, title, subtitle }) => (
              <SettingsToggle
                disabled={!preferences.data}
                key={key}
                onChange={value => void setPreference(key, value)}
                subtitle={subtitle}
                title={title}
                value={preferences.data?.[key] ?? true}
              />
            ))}
          </SettingsSection>
        ))
      )}
    </>
  );
}
