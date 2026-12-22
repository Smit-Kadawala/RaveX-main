import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { track } from '$analytics';
import { authApi, type LoginSession } from '$api/auth';
import { ConversationListSkeleton } from '$components/chat';
import { RaveXAlert } from '$components/RaveXAlert';
import { useAppStore } from '$zustand/app';
import { syncPushRegistration } from '../../../../shared/notifications/push';
import {
  SettingsButton,
  SettingsDescription,
  SettingsError,
  SettingsRow,
  SettingsSection,
} from '../components/SettingsPrimitives';

const KEY = ['login-sessions'];
const PLATFORMS = { ios: 'iPhone', android: 'Android phone', '': 'Device' };

const when = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year:
      date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export function LoginSessions() {
  const client = useQueryClient();
  const showGrowl = useAppStore(state => state.showGrowl);
  const sessions = useQuery({
    queryKey: KEY,
    queryFn: authApi.sessions,
    staleTime: 0,
  });
  const signOutOthers = useMutation({
    mutationFn: authApi.signOutOtherSessions,
    onSuccess: () => {
      track('Other Sessions Signed Out');
      showGrowl('Signed out on your other devices.', 'success');
      // The server forgets every phone's push token; register this one again.
      void syncPushRegistration().catch(() => undefined);
      return client.invalidateQueries({ queryKey: KEY });
    },
    onError: () =>
      showGrowl('Could not sign out other devices. Please try again.', 'error'),
  });
  if (sessions.isLoading) return <ConversationListSkeleton compact count={3} />;
  if (!sessions.data)
    return (
      <SettingsError
        onRetry={() => void sessions.refetch()}
        text="Couldn’t load your login sessions."
      />
    );
  const row = ({ id, platform, last_active, current }: LoginSession) => (
    <SettingsRow
      key={id}
      subtitle={current ? 'Active now' : `Last active ${when(last_active)}`}
      title={PLATFORMS[platform] ?? PLATFORMS['']}
      value={current ? 'This device' : undefined}
    />
  );
  const others = sessions.data.filter(({ current }) => !current);
  return (
    <>
      <SettingsDescription>
        These devices are signed in to your account. If you don’t recognise one,
        log out of all other devices.
      </SettingsDescription>
      <SettingsSection title="THIS DEVICE">
        {sessions.data.filter(({ current }) => current).map(row)}
      </SettingsSection>
      {others.length ? (
        <>
          <SettingsSection title={`OTHER DEVICES (${others.length})`}>
            {others.map(row)}
          </SettingsSection>
          <SettingsButton
            destructive
            disabled={signOutOthers.isPending}
            onPress={() =>
              RaveXAlert.alert(
                'Log out of all other devices?',
                'You stay signed in on this device.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Log out others',
                    style: 'destructive',
                    onPress: () => signOutOthers.mutate(),
                  },
                ],
              )
            }
            title={
              signOutOthers.isPending
                ? 'Logging out…'
                : 'Log Out of All Other Devices'
            }
          />
        </>
      ) : null}
    </>
  );
}
