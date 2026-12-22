import React, { useEffect, useRef } from 'react';
import { StyleSheet, StyleProp, ViewStyle, Animated, Easing, Pressable } from 'react-native';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intense?: boolean;
  entranceDelay?: number;
  onPress?: () => void;
  disableMountAnimation?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  style, 
  intense, 
  entranceDelay,
  onPress,
  disableMountAnimation
}) => {
  const mountAnim = useRef(new Animated.Value(disableMountAnimation ? 1 : 0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || disableMountAnimation) {
      mountAnim.setValue(1);
      return;
    }

    const animation = Animated.timing(mountAnim, {
      toValue: 1,
      duration: 320,
      delay: entranceDelay || 0,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [reducedMotion, mountAnim, entranceDelay, disableMountAnimation]);

  const handlePressIn = () => {
    if (reducedMotion || !onPress) return;
    Animated.timing(scaleAnim, {
      toValue: 0.97,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion || !onPress) return;
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const translateY = mountAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  const animatedStyle = {
    opacity: mountAnim,
    transform: [
      { translateY },
      { scale: scaleAnim }
    ],
  };

  const CardContent = (
    <Animated.View
      style={[
        styles.card,
        intense && styles.intense,
        animatedStyle,
        style,
      ]}
    >
      {children}
    </Animated.View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
        {CardContent}
      </Pressable>
    );
  }

  return CardContent;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(24,24,27,0.88)',
    borderColor: 'rgba(205,189,255,0.14)',
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  intense: {
    borderColor: 'rgba(255,64,177,0.45)',
    shadowColor: '#ff40b1',
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
});
