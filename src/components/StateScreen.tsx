import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { NeonButton } from './NeonButton';
import { ScreenWrapper } from './ScreenWrapper';

type StateScreenProps = {
  eyebrow?: string;
  title: string;
  copy: string;
  action?: string;
  iconName?: string;
  onAction?: () => void;
};

export function StateScreen({
  action,
  copy,
  eyebrow,
  iconName = 'rhombus-outline',
  onAction,
  title,
}: StateScreenProps) {
  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.body}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <View style={styles.iconShell}>
          <Icon name={iconName} color="#ffafd3" size={58} />
        </View>
        <Text variant="displaySmall" style={styles.title}>
          {title}
        </Text>
        <Text variant="bodyLarge" style={styles.copy}>
          {copy}
        </Text>
        {action ? (
          <NeonButton onPress={onAction ?? (() => {})}>{action}</NeonButton>
        ) : null}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
  },
  eyebrow: {
    color: '#cdbdff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 28,
    textAlign: 'center',
  },
  iconShell: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,175,211,0.08)',
    borderColor: 'rgba(255,175,211,0.2)',
    borderRadius: 999,
    borderWidth: 1,
    height: 104,
    justifyContent: 'center',
    marginBottom: 30,
    shadowColor: '#ff40b1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 22,
    width: 104,
  },
  title: {
    fontWeight: '900',
    textAlign: 'center',
  },
  copy: {
    color: '#cac3d8',
    lineHeight: 30,
    marginBottom: 28,
    marginTop: 14,
    textAlign: 'center',
  },
});
