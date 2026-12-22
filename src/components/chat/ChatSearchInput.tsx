import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
};

export const ChatSearchInput = ({
  value,
  onChangeText,
  placeholder,
  autoFocus,
}: Props) => (
  <View style={styles.container}>
    <MaterialCommunityIcons name="magnify" size={20} color="#948EA1" />
    <TextInput
      autoFocus={autoFocus}
      placeholder={placeholder}
      placeholderTextColor="#948EA1"
      selectionColor="#CDBDFF"
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#1C1B1B',
    borderColor: '#494456',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    height: 44,
    paddingHorizontal: 12,
  },
  input: {
    color: '#E5E2E1',
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    paddingVertical: 0,
  },
});
