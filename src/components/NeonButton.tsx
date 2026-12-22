import React, { useRef } from 'react';
import { StyleSheet, ViewStyle, Animated, Easing } from 'react-native';
import { Button } from 'react-native-paper';
import { useReducedMotion } from '../hooks/useReducedMotion';

type NeonVariant = 'pink' | 'purple';

interface NeonButtonProps {
  mode?: 'text' | 'outlined' | 'contained' | 'elevated' | 'contained-tonal';
  onPress: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
  disabled?: boolean;
  variant?: NeonVariant;
}

const VARIANT_COLORS = {
  pink: {
    fill: '#ff40b1',
    glow: '#cdbdff',
  },
  purple: {
    fill: '#7b4dff',
    glow: '#7b4dff',
  },
};

export const NeonButton: React.FC<NeonButtonProps> = ({
  mode = 'contained',
  onPress,
  children,
  style,
  disabled,
  variant = 'pink',
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.7)).current;
  const reducedMotion = useReducedMotion();

  const handlePressIn = () => {
    if (reducedMotion) return;
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: 1.0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 200,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: 0.7,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const colors = VARIANT_COLORS[variant];

  const containedDynamic: ViewStyle = mode === 'contained'
    ? {
        backgroundColor: disabled ? '#2A2A2A' : colors.fill,
        shadowColor: disabled ? 'transparent' : colors.glow,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: disabled ? 0 : 0.5,
        shadowRadius: disabled ? 0 : 12,
        elevation: disabled ? 0 : 6,
      }
    : {};

  return (
    <Animated.View
      style={[
        { transform: [{ scale: scaleAnim }] },
        mode === 'outlined' && {
          borderColor: `${colors.fill}`,
          borderWidth: 1,
          borderRadius: 9999,
        },
      ]}
    >
      <Button
        mode={mode}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[
          styles.button,
          containedDynamic,
          style,
        ]}
        contentStyle={styles.content}
        labelStyle={[
          styles.label,
          disabled && { color: '#948EA1' },
        ]}
      >
        {children}
      </Button>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 9999,
    marginVertical: 8,
  },
  content: {
    paddingVertical: 6,
  },
  label: {
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
