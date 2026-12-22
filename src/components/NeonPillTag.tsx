import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  ViewStyle,
} from 'react-native';
import { useReducedMotion } from '../hooks/useReducedMotion';

type NeonColor = 'pink' | 'cyan';

interface NeonPillTagProps {
  label: string;
  selected: boolean;
  color: NeonColor;
  onPress: () => void;
  entranceDelay?: number;
}

const NEON_COLORS = {
  pink: {
    fill: '#ff40b1',
    border: 'rgba(255,64,177,0.4)',
    text: '#ff40b1',
    glow: 'rgba(255,64,177,0.5)',
  },
  cyan: {
    fill: '#3cd7ff',
    border: 'rgba(60,215,255,0.4)',
    text: '#3cd7ff',
    glow: 'rgba(60,215,255,0.5)',
  },
};

export const NeonPillTag: React.FC<NeonPillTagProps> = ({
  label,
  selected,
  color,
  onPress,
  entranceDelay = 0,
}) => {
  const reducedMotion = useReducedMotion();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const mountAnim = useRef(new Animated.Value(0)).current;
  const selectAnim = useRef(new Animated.Value(selected ? 1 : 0)).current;
  const scheme = NEON_COLORS[color];

  useEffect(() => {
    if (reducedMotion) {
      mountAnim.setValue(1);
      return;
    }

    Animated.timing(mountAnim, {
      toValue: 1,
      duration: 300,
      delay: entranceDelay,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [mountAnim, entranceDelay, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      selectAnim.setValue(selected ? 1 : 0);
      return;
    }

    Animated.spring(selectAnim, {
      toValue: selected ? 1 : 0,
      tension: 300,
      friction: 20,
      useNativeDriver: false,
    }).start();
  }, [selected, selectAnim, reducedMotion]);

  const handlePressIn = () => {
    if (reducedMotion) return;
    Animated.timing(scaleAnim, {
      toValue: 0.93,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 300,
      friction: 15,
      useNativeDriver: true,
    }).start();
  };

  const backgroundColor = selectAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', scheme.fill],
  });

  const borderColor = selectAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [scheme.border, scheme.fill],
  });

  const textColor = selectAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [scheme.text, '#131313'],
  });

  const translateY = mountAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  const selectedGlow: ViewStyle = selected
    ? {
        shadowColor: scheme.fill,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.55,
        shadowRadius: 12,
        elevation: 6,
      }
    : {};

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      {/* Outer: native-driven (opacity, transform) */}
      <Animated.View
        style={{
          opacity: mountAnim,
          transform: [{ scale: scaleAnim }, { translateY }],
        }}
      >
        {/* Inner: JS-driven (backgroundColor, borderColor) */}
        <Animated.View
          style={[
            styles.pill,
            {
              backgroundColor,
              borderColor,
            },
            selectedGlow,
          ]}
        >
          <Animated.Text
            style={[
              styles.label,
              { color: textColor },
            ]}
          >
            {label}
          </Animated.Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
