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
import { RaveXAlert } from '$components/RaveXAlert';
import { ME, useProfile, useUpdateProfile } from '$api/profile/hooks';

export const EditBioScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const profile = useProfile(ME).data;
  const update = useUpdateProfile();
  const [bio, setBio] = useState(profile?.bio ?? '');
  const MAX_LENGTH = 150;

  const save = () => {
    const trimmedBio = bio.trim();
    if (!trimmedBio) {
      RaveXAlert.alert('Bio required', 'Please add a bio before saving.');
      return;
    }
    if (trimmedBio === profile?.bio) {
      navigation.goBack();
      return;
    }
    update.mutate(
      { bio: trimmedBio },
      {
        onSuccess: () => navigation.goBack(),
        onError: error => RaveXAlert.alert('Couldn’t save bio', error.message),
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
        <Text style={styles.headerTitle}>Edit Bio</Text>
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
              <Text style={styles.label}>Bio</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell us what you love..."
                  placeholderTextColor="#5f5a72"
                  selectionColor="#7146EF"
                  multiline
                  maxLength={MAX_LENGTH}
                  autoFocus
                />
              </View>

              <View style={styles.footerRow}>
                <View style={{ flex: 1 }} />
                <Text style={styles.charCount}>
                  {bio.length}/{MAX_LENGTH}
                </Text>
              </View>

              <TouchableOpacity
                disabled={update.isPending}
                onPress={save}
                style={styles.saveButton}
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
    minHeight: 120,
  },
  input: {
    color: '#FCF6FF',
    fontSize: 16,
    padding: 0,
    flex: 1,
    textAlignVertical: 'top',
  },
  footerRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  charCount: {
    color: '#5f5a72',
    fontSize: 12,
  },
  saveButton: {
    backgroundColor: '#7146EF',
    borderRadius: 99,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveButtonText: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '800',
  },
});
