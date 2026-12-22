import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { track } from '$analytics';
import { useAppStore } from '$zustand/app';
import { requestPushNotifications } from '../../../shared/notifications/push';
import { NeonButton } from '../../../components/NeonButton';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { MainStackParamList } from '../../../navigation/types';

type Navigation = NativeStackNavigationProp<
  MainStackParamList,
  'NotificationPermission'
>;

export const NotificationPermissionScreen = () => {
  const navigation = useNavigation<Navigation>();
  const showGrowl = useAppStore(state => state.showGrowl);

  const nextStep = async (choice: 'enable' | 'not_now' | 'skip') => {
    track('Notification Permission Prompt', { choice });
    if (choice === 'enable') {
      try {
        const enabled = await requestPushNotifications();
        if (!enabled) {
          showGrowl(
            'Notifications are not configured for this build yet.',
            'info',
          );
        }
      } catch {
        showGrowl(
          'Could not enable notifications. You can try again in Settings.',
          'error',
        );
      }
    }
    navigation.navigate('LocationPermission');
  };

  return (
    <ScreenWrapper style={styles.container} withSafeArea={false}>
      <View style={styles.steps}>
        <View style={styles.step} />
        <View style={styles.step} />
        <View style={styles.step} />
      </View>
      <View style={styles.phoneMock}>
        {[
          ['fire', 'oblivion // 004', 'Event dropping in 10min'],
          ['lightning-bolt', '@techno_priest', 'is LIVE NOW'],
          ['ticket-confirmation', 'waitlist update', 'Your spot is available'],
        ].map(item => (
          <View key={item[1]} style={styles.notification}>
            <View style={styles.notificationIcon}>
              <Icon name={item[0]} color="#ffafd3" size={22} />
            </View>
            <View style={styles.notificationText}>
              <Text style={styles.notificationTitle}>{item[1]}</Text>
              <Text style={styles.notificationCopy}>{item[2]}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text variant="displaySmall" style={styles.title}>
        Stay in the Loop.
      </Text>
      <Text variant="bodyLarge" style={styles.copy}>
        Get instant alerts for underground drops, live sets, and when your tribe
        is moving.
      </Text>
      <View style={styles.chips}>
        {['LIVE ALERTS', 'EVENT DROPS', 'TRIBE ACTIVITY'].map(chip => (
          <Text key={chip} style={styles.chip}>
            {chip}
          </Text>
        ))}
      </View>
      <NeonButton onPress={() => nextStep('enable')}>
        Enable Notifications
      </NeonButton>
      <NeonButton mode="outlined" onPress={() => nextStep('not_now')}>
        Not now
      </NeonButton>
      <Text onPress={() => nextStep('skip')} style={styles.enter}>
        Enter the Grid →
      </Text>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  steps: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 30,
  },
  step: {
    backgroundColor: '#cdbdff',
    borderRadius: 99,
    height: 5,
    width: 92,
  },
  phoneMock: {
    alignSelf: 'center',
    borderColor: 'rgba(205,189,255,0.22)',
    borderRadius: 44,
    borderWidth: 2,
    marginBottom: 44,
    padding: 28,
    width: 250,
  },
  notification: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 10,
    marginVertical: 8,
    padding: 14,
  },
  notificationIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,175,211,0.12)',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  notificationText: {
    flex: 1,
  },
  notificationTitle: {
    color: '#fff',
    fontWeight: '900',
  },
  notificationCopy: {
    color: '#cac3d8',
  },
  title: {
    fontWeight: '900',
    textAlign: 'center',
  },
  copy: {
    lineHeight: 30,
    marginBottom: 22,
    marginTop: 16,
    opacity: 0.75,
    textAlign: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 22,
  },
  chip: {
    borderColor: 'rgba(205,189,255,0.35)',
    borderRadius: 999,
    borderWidth: 1,
    color: '#cdbdff',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  enter: {
    color: '#cdbdff',
    fontSize: 18,
    marginTop: 24,
    textAlign: 'center',
  },
});
