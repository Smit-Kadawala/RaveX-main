import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { explore } from './theme';

export const Chip = ({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: active }}
    hitSlop={4}
    onPress={onPress}
    style={[styles.chip, active && styles.active]}
  >
    <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  chip: {
    backgroundColor: explore.surface,
    borderColor: explore.outline,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 16,
  },
  active: { backgroundColor: explore.pink, borderColor: explore.pink },
  text: { color: explore.textBody, fontSize: 14, fontWeight: '600' },
  activeText: { color: explore.onPink, fontWeight: '800' },
});
