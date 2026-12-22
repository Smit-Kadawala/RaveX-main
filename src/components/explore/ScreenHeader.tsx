import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { explore } from './theme';

export const IconButton = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityLabel={label}
    accessibilityRole="button"
    onPress={onPress}
    style={styles.button}
  >
    <Icon color={explore.text} name={icon} size={25} />
  </Pressable>
);

export const ScreenHeader = ({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) => (
  <View style={styles.header}>
    <IconButton icon="arrow-left" label="Back" onPress={onBack} />
    <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
      {title}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  button: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  title: {
    color: explore.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    paddingRight: 12,
  },
});
