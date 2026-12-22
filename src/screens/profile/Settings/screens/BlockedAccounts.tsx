import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { track } from '$analytics';
import { socialApi, type BlockedUser } from '$api/social';
import { ConversationListSkeleton } from '$components/chat';
import { useAppStore } from '$zustand/app';
import {
  SettingsDescription,
  SettingsEmpty,
  SettingsError,
  SettingsSection,
} from '../components/SettingsPrimitives';

const KEY = ['blocked-users'];

export function BlockedAccounts() {
  const client = useQueryClient();
  const showGrowl = useAppStore(state => state.showGrowl);
  const blocked = useQuery({
    queryKey: KEY,
    queryFn: socialApi.blockedUsers,
    staleTime: 0,
  });
  const unblock = useMutation({
    mutationFn: (user: BlockedUser) => socialApi.toggleBlock(user.id, true),
    onSuccess: (_data, user) => {
      track('User Unblocked');
      client.setQueryData<BlockedUser[]>(KEY, users =>
        users?.filter(({ id }) => id !== user.id),
      );
      showGrowl(`@${user.handle} has been unblocked.`, 'success');
      // Their posts, chats and profile may show up again.
      void client.invalidateQueries();
    },
    onError: () =>
      showGrowl('Could not unblock this account. Please try again.', 'error'),
  });
  if (blocked.isLoading) return <ConversationListSkeleton compact count={4} />;
  if (!blocked.data)
    return (
      <SettingsError
        onRetry={() => void blocked.refetch()}
        text="Couldn’t load your blocked accounts."
      />
    );
  return (
    <>
      <SettingsDescription>
        Blocked people can’t find or message you. They aren’t told that you
        blocked them.
      </SettingsDescription>
      <SettingsSection title={`BLOCKED (${blocked.data.length})`}>
        {blocked.data.length ? (
          blocked.data.map(user => (
            <View key={user.id} style={styles.row}>
              <View style={styles.copy}>
                <Text numberOfLines={1} style={styles.name}>
                  {user.display_name || user.handle}
                </Text>
                <Text numberOfLines={1} style={styles.handle}>
                  @{user.handle}
                </Text>
              </View>
              <TouchableOpacity
                accessibilityLabel={`Unblock @${user.handle}`}
                accessibilityRole="button"
                disabled={unblock.isPending}
                onPress={() => unblock.mutate(user)}
                style={[styles.button, unblock.isPending && styles.busy]}
              >
                <Text style={styles.buttonText}>Unblock</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <SettingsEmpty>You haven’t blocked anyone.</SettingsEmpty>
        )}
      </SettingsSection>
    </>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: 10, minHeight: 56 },
  copy: { flex: 1 },
  name: { color: '#f0f3fa', fontSize: 14, fontWeight: '500' },
  handle: { color: '#91a6c5', fontSize: 11, marginTop: 3 },
  button: {
    backgroundColor: '#25334b',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  busy: { opacity: 0.55 },
  buttonText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
