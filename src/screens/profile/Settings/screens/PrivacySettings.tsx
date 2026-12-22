import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { track } from '$analytics';
import { authApi } from '../../../../shared/api/auth';
import { SettingsRow, SettingsSection } from '../components/SettingsPrimitives';
import type { SettingsPage } from '../settingsTypes';

export function PrivacySettings({
  open,
}: {
  open: (page: SettingsPage) => void;
}) {
  const [visibilityPickerVisible, setVisibilityPickerVisible] = useState(false);
  const client = useQueryClient();
  const profile = useQuery({ queryKey: ['me'], queryFn: authApi.me });
  const update = useMutation({
    mutationFn: (is_public: boolean) => authApi.updateMe({ is_public }),
    onSuccess: (user, is_public) => {
      track('Profile Visibility Changed', { is_public });
      client.setQueryData(['me'], user);
    },
  });
  const visibility = !profile.data
    ? '—'
    : profile.data.is_public
      ? 'Everyone'
      : 'Private';
  const choose = () => setVisibilityPickerVisible(true);
  const selectVisibility = (isPublic: boolean) => {
    setVisibilityPickerVisible(false);
    if (isPublic !== profile.data?.is_public) update.mutate(isPublic);
  };
  return (
    <>
      <SettingsSection title="PROFILE VISIBILITY">
        <SettingsRow
          title="Profile Visibility"
          value={visibility}
          loading={profile.isLoading}
          onPress={profile.data ? choose : undefined}
        />
        {update.isError ? (
          <Text style={styles.error}>
            Could not update profile visibility. Try again.
          </Text>
        ) : null}
      </SettingsSection>
      <SettingsSection title="PEOPLE">
        <SettingsRow
          onPress={() => open('blocked')}
          subtitle="See and unblock people you blocked"
          title="Blocked Accounts"
        />
      </SettingsSection>
      <Modal
        animationType="fade"
        onRequestClose={() => setVisibilityPickerVisible(false)}
        statusBarTranslucent
        transparent
        visible={visibilityPickerVisible}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityLabel="Close profile visibility options"
            onPress={() => setVisibilityPickerVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View accessibilityViewIsModal style={styles.dialog}>
            <View style={styles.iconBadge}>
              <Icon name="account-eye-outline" size={24} color="#cba5ff" />
            </View>
            <Text style={styles.dialogTitle}>Profile Visibility</Text>
            <Text style={styles.dialogDescription}>
              Choose who can see your RaveX profile.
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={update.isPending}
              onPress={() => selectVisibility(true)}
              style={[
                styles.visibilityOption,
                profile.data?.is_public && styles.visibilityOptionSelected,
              ]}
            >
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>Everyone</Text>
                <Text style={styles.optionDescription}>
                  Anyone on RaveX can see your profile and posts.
                </Text>
              </View>
              {profile.data?.is_public ? (
                <Icon name="check-circle" size={22} color="#cba5ff" />
              ) : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={update.isPending}
              onPress={() => selectVisibility(false)}
              style={[
                styles.visibilityOption,
                profile.data?.is_public === false &&
                  styles.visibilityOptionSelected,
              ]}
            >
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>Private</Text>
                <Text style={styles.optionDescription}>
                  Only your followers can see your profile and posts. People can
                  still find your name and follow you.
                </Text>
              </View>
              {profile.data?.is_public === false ? (
                <Icon name="check-circle" size={22} color="#cba5ff" />
              ) : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={update.isPending}
              onPress={() => setVisibilityPickerVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  error: { color: '#ff8390', fontSize: 11, paddingVertical: 8 },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(2, 5, 13, 0.76)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  dialog: {
    backgroundColor: '#101725',
    borderColor: '#29364d',
    borderRadius: 24,
    borderWidth: 1,
    maxWidth: 440,
    padding: 22,
    width: '100%',
  },
  iconBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(139, 71, 224, 0.18)',
    borderColor: 'rgba(203, 165, 255, 0.3)',
    borderRadius: 18,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    marginBottom: 16,
    width: 48,
  },
  dialogTitle: { color: '#f5f2fa', fontSize: 21, fontWeight: '700' },
  dialogDescription: {
    color: '#9eabc0',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
    marginTop: 7,
  },
  visibilityOption: {
    alignItems: 'center',
    backgroundColor: '#0a1220',
    borderColor: '#26344a',
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    minHeight: 72,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  visibilityOptionSelected: {
    backgroundColor: 'rgba(126, 57, 205, 0.16)',
    borderColor: '#9d5be8',
  },
  optionCopy: { flex: 1, paddingRight: 10 },
  optionTitle: { color: '#f3effa', fontSize: 16, fontWeight: '600' },
  optionDescription: {
    color: '#91a0b8',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  cancelButton: {
    alignItems: 'center',
    borderRadius: 13,
    marginTop: 4,
    minHeight: 46,
    justifyContent: 'center',
  },
  cancelText: { color: '#cba5ff', fontSize: 15, fontWeight: '600' },
});
