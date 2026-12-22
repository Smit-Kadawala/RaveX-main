import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Pressable, TextInput } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { NeonButton } from '../../../components/NeonButton';
import { OnboardingProgressBar } from '../../../components/OnboardingProgressBar';
import { LaserShow } from '../../../components/LaserShow';
import { eventModeOptions } from '../../../data/personalization';
import { OnboardingStackParamList } from '../../../navigation/types';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { useStaggeredEntrance } from '../../../hooks/useStaggeredEntrance';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';

type Navigation = NativeStackNavigationProp<
  OnboardingStackParamList,
  'EventMode'
>;
const OTHER_MODE = {
  id: 'other',
  icon: 'plus-box-outline',
  label: 'Other',
  subtitle: 'Add your own style',
};
const modeOptions = [...eventModeOptions, OTHER_MODE];

export const EventModeScreen = () => {
  const navigation = useNavigation<Navigation>();
  const updateOnboardingData = useAppStore(state => state.updateOnboardingData);
  const [selected, setSelected] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState('');
  const reducedMotion = useReducedMotion();
  const staggerAnims = useStaggeredEntrance(modeOptions.length, 80);

  // Glow animation for selected tile
  const glowAnims = useRef(
    modeOptions.map(() => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    glowAnims.forEach((anim, i) => {
      const isSelected = modeOptions[i].id === selected;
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

  return (
    <ScreenWrapper style={styles.container}>
      {/* Laser Background Effect */}
      <LaserShow />

      <View style={styles.content}>
        <OnboardingProgressBar currentStep={0} />

        <Text variant="displaySmall" style={styles.title}>
          How do you{'\n'}experience events?
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Pick the mode that matches your energy
        </Text>

        <View style={styles.grid}>
          {modeOptions.map((option, index) => {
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
                      size={36}
                      color={isSelected ? '#cdbdff' : '#9ca3af'}
                      style={styles.tileIcon}
                    />
                    <Text variant="titleMedium" style={styles.tileLabel}>
                      {option.label}
                    </Text>
                    <Text style={styles.tileSubtitle}>{option.subtitle}</Text>
                  </Animated.View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
        {selected === 'other' ? (
          <TextInput
            accessibilityLabel="Describe your event style"
            autoFocus
            onChangeText={setCustomMode}
            placeholder="Describe your event style"
            placeholderTextColor="#737680"
            returnKeyType="done"
            style={styles.customModeInput}
            value={customMode}
          />
        ) : null}
      </View>

      <View style={styles.footer}>
        <NeonButton
          variant="purple"
          disabled={!selected || (selected === 'other' && !customMode.trim())}
          onPress={() => {
            updateOnboardingData({
              event_mode: {
                selected_mode: selected || '',
                custom_mode:
                  selected === 'other' ? customMode.trim() : undefined,
              },
            });
            track('Onboarding Step Completed', {
              step: 'event_mode',
              event_mode: selected || '',
              ...(selected === 'other'
                ? { custom_mode: customMode.trim() }
                : {}),
            });
            navigation.navigate('EnergyDial');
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  title: {
    color: '#ffffff',
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 10,
  },
  subtitle: {
    color: '#9ca3af',
    marginBottom: 32,
    opacity: 0.9,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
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
    paddingHorizontal: 12,
    paddingVertical: 24,
  },
  customModeInput: {
    backgroundColor: 'rgba(24,24,27,0.88)',
    borderColor: 'rgba(205,189,255,0.3)',
    borderRadius: 14,
    borderWidth: 1,
    color: '#fff',
    fontSize: 14,
    marginTop: 14,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  tileSelectedShadow: {
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  tileIcon: {
    marginBottom: 12,
  },
  tileLabel: {
    color: '#ffffff',
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  tileSubtitle: {
    color: '#9ca3af',
    fontSize: 12,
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
