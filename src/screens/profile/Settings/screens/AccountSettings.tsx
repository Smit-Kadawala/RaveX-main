import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useQuery } from '@tanstack/react-query';
import { RaveXAlert } from '$components/RaveXAlert';
import { useAuthAccounts, useDisconnectAuthAccount } from '$api/auth/hooks';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { authApi } from '$api/auth';
import {
  SettingsButton,
  SettingsDescription,
  SettingsRow,
  SettingsSection,
} from '../components/SettingsPrimitives';
import type { SettingsPage } from '../settingsTypes';

/**
 * Accounts made before email login was removed also list "email". It can no
 * longer be used to sign in here, so it is left out.
 */
const PROVIDERS: Record<string, string> = {
  google: 'Google',
  apple: 'Apple',
  spotify: 'Spotify',
};

export function AccountSettings({
  open,
  signOut,
}: {
  open: (page: SettingsPage) => void;
  signOut: () => void;
}) {
  const disconnectGoogle = useDisconnectAuthAccount();
  const [deleting, setDeleting] = useState(false);
  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      signOut();
    } catch {
      setDeleting(false);
      RaveXAlert.alert(
        'Could not delete your account',
        'Check your connection and try again.',
      );
    }
  };
  const account = useQuery({ queryKey: ['me'], queryFn: authApi.me });
  const methods = useAuthAccounts();
  const providers = (methods.data ?? []).flatMap(
    ({ provider }) => PROVIDERS[provider] ?? [],
  );
  // Removing the only way to sign in would lock the account, so don't offer it.
  const canRemoveGoogle =
    providers.length > 1 && providers.includes(PROVIDERS.google);
  return (
    <>
      <SettingsSection title="ACCOUNT">
        <SettingsRow
          title="Email"
          loading={account.isLoading}
          value={account.data?.email || '—'}
        />
        <SettingsRow
          title="Sign-in Method"
          loading={methods.isLoading}
          value={providers.join(', ') || '—'}
        />
      </SettingsSection>
      <SettingsSection title="SECURITY">
        <SettingsRow
          title="Login Sessions"
          subtitle="See and log out your other devices"
          onPress={() => open('sessions')}
        />
      </SettingsSection>
      <SettingsSection title="DANGER ZONE">
        <SettingsRow
          title="Delete Account"
          value={deleting ? 'Deleting…' : undefined}
          destructive
          disabled={deleting}
          onPress={() =>
            RaveXAlert.alert(
              'Delete your account?',
              "You'll be signed out on every device and won't be able to sign in to this account again. Your profile will no longer appear to other people.",
              [
                {
                  text: 'Delete my account',
                  style: 'destructive',
                  onPress: () => void deleteAccount(),
                },
                { text: 'Keep my account', style: 'cancel' },
              ],
              { appearance: 'danger' },
            )
          }
        />
        {canRemoveGoogle ? (
          <SettingsRow
            title="Remove Google Account"
            value={disconnectGoogle.isPending ? 'Removing…' : undefined}
            destructive
            disabled={disconnectGoogle.isPending}
            onPress={() =>
              RaveXAlert.alert(
                'Remove Google account?',
                'This removes the Google sign-in linked to RaveX and signs you out. It does not delete your RaveX profile.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Remove Google account',
                    style: 'destructive',
                    onPress: () => {
                      void disconnectGoogle
                        .mutateAsync('google')
                        .then(() => signOut())
                        .catch((error: unknown) => {
                          RaveXAlert.alert(
                            'Couldn’t remove Google account',
                            error instanceof Error
                              ? error.message
                              : 'Please try again.',
                          );
                        });
                    },
                  },
                ],
              )
            }
          />
        ) : null}
      </SettingsSection>
    </>
  );
}

export function LogOut({
  signOut,
  cancel,
}: {
  signOut: () => void;
  cancel: () => void;
}) {
  return (
    <View style={styles.confirm}>
      <View style={styles.icon}>
        <Icon name="logout" size={28} color="#9638ff" />
      </View>
      <Text style={styles.heading}>Log Out</Text>
      <SettingsDescription>
        Are you sure you want to log out of your RaveX account?
      </SettingsDescription>
      <View style={styles.actions}>
        <SettingsButton title="Log Out" destructive onPress={signOut} />
        <SettingsButton title="Cancel" secondary onPress={cancel} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  confirm: { alignItems: 'center', paddingTop: 100 },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#17102a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 19,
    color: '#fff',
    fontWeight: '700',
    marginVertical: 13,
  },
  actions: {
    width: '100%',
    marginTop: 20,
  },
});
