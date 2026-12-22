import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';
import { getPassport } from '../../../shared/api/passport/mock';

export const PassportEventDetailsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const route =
    useRoute<RouteProp<MainStackParamList, 'PassportEventDetails'>>();
  const [event, setEvent] = useState<
    Awaited<ReturnType<typeof getPassport>>['data']['events'][number] | null
  >(null);
  useEffect(() => {
    getPassport().then(result =>
      setEvent(
        result.data.events.find(item => item.id === route.params.eventId) ??
          null,
      ),
    );
  }, [route.params.eventId]);
  if (!event) return <View style={styles.screen} />;
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
        <View style={styles.hero}>
          <Image
            source={event.image}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <View style={styles.overlay} />
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.icon, { top: insets.top + 6 }]}
          >
            <Icon name="chevron-left" size={25} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('SharePassport')}
            style={[styles.icon, styles.share, { top: insets.top + 6 }]}
          >
            <Icon name="share-variant-outline" size={21} color="#fff" />
          </TouchableOpacity>
          <View style={styles.heroCopy}>
            <Text style={styles.title}>{event.title}</Text>
            <Text style={styles.subtitle}>{event.subtitle}</Text>
            <Text style={styles.body}>▣ {event.date}</Text>
            <Text style={styles.body}>⌖ {event.city}</Text>
          </View>
        </View>
        <View style={styles.tabs}>
          <Text style={styles.active}>About</Text>
          <Text style={styles.tab}>Lineup</Text>
          <Text style={styles.tab}>Gallery</Text>
          <Text style={styles.tab}>Travel</Text>
        </View>
        <Text style={styles.description}>{event.description}</Text>
        <View style={styles.stats}>
          <Info icon="calendar" value={`${event.days} Days`} />
          <Info icon="account-group" value={`${event.attendees} Attendees`} />
          <Info icon="music-note" value={`${event.stages} Stages`} />
        </View>
        <TouchableOpacity
          style={styles.action}
          onPress={() =>
            navigation.navigate('StampDetails', { stampId: event.id })
          }
        >
          <Text style={styles.buttonText}>View My Stamp</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};
const Info = ({ icon, value }: { icon: string; value: string }) => (
  <View style={styles.info}>
    <Icon name={icon} size={18} color="#D2BCFF" />
    <Text style={styles.body}>{value}</Text>
  </View>
);
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080D' },
  hero: { height: 335, justifyContent: 'flex-end' },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,.36)',
  },
  icon: {
    position: 'absolute',
    left: 14,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  share: { left: undefined, right: 14 },
  heroCopy: { padding: 20, paddingBottom: 17 },
  title: { color: '#fff', fontSize: 24, fontWeight: '800' },
  subtitle: { color: '#fff', fontSize: 14, marginTop: 3, marginBottom: 12 },
  body: { color: '#E2E3EF', fontSize: 12, marginTop: 5 },
  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#121725',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  active: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    borderBottomWidth: 2,
    borderBottomColor: '#920DFF',
  },
  tab: { color: '#BFC2E4', fontSize: 12 },
  description: { color: '#D3D5E3', fontSize: 14, lineHeight: 21, margin: 20 },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 18,
  },
  info: {
    alignItems: 'center',
    backgroundColor: '#101522',
    borderRadius: 10,
    padding: 10,
    minWidth: 85,
  },
  action: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#7810E5',
    padding: 14,
    borderRadius: 24,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
