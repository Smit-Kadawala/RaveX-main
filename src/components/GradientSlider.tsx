import React, { useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Animated,
  PanResponder,
  LayoutChangeEvent,
} from 'react-native';
import { Text } from 'react-native-paper';

interface GradientSliderProps {
  label: string;
  leftLabel: string;
  rightLabel: string;
  value: number; // 0–1
  onValueChange: (value: number) => void;
}

const THUMB_SIZE = 28;
const TRACK_HEIGHT = 6;
const GRADIENT_SEGMENTS = 20;

const clamp = (val: number, min: number, max: number) =>
  Math.min(Math.max(val, min), max);

// Pre-compute gradient colors once
const GRADIENT_COLORS = Array.from({ length: GRADIENT_SEGMENTS }, (_, i) => {
  const ratio = i / (GRADIENT_SEGMENTS - 1);
  const r = Math.round(123 + (60 - 123) * ratio);
  const g = Math.round(77 + (215 - 77) * ratio);
  return `rgb(${r}, ${g}, 255)`;
});

export const GradientSlider: React.FC<GradientSliderProps> = ({
  label,
  leftLabel,
  rightLabel,
  value,
  onValueChange,
}) => {
  const trackLayout = useRef({ width: 0, pageX: 0 });
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Keep latest callback in a ref so PanResponder always calls the current one
  const onChangeRef = useRef(onValueChange);
  onChangeRef.current = onValueChange;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: evt => {
          const { width, pageX } = trackLayout.current;
          if (width === 0) return;
          const newVal = clamp((evt.nativeEvent.pageX - pageX) / width, 0, 1);
          onChangeRef.current(newVal);

          Animated.spring(scaleAnim, {
            toValue: 1.3,
            tension: 300,
            friction: 15,
            useNativeDriver: true,
          }).start();
        },

        onPanResponderMove: evt => {
          const { width, pageX } = trackLayout.current;
          if (width === 0) return;
          const newVal = clamp((evt.nativeEvent.pageX - pageX) / width, 0, 1);
          onChangeRef.current(newVal);
        },

        onPanResponderRelease: () => {
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 300,
            friction: 15,
            useNativeDriver: true,
          }).start();
        },
      }),
    [scaleAnim],
  );

  const onTrackLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    trackLayout.current.width = width;

    // Measure absolute X for pageX-based gesture calculations
    (event.target as any)?.measureInWindow?.((x: number) => {
      trackLayout.current.pageX = x;
    });
  };

  const w = trackLayout.current.width;
  const fillWidth = w > 0 ? value * w : 0;
  const thumbLeft = w > 0 ? value * w - THUMB_SIZE / 2 : -THUMB_SIZE / 2;

  return (
    <View style={styles.container}>
      <View style={styles.labelRowTop}>
        <Text variant="titleSmall" style={styles.label}>
          {label}
        </Text>
        <Text
          accessibilityLabel={`${label}: ${Math.round(value * 100)} percent`}
          style={styles.percentage}
        >
          {Math.round(value * 100)}%
        </Text>
      </View>

      <View
        style={styles.touchArea}
        onLayout={onTrackLayout}
        {...panResponder.panHandlers}
      >
        {/* Background track */}
        <View style={styles.track} />

        {/* Filled gradient track */}
        <View style={[styles.filledTrack, { width: fillWidth }]}>
          <View style={styles.gradientRow}>
            {GRADIENT_COLORS.map((color, i) => (
              <View key={i} style={{ flex: 1, backgroundColor: color }} />
            ))}
          </View>
        </View>

        {/* Thumb */}
        <Animated.View
          style={[
            styles.thumb,
            {
              left: thumbLeft,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.thumbInner} />
        </Animated.View>
      </View>

      <View style={styles.labelRow}>
        <Text style={styles.rangeLabel}>{leftLabel}</Text>
        <Text style={styles.rangeLabel}>{rightLabel}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  label: {
    color: '#ffffff',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  labelRowTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  percentage: {
    color: '#cdbdff',
    fontSize: 13,
    fontWeight: '700',
  },
  touchArea: {
    height: THUMB_SIZE + 16,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    backgroundColor: '#2A2A2A',
    borderRadius: TRACK_HEIGHT / 2,
    height: TRACK_HEIGHT,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  filledTrack: {
    borderRadius: TRACK_HEIGHT / 2,
    height: TRACK_HEIGHT,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
  },
  gradientRow: {
    flex: 1,
    flexDirection: 'row',
  },
  thumb: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: THUMB_SIZE / 2,
    height: THUMB_SIZE,
    justifyContent: 'center',
    position: 'absolute',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 10,
    elevation: 8,
    width: THUMB_SIZE,
  },
  thumbInner: {
    backgroundColor: 'rgba(123,77,255,0.2)',
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  rangeLabel: {
    color: '#9ca3af',
    fontSize: 12,
    letterSpacing: 0.2,
  },
});
