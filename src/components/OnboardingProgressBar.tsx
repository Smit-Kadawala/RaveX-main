import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Easing } from 'react-native';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface OnboardingProgressBarProps {
  /** 0-indexed current step (0–3) */
  currentStep: number;
  totalSteps?: number;
}

export const OnboardingProgressBar: React.FC<OnboardingProgressBarProps> = ({
  currentStep,
  totalSteps = 4,
}) => {
  const reducedMotion = useReducedMotion();
  const fillAnims = useRef(
    Array.from({ length: totalSteps }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    if (reducedMotion) {
      fillAnims.forEach((anim, i) => {
        anim.setValue(i <= currentStep ? 1 : 0);
      });
      return;
    }

    const animations = fillAnims.map((anim, i) =>
      Animated.timing(anim, {
        toValue: i <= currentStep ? 1 : 0,
        duration: 350,
        delay: i * 60,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    );

    Animated.parallel(animations).start();
  }, [currentStep, fillAnims, reducedMotion]);

  return (
    <View style={styles.container}>
      {fillAnims.map((anim, i) => {
        const isActive = i === currentStep;

        const backgroundColor = anim.interpolate({
          inputRange: [0, 1],
          outputRange: ['#2A2A2A', isActive ? '#7b4dff' : 'rgba(123,77,255,0.45)'],
        });

        return (
          <Animated.View
            key={i}
            style={[
              styles.pill,
              { backgroundColor },
              isActive && styles.activePill,
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 28,
    marginTop: 12,
    paddingHorizontal: 24,
  },
  pill: {
    borderRadius: 99,
    height: 5,
    width: 58,
  },
  activePill: {
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
});
