import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { GlassCard } from '../../../components/GlassCard';
import { ScreenWrapper } from '../../../components/ScreenWrapper';

export const MaintenanceScreen = () => {
  return (
    <ScreenWrapper style={styles.container}>
      <Text variant="displayMedium" style={styles.brand}>RaveX</Text>
      <View style={styles.iconShell}>
        <Icon name="cloud-off-outline" color="#6c6878" size={76} />
      </View>
      <Text variant="displaySmall" style={styles.title}>System Offline.</Text>
      <Text variant="bodyLarge" style={styles.copy}>
        Recalibrating the grid. We are tuning the frequencies for a smoother experience.
      </Text>
      <GlassCard style={styles.panel}>
        <Text style={styles.label}>EXPECTED RECOVERY</Text>
        <Text variant="headlineLarge" style={styles.time}>23:45 UTC</Text>
        <View style={styles.progress}>
          <View style={styles.progressFill} />
        </View>
      </GlassCard>
      <View style={styles.statuses}>
        {['Auth', 'Feed', 'Passport'].map(item => (
          <Text key={item} style={styles.status}>
            <Text style={item === 'Passport' ? styles.statusCyan : styles.statusPink}>
              ●{' '}
            </Text>
            {item}
          </Text>
        ))}
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  brand: {
    color: '#d9c4ff',
    fontWeight: '900',
    textAlign: 'center',
  },
  iconShell: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(205,189,255,0.06)',
    borderRadius: 999,
    height: 136,
    justifyContent: 'center',
    marginTop: 40,
    width: 136,
  },
  title: {
    fontWeight: '900',
    textAlign: 'center',
  },
  copy: {
    lineHeight: 30,
    marginVertical: 24,
    opacity: 0.7,
    textAlign: 'center',
  },
  panel: {
    alignItems: 'center',
    padding: 28,
  },
  label: {
    color: '#cdbdff',
    fontWeight: '900',
    letterSpacing: 2,
  },
  time: {
    fontWeight: '900',
    marginTop: 8,
  },
  progress: {
    backgroundColor: '#2a2a2a',
    borderRadius: 99,
    height: 6,
    marginTop: 24,
    width: '100%',
  },
  progressFill: {
    backgroundColor: '#ffafd3',
    borderRadius: 99,
    height: 6,
    width: '66%',
  },
  statuses: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
    marginTop: 28,
  },
  status: {
    backgroundColor: '#1f1f1f',
    borderRadius: 999,
    color: '#cac3d8',
    fontWeight: '900',
    letterSpacing: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  statusCyan: {
    color: '#3cd7ff',
  },
  statusPink: {
    color: '#ffafd3',
  },
});
