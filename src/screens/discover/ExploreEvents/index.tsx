import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EventList } from '$components/explore/EventList';
import { eventCount } from '$components/explore/format';
import { ScreenHeader } from '$components/explore/ScreenHeader';
import { StateMessage } from '$components/explore/StateMessage';
import { explore } from '$components/explore/theme';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'ExploreEvents'>;

/** Every event of one artist, place or section. */
export const ExploreEventsScreen = ({ navigation, route }: Props) => (
  <SafeAreaView edges={['top']} style={styles.screen}>
    <ScreenHeader
      onBack={() => navigation.goBack()}
      title={route.params.title}
    />
    <EventList
      empty={
        <StateMessage
          icon="calendar-blank-outline"
          title="No upcoming events here"
        />
      }
      header={total =>
        total ? <Text style={styles.count}>{eventCount(total)}</Text> : null
      }
      params={route.params.params}
    />
  </SafeAreaView>
);

const styles = StyleSheet.create({
  screen: { backgroundColor: explore.background, flex: 1 },
  count: { color: explore.textMuted, fontSize: 14, marginVertical: 12 },
});
