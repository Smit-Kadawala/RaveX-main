import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
} from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { GlassCard } from '../../../components/GlassCard';
import { NeonButton } from '../../../components/NeonButton';
import { OnboardingProgressBar } from '../../../components/OnboardingProgressBar';
import { GradientSlider } from '../../../components/GradientSlider';
import { energySliders } from '../../../data/personalization';
import { OnboardingStackParamList } from '../../../navigation/types';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';

type Navigation = NativeStackNavigationProp<OnboardingStackParamList, 'EnergyDial'>;

export const EnergyDialScreen = () => {
  const navigation = useNavigation<Navigation>();
  const updateOnboardingData = useAppStore(state => state.updateOnboardingData);
  const [values, setValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    energySliders.forEach(s => {
      initial[s.id] = s.defaultValue;
    });
    return initial;
  });

  const handleSliderChange = useCallback((id: string, value: number) => {
    setValues(prev => ({ ...prev, [id]: value }));
  }, []);

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.content}>
        <OnboardingProgressBar currentStep={1} />

        {/* Back button */}
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={16}
        >
          <Icon name="chevron-left" size={28} color="#ffffff" />
        </Pressable>

        <Text variant="displaySmall" style={styles.title}>
          Dial in your{'\n'}energy
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Fine-tune how you like to experience it
        </Text>

        <GlassCard style={styles.sliderCard} disableMountAnimation>
          {energySliders.map(slider => (
            <GradientSlider
              key={slider.id}
              label={slider.label}
              leftLabel={slider.leftLabel}
              rightLabel={slider.rightLabel}
              value={values[slider.id]}
              onValueChange={(v) => handleSliderChange(slider.id, v)}
            />
          ))}
        </GlassCard>
      </View>

      <View style={styles.footer}>
        <NeonButton
          variant="purple"
          onPress={() => {
            updateOnboardingData({
              energy_dials: {
                energy_level: values.energy,
                scene_familiarity: values.familiarity,
                crowd_size: values.crowd
              }
            });
            track('Onboarding Step Completed', {
              step: 'energy_dial',
              energy_level: values.energy,
              scene_familiarity: values.familiarity,
              crowd_size: values.crowd,
            });
            navigation.navigate('MustHaves');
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
    marginBottom: 28,
    opacity: 0.9,
  },
  sliderCard: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 4,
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
