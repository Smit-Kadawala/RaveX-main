import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View, Easing, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
// Diagonal distance from center to corner roughly
const MAX_DISTANCE = Math.sqrt((width / 2) ** 2 + (height / 2) ** 2) + 200;

const LASER_COUNT = 60; // 60 is a sweet spot for RN performance without reanimated

const WarpBeam = ({ index }: { index: number }) => {
  const anim = useRef(new Animated.Value(0)).current;

  const { angle, delay, duration } = useMemo(
    () => ({
      // Pre-calculate random angles for each beam so they shoot in all directions from the center
      angle: (360 / LASER_COUNT) * index + (Math.random() * 10 - 5),
      delay: Math.random() * 2000,
      duration: 800 + Math.random() * 1200,
    }),
    [index],
  );

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: duration,
          delay: delay,
          easing: Easing.in(Easing.poly(4)), // Accelerates as it gets "closer" to the camera
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 0, // Instantly reset
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [anim, delay, duration]);

  // Animate distance from center
  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, MAX_DISTANCE],
  });

  // Scale the length of the beam as it moves to simulate motion blur/perspective
  const scaleY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 4],
  });

  // Fade out slightly at the very end
  const opacity = anim.interpolate({
    inputRange: [0, 0.8, 1],
    outputRange: [0, 0.9, 0],
  });

  const colors = ['#22d3ee', '#67e8f9', '#06b6d4', '#c084fc'];
  const color = colors[index % colors.length];

  return (
    <View
      style={[styles.beamWrapper, { transform: [{ rotate: `${angle}deg` }] }]}
    >
      <Animated.View
        style={[
          styles.beam,
          {
            backgroundColor: color,
            shadowColor: color,
            opacity,
            transform: [{ translateY }, { scaleY }],
          },
        ]}
      />
    </View>
  );
};

export const LaserShow = ({ centerY = 0.5 }: { centerY?: number }) => {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={[
          styles.tunnelCenter,
          { transform: [{ translateY: (centerY - 0.5) * height }] },
        ]}
      >
        {Array.from({ length: LASER_COUNT }).map((_, i) => (
          <WarpBeam key={i} index={i} />
        ))}
      </View>
      {/* Fog/Bloom at the center vanishing point */}
      <View
        style={[styles.centerBloom, { top: centerY * height, left: width / 2 }]}
      />
      <View style={styles.vignette} />
    </View>
  );
};

const styles = StyleSheet.create({
  tunnelCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beamWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: 4,
    height: '100%', // full height to allow translation along Y
  },
  beam: {
    width: 2,
    height: 100, // base length
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
  },
  centerBloom: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 100,
    height: 100,
    marginLeft: -50,
    marginTop: -50,
    borderRadius: 50,
    backgroundColor: 'rgba(34, 211, 238, 0.15)',
    shadowColor: '#22d3ee',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 60,
    elevation: 20,
  },
  vignette: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(8, 6, 15, 0.3)',
  },
});
