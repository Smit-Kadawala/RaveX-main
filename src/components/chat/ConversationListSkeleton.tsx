import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';

type Props = { count?: number; compact?: boolean };

export const ConversationListSkeleton = ({
  count = 6,
  compact = false,
}: Props) => {
  const reducedMotion = useReducedMotion();
  const opacity = useRef(new Animated.Value(0.58)).current;

  useEffect(() => {
    if (reducedMotion) {
      opacity.stopAnimation();
      opacity.setValue(1);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(opacity, {
        toValue: 0.92,
        duration: 780,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      { resetBeforeIteration: true },
    );
    opacity.setValue(0.58);
    animation.start();
    return () => animation.stop();
  }, [reducedMotion, opacity]);

  return (
    <Animated.View
      accessibilityLabel="Loading conversations"
      accessibilityRole="progressbar"
      style={[styles.list, compact && styles.compactList, { opacity }]}
    >
      {Array.from({ length: count }, (_, row) => (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          key={row}
          style={[styles.row, compact && styles.compactRow]}
        >
          <View style={styles.avatar} />
          <View style={styles.copy}>
            <View style={styles.titleRow}>
              <View style={[styles.bar, styles.name]} />
              <View style={[styles.bar, styles.time]} />
            </View>
            <View style={styles.previewRow}>
              <View style={[styles.bar, styles.preview]} />
              <View style={styles.unreadDot} />
            </View>
          </View>
        </View>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  list: { flex: 1, overflow: 'hidden', paddingTop: 5 },
  compactList: { flex: 0 },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 74,
    paddingHorizontal: 20,
  },
  compactRow: { minHeight: 60 },
  avatar: {
    backgroundColor: 'rgba(205,189,255,0.16)',
    borderColor: 'rgba(205,189,255,0.08)',
    borderRadius: 25,
    borderWidth: 1,
    height: 50,
    width: 50,
  },
  copy: { flex: 1, gap: 9, marginLeft: 12 },
  titleRow: { alignItems: 'center', flexDirection: 'row' },
  bar: { backgroundColor: 'rgba(205,189,255,0.15)', borderRadius: 5 },
  name: { height: 11, width: '43%' },
  time: { height: 8, marginLeft: 'auto', width: 34 },
  previewRow: { alignItems: 'center', flexDirection: 'row' },
  preview: { height: 9, width: '65%' },
  unreadDot: {
    backgroundColor: 'rgba(60,215,255,0.2)',
    borderRadius: 5,
    height: 8,
    marginLeft: 'auto',
    width: 8,
  },
});
