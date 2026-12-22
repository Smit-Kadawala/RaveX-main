import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type Props = {
  icon: string;
  label: string;
  danger?: boolean;
  visible?: boolean;
  onPress?: () => void;
};

export const SheetAction = ({
  icon,
  label,
  danger,
  visible = true,
  onPress,
}: Props) =>
  visible ? (
    <TouchableOpacity onPress={onPress} style={styles.sheetAction}>
      <MaterialCommunityIcons
        color={danger ? '#FF625B' : '#E5E2E1'}
        name={icon}
        size={20}
      />
      <Text style={[styles.sheetLabel, danger && styles.danger]}>{label}</Text>
    </TouchableOpacity>
  ) : null;

const styles = StyleSheet.create({
  sheetAction: {
    alignItems: 'center',
    borderBottomColor: '#24232B',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 15,
    paddingHorizontal: 9,
    paddingVertical: 15,
  },
  sheetLabel: { color: '#E5E2E1', fontSize: 15, fontWeight: '700' },
  danger: { color: '#FF625B' },
});
