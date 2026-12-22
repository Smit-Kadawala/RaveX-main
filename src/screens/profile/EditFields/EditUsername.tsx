import React, { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';
import { useQuery } from '@tanstack/react-query';
import { RaveXAlert } from '$components/RaveXAlert';
import { authApi } from '$api/auth';
import { ME, useProfile, useUpdateProfile } from '$api/profile/hooks';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';

/** Mirrors the backend's handle rules so most mistakes show instantly. */
const handleProblem = (handle: string) => {
  if (handle.length < 3 || handle.length > 32)
    return 'Must be 3 to 32 characters.';
  if (!/^[a-z0-9._]+$/.test(handle))
    return 'Only letters, numbers, dots and underscores.';
  if (!/^[a-z0-9].*[a-z0-9]$/.test(handle))
    return 'Must start and end with a letter or number.';
  if (/[._]{2}/.test(handle)) return 'No repeated dots or underscores.';
  return undefined;
};

export const EditUsernameScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const profile = useProfile(ME).data;
  const update = useUpdateProfile();
  const [username, setUsername] = useState(profile?.handle ?? '');
  const normalized = username.trim().replace(/^@/, '').toLowerCase();
  const debounced = useDebouncedValue(normalized, 400);
  const unchanged = normalized === profile?.handle.toLowerCase();
  const localProblem = handleProblem(normalized);
  const availability = useQuery({
    queryKey: ['handle-available', debounced],
    queryFn: () => authApi.handleAvailable(debounced),
    enabled: !unchanged && !handleProblem(debounced),
    staleTime: 30_000,
  });
  const checking =
    !unchanged &&
    !localProblem &&
    (debounced !== normalized || availability.isFetching);

  let status: { ok: boolean; text: string } | undefined;
  if (unchanged) status = { ok: true, text: 'This is your current username' };
  else if (localProblem) status = { ok: false, text: localProblem };
  else if (checking) status = undefined;
  else if (availability.data)
    status = availability.data.available
      ? { ok: true, text: 'Available' }
      : { ok: false, text: availability.data.reason || 'Already taken' };
  else if (availability.isError)
    status = { ok: false, text: 'Couldn’t check availability' };

  const canSave = Boolean(status?.ok) && !checking && !update.isPending;

  const save = () => {
    if (unchanged) {
      navigation.goBack();
      return;
    }
    update.mutate(
      { handle: normalized },
      {
        onSuccess: () => navigation.goBack(),
        onError: error =>
          RaveXAlert.alert('Couldn’t save username', error.message),
      },
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={28} color="#FCF6FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Username</Text>
        <View style={{ width: 28 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <TouchableWithoutFeedback
            onPress={Keyboard.dismiss}
            accessible={false}
          >
            <View style={styles.content}>
              <Text style={styles.label}>Username</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.prefix}>@</Text>
                <TextInput
                  style={styles.input}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="username"
                  placeholderTextColor="#5f5a72"
                  selectionColor="#7146EF"
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={32}
                  autoFocus
                />
              </View>
              <Text style={styles.helpText}>
                3 to 32 characters. Letters, numbers, dots and underscores.
              </Text>

              <View style={styles.availabilityRow}>
                {checking ? (
                  <>
                    <View style={styles.checkingSkeleton} />
                    <Text style={[styles.availabilityText, styles.checking]}>
                      Checking…
                    </Text>
                  </>
                ) : status ? (
                  <>
                    <View
                      style={[
                        styles.availabilityDot,
                        { backgroundColor: status.ok ? '#00E676' : '#FF3B30' },
                      ]}
                    />
                    <Text
                      style={[
                        styles.availabilityText,
                        { color: status.ok ? '#00E676' : '#FF3B30' },
                      ]}
                    >
                      {status.text}
                    </Text>
                  </>
                ) : null}
              </View>

              <TouchableOpacity
                disabled={!canSave}
                onPress={save}
                style={[styles.saveButton, !canSave && styles.saveDisabled]}
              >
                {update.isPending ? (
                  <Text style={styles.saveButtonText}>Saving…</Text>
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080B' },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  content: { padding: 16, flex: 1 },
  label: { color: '#BFC2E4', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inputWrap: {
    backgroundColor: '#101217',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#202535',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefix: {
    color: '#FCF6FF',
    fontSize: 16,
    marginRight: 2,
  },
  input: {
    color: '#FCF6FF',
    fontSize: 16,
    padding: 0,
    flex: 1,
  },
  helpText: {
    color: '#5f5a72',
    fontSize: 13,
    marginTop: 12,
    lineHeight: 18,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  checkingSkeleton: {
    backgroundColor: 'rgba(191,194,228,0.24)',
    borderRadius: 4,
    height: 12,
    width: 12,
  },
  availabilityText: {
    fontSize: 13,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#7146EF',
    borderRadius: 99,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  checking: { color: '#BFC2E4', marginLeft: 6 },
  saveDisabled: { opacity: 0.5 },
  saveButtonText: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '800',
  },
});
