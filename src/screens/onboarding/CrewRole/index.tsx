import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Animated,
  Pressable,
  ScrollView,
} from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { NeonButton } from '../../../components/NeonButton';
import { OnboardingProgressBar } from '../../../components/OnboardingProgressBar';
import { crewRoleOptions } from '../../../data/personalization';
import { OnboardingStackParamList } from '../../../navigation/types';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { useStaggeredEntrance } from '../../../hooks/useStaggeredEntrance';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';
import { useAuth } from '../../../state/AuthContext';
import { useSavePreferences } from '$api/auth/hooks';
import { onboardingToPreferences } from '$api/auth';

type Navigation = NativeStackNavigationProp<
  OnboardingStackParamList,
  'CrewRole'
>;

export const CrewRoleScreen = () => {
  const navigation = useNavigation<Navigation>();
  const { completeOnboarding } = useAuth();
  const updateOnboardingData = useAppStore(state => state.updateOnboardingData);
  const onboardingData = useAppStore(state => state.onboardingData);
  const showGrowl = useAppStore(state => state.showGrowl);
  const preferencesMutation = useSavePreferences();
  const [selected, setSelected] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const staggerAnims = useStaggeredEntrance(crewRoleOptions.length, 70);

  // Glow animation for selected tile
  const glowAnims = useRef(
    crewRoleOptions.map(() => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    glowAnims.forEach((anim, i) => {
      const isSelected = crewRoleOptions[i].id === selected;
      if (reducedMotion) {
        anim.setValue(isSelected ? 1 : 0);
        return;
      }
      Animated.spring(anim, {
        toValue: isSelected ? 1 : 0,
        tension: 200,
        friction: 18,
        useNativeDriver: false,
      }).start();
    });
  }, [selected, glowAnims, reducedMotion]);

  const handleFinish = async () => {
    const crewRole = { selected_role: selected || '' };
    const completedOnboarding = { ...onboardingData, crew_role: crewRole };
    updateOnboardingData({ crew_role: crewRole });
    track('Onboarding Step Completed', {
      step: 'crew_role',
      crew_role: selected || '',
    });

    try {
      await preferencesMutation.mutateAsync(
        onboardingToPreferences(completedOnboarding),
      );
      showGrowl('Welcome to the grid!', 'success');
    } catch (error) {
      console.error('Failed to submit preferences', error);
      showGrowl(
        error instanceof Error ? error.message : 'Failed to sync preferences.',
        'error',
      );
    } finally {
      completeOnboarding();
    }
  };

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.topSection}>
        <OnboardingProgressBar currentStep={3} />

        {/* Back button */}
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={16}
        >
          <Icon name="chevron-left" size={28} color="#ffffff" />
        </Pressable>

        <Text variant="displaySmall" style={styles.title}>
          What's your{'\n'}crew role?
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Everyone plays a part in the squad
        </Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {crewRoleOptions.map((option, index) => {
            const isSelected = option.id === selected;
            const stagger = staggerAnims[index];
            const glow = glowAnims[index];

            const translateY = stagger.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            });

            const borderColor = glow.interpolate({
              inputRange: [0, 1],
              outputRange: ['rgba(205,189,255,0.14)', '#7b4dff'],
            });

            const tintBg = glow.interpolate({
              inputRange: [0, 1],
              outputRange: ['rgba(24,24,27,0.88)', 'rgba(123,77,255,0.18)'],
            });

            return (
              <Animated.View
                key={option.id}
                style={[
                  styles.tileWrapper,
                  {
                    opacity: stagger,
                    transform: [{ translateY }],
                  },
                ]}
              >
                <Pressable
                  onPress={() => setSelected(option.id)}
                  style={({ pressed }) => [
                    pressed &&
                      !reducedMotion && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.tile,
                      {
                        backgroundColor: tintBg,
                        borderColor,
                      },
                      isSelected && styles.tileSelectedShadow,
                    ]}
                  >
                    <Icon
                      name={option.icon}
                      size={30}
                      color={isSelected ? '#cdbdff' : '#9ca3af'}
                      style={styles.tileIcon}
                    />
                    <Text variant="titleSmall" style={styles.tileLabel}>
                      {option.label}
                    </Text>
                    <Text style={styles.tileSubtitle} numberOfLines={2}>
                      {option.subtitle}
                    </Text>
                  </Animated.View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <NeonButton
          variant="purple"
          disabled={!selected || preferencesMutation.isPending}
          onPress={handleFinish}
        >
          {preferencesMutation.isPending ? 'Finishing…' : 'Finish →'}
        </NeonButton>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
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
    marginBottom: 20,
    opacity: 0.9,
  },
  scrollArea: {
    flex: 1,
  },
  gridContainer: {
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tileWrapper: {
    width: '47%',
    flexGrow: 1,
  },
  tile: {
    alignItems: 'center',
    borderColor: 'rgba(205,189,255,0.14)',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 20,
  },
  tileSelectedShadow: {
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  tileIcon: {
    marginBottom: 10,
  },
  tileLabel: {
    color: '#ffffff',
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  tileSubtitle: {
    color: '#9ca3af',
    fontSize: 11,
    lineHeight: 15,
    opacity: 0.8,
    textAlign: 'center',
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
