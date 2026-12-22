import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';
import { RaveXAlert } from '$components/RaveXAlert';
import { ME, useProfile, useUpdateProfile } from '$api/profile/hooks';

const INTERESTS_DATA = [
  { id: 'techno', name: 'Techno', icon: 'sine-wave' },
  { id: 'house', name: 'House', icon: 'music' },
  { id: 'bass', name: 'Bass Music', icon: 'bullhorn-outline' },
  { id: 'trance', name: 'Trance', icon: 'lightning-bolt-outline' },
  { id: 'festivals', name: 'Festivals', icon: 'tent' },
  { id: 'travel', name: 'Travel', icon: 'airplane' },
  { id: 'art', name: 'Art', icon: 'palette' },
  { id: 'fashion', name: 'Fashion', icon: 'hanger' },
  { id: 'photography', name: 'Photography', icon: 'camera-outline' },
  { id: 'camping', name: 'Camping', icon: 'campfire' },
  { id: 'djing', name: 'DJing', icon: 'headphones' },
  { id: 'wellness', name: 'Wellness', icon: 'meditation' },
];

export const EditInterestsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const profile = useProfile(ME).data;
  const update = useUpdateProfile();
  const current = profile?.interests ?? [];
  const idFor = (label: string) =>
    INTERESTS_DATA.find(item => item.name.toLowerCase() === label.toLowerCase())
      ?.id;
  // Interests saved elsewhere (e.g. onboarding vibes) have no chip here; keep
  // them so saving this screen never silently drops them.
  const others = current.filter(label => !idFor(label));
  const [selected, setSelected] = useState<string[]>(
    current.map(idFor).filter((id): id is string => Boolean(id)),
  );

  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  };

  const save = () => {
    const labels = selected.map(
      id => INTERESTS_DATA.find(item => item.id === id)?.name ?? id,
    );
    if (labels.length === 0 && others.length === 0) {
      RaveXAlert.alert(
        'Interest required',
        'Select at least one interest before saving.',
      );
      return;
    }
    update.mutate(
      { interests: [...labels, ...others].slice(0, 30) },
      {
        onSuccess: () => navigation.goBack(),
        onError: error =>
          RaveXAlert.alert('Couldn’t save interests', error.message),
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
        <Text style={styles.headerTitle}>Edit Interests</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>What do you vibe with?</Text>
        <Text style={styles.helpText}>
          Select the interests that best describe you. These will appear on your
          profile.
        </Text>

        <View style={styles.grid}>
          {INTERESTS_DATA.map(item => {
            const isSelected = selected.includes(item.id);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.pill, isSelected && styles.pillSelected]}
                onPress={() => toggle(item.id)}
              >
                <Icon
                  name={item.icon}
                  size={16}
                  color={isSelected ? '#FCF6FF' : '#BFC2E4'}
                  style={styles.pillIcon}
                />
                <Text
                  style={[
                    styles.pillText,
                    isSelected && styles.pillTextSelected,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          })}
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
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080B' },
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
  content: { padding: 16, flexGrow: 1 },
  label: { color: '#FCF6FF', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  helpText: {
    color: '#5f5a72',
    fontSize: 13,
    marginBottom: 24,
    lineHeight: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#101217',
    borderWidth: 1,
    borderColor: '#202535',
    borderRadius: 99,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  pillSelected: {
    backgroundColor: '#7146EF',
    borderColor: '#7146EF',
  },
  pillIcon: {
    marginRight: 6,
  },
  pillText: {
    color: '#BFC2E4',
    fontSize: 14,
    fontWeight: '600',
  },
  pillTextSelected: {
    color: '#FCF6FF',
  },
  saveButton: {
    backgroundColor: '#7146EF',
    borderRadius: 99,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 48,
  },
  saveButtonText: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '800',
  },
});
