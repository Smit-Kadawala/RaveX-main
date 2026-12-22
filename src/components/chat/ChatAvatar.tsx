import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ChatPerson } from './types';

type Props = {
  person: Pick<ChatPerson, 'avatar' | 'accent' | 'isGroup'>;
  size?: number;
};

export const ChatAvatar = ({ person, size = 48 }: Props) => {
  const borderRadius = size / 2;
  if (person.avatar) {
    return (
      <Image
        source={person.avatar}
        style={{ width: size, height: size, borderRadius }}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: `${person.accent ?? '#7B4DFF'}33`,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={person.isGroup ? 'account-group' : 'account'}
        size={size * 0.47}
        color={person.accent ?? '#CDBDFF'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
});
