import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Menu } from 'react-native-paper';

import { palette, radius, spacing } from '$theme/tokens';
import Text from '../text';

export type SelectOption<T extends string | number> = { label: string; value: T };

export function Select<T extends string | number>({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
}: {
  options: SelectOption<T>[];
  value?: T;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const selected = useMemo(() => options.find(option => option.value === value), [options, value]);

  return (
    <Menu
      visible={visible}
      onDismiss={() => setVisible(false)}
      anchor={
        <Pressable disabled={disabled} onPress={() => setVisible(true)} style={[styles.trigger, disabled && styles.disabled]}>
          <Text color={selected ? palette.onSurface : palette.onSurfaceVariant}>
            {selected?.label ?? placeholder}
          </Text>
          <Text color={palette.primary}>⌄</Text>
        </Pressable>
      }>
      {options.map(option => (
        <Menu.Item
          key={String(option.value)}
          title={option.label}
          onPress={() => { onChange(option.value); setVisible(false); }}
        />
      ))}
    </Menu>
  );
}

const styles = StyleSheet.create({
  trigger: {
    alignItems: 'center', backgroundColor: palette.surfaceContainer, borderColor: palette.outlineVariant,
    borderRadius: radius.sm, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between',
    minHeight: 48, paddingHorizontal: spacing.md,
  },
  disabled: { opacity: 0.5 },
});

export default Select;
