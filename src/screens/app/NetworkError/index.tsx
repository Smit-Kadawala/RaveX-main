import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { NeonButton } from '../../../components/NeonButton';
import { ScreenWrapper } from '../../../components/ScreenWrapper';

export const NetworkErrorScreen = () => {
  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.body}>
        <View style={styles.iconShell}>
          <Icon name="wifi-off" color="#ffb4ab" size={72} />
        </View>
        <Text variant="displaySmall" style={styles.title}>Signal Lost.</Text>
        <Text variant="bodyLarge" style={styles.copy}>
          Check your connection and try again.
        </Text>
        <Text style={styles.code}>ERR_NETWORK_OFFLINE</Text>
        <NeonButton onPress={() => {}}>Retry Connection</NeonButton>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    padding: 36,
  },
  iconShell: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,180,171,0.08)',
    borderRadius: 999,
    height: 130,
    justifyContent: 'center',
    marginBottom: 28,
    width: 130,
  },
  title: {
    fontWeight: '900',
    textAlign: 'center',
  },
  copy: {
    lineHeight: 30,
    marginTop: 12,
    opacity: 0.72,
    textAlign: 'center',
  },
  code: {
    alignSelf: 'center',
    backgroundColor: '#93000a',
    borderRadius: 999,
    color: '#fff',
    fontWeight: '900',
    letterSpacing: 2,
    marginVertical: 36,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});
