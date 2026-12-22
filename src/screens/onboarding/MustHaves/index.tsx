import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
} from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { NeonButton } from '../../../components/NeonButton';
import { NeonPillTag } from '../../../components/NeonPillTag';
import { OnboardingProgressBar } from '../../../components/OnboardingProgressBar';
import { mustHaveTags, postEventTags } from '../../../data/personalization';
import { OnboardingStackParamList } from '../../../navigation/types';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';

type Navigation = NativeStackNavigationProp<OnboardingStackParamList, 'MustHaves'>;

export const MustHavesScreen = () => {
  const navigation = useNavigation<Navigation>();
  const updateOnboardingData = useAppStore(state => state.updateOnboardingData);
  const [selectedMustHaves, setSelectedMustHaves] = useState<string[]>([]);
  const [selectedPostEvent, setSelectedPostEvent] = useState<string[]>([]);

  const toggleMustHave = (id: string) => {
    setSelectedMustHaves(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id],
    );
  };

  const togglePostEvent = (id: string) => {
    setSelectedPostEvent(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id],
    );
  };

  const hasSelection =
    selectedMustHaves.length > 0 || selectedPostEvent.length > 0;

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.header}>
        <OnboardingProgressBar currentStep={2} />

        {/* Back button */}
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={16}
        >
          <Icon name="chevron-left" size={28} color="#ffffff" />
        </Pressable>

        <Text variant="displaySmall" style={styles.title}>
          Festival{'\n'}must-haves
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          What makes or breaks the experience?
        </Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section 1: Things You Need */}
        <Text style={styles.sectionLabel}>THINGS YOU NEED</Text>
        <View style={styles.tagGrid}>
          {mustHaveTags.map((tag, index) => (
            <NeonPillTag
              key={tag.id}
              label={tag.label}
              selected={selectedMustHaves.includes(tag.id)}
              color="pink"
              onPress={() => toggleMustHave(tag.id)}
              entranceDelay={index * 50}
            />
          ))}
        </View>

        {/* Section 2: Post-Event Ritual */}
        <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>
          POST-EVENT RITUAL
        </Text>
        <View style={styles.tagGrid}>
          {postEventTags.map((tag, index) => (
            <NeonPillTag
              key={tag.id}
              label={tag.label}
              selected={selectedPostEvent.includes(tag.id)}
              color="cyan"
              onPress={() => togglePostEvent(tag.id)}
              entranceDelay={(mustHaveTags.length + index) * 50}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <NeonButton
          variant="purple"
          disabled={!hasSelection}
          onPress={() => {
            updateOnboardingData({
              must_haves: {
                selected_tags: [...selectedMustHaves, ...selectedPostEvent]
              }
            });
            track('Onboarding Step Completed', {
              step: 'must_haves',
              must_haves: [...selectedMustHaves, ...selectedPostEvent],
            });
            navigation.navigate('CrewRole');
          }}
        >
          Next →
        </NeonButton>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 8,
    marginLeft: -4,
  },
  title: {
    color: '#ffffff',
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 10,
  },
  subtitle: {
    color: '#9ca3af',
    marginBottom: 24,
    opacity: 0.9,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  sectionLabel: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  sectionLabelSpaced: {
    marginTop: 32,
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  footer: {
    backgroundColor: 'rgba(19,19,19,0.96)',
    borderTopColor: 'rgba(255,255,255,0.05)',
    borderTopWidth: 1,
    paddingBottom: 8,
    paddingHorizontal: 24,
    paddingTop: 4,
  },
});
