import React from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';
import { usePassport, type PassportStamp } from '$api';
import { countryFlag, countryName } from '$constants';
import { PostageStamp, STAMP_TILTS } from '$components/passport/PostageStamp';
import { events } from '../../../data/ravex';

/** How many stamps the row shows; the rest are under View All. */
const ROW_STAMPS = 10;

const longDate = (stamp: PassportStamp) => {
  const options = { day: 'numeric', month: 'short', year: 'numeric' } as const;
  const value = stamp.starts_at ?? stamp.checked_in_at;
  try {
    return new Date(value).toLocaleDateString('en-GB', {
      ...options,
      timeZone: stamp.timezone || undefined,
    });
  } catch {
    return new Date(value).toLocaleDateString('en-GB', options);
  }
};

const placeLine = (stamp: PassportStamp) =>
  [
    stamp.city,
    stamp.country
      ? `${countryFlag(stamp.country)} ${countryName(stamp.country)}`
      : '',
  ]
    .filter(Boolean)
    .join(', ');

/**
 * The user's passport: their latest stamp, a row of postage stamps (one per
 * event they checked in to) and how many events, cities and countries.
 */
export const PassportScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const passport = usePassport();
  const stamps = passport.data?.stamps ?? [];
  const stats = passport.data?.stats ?? { events: 0, cities: 0, countries: 0 };
  const latest = stamps[0];

  const openEvent = (stamp: PassportStamp) =>
    navigation.navigate('AnnouncementDetails', {
      announcementId: stamp.event_id,
    });

  const statsCard = (
    <View style={styles.stats}>
      <Stat value={stats.events} label="Events" />
      <Stat value={stats.cities} label="Cities" />
      <Stat value={stats.countries} label="Countries" />
    </View>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl
            refreshing={passport.isRefetching}
            onRefresh={() => void passport.refetch()}
            tintColor="#CDBDFF"
          />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
          >
            <Icon name="chevron-left" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.brand}>
            <Text style={styles.brandTitle}>
              Rave<Text style={styles.brandAccent}>X</Text> Passport
            </Text>
            <Text style={styles.tagline}>
              Your journey. Your stamps. Your story.
            </Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {passport.isLoading ? (
          <ActivityIndicator color="#CDBDFF" style={styles.loading} />
        ) : passport.isError && !passport.data ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Couldn’t load your passport</Text>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.exploreButton}
              onPress={() => void passport.refetch()}
            >
              <Text style={styles.buttonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : !latest ? (
          <>
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Icon name="passport" size={40} color="#CDBDFF" />
              </View>
              <Text style={styles.emptyTitle}>Your passport is empty</Text>
              <Text style={styles.emptyBody}>
                Open an event in Explore while you’re there and tap Check in to
                collect its stamp.
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.exploreButton}
                onPress={() =>
                  navigation.popTo('Tabs', { screen: 'DiscoverTab' })
                }
              >
                <Icon name="compass-outline" size={18} color="#fff" />
                <Text style={styles.buttonText}>Explore events</Text>
              </TouchableOpacity>
            </View>
            {statsCard}
          </>
        ) : (
          <>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              onPress={() => openEvent(latest)}
              style={styles.hero}
            >
              <Image
                source={
                  latest.image_url ? { uri: latest.image_url } : events[0].image
                }
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
              <View style={styles.shade} />
              <Text style={styles.eyebrow}>LATEST STAMP</Text>
              <Text numberOfLines={2} style={styles.heroTitle}>
                {latest.title}
              </Text>
              <Text numberOfLines={1} style={styles.light}>
                {[longDate(latest), placeLine(latest)]
                  .filter(Boolean)
                  .join(' • ')}
              </Text>
              <View style={styles.heroButton}>
                <Text style={styles.buttonText}>View Event →</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>My Stamps</Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  hitSlop={10}
                  onPress={() => navigation.navigate('AllStamps')}
                >
                  <Text style={styles.action}>View All ›</Text>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.row}
              >
                {stamps.slice(0, ROW_STAMPS).map((stamp, index) => (
                  <PostageStamp
                    key={stamp.event_id}
                    onPress={() => openEvent(stamp)}
                    stamp={stamp}
                    tilt={STAMP_TILTS[index % STAMP_TILTS.length]}
                  />
                ))}
              </ScrollView>
            </View>

            {statsCard}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const Stat = ({ value, label }: { value: number; label: string }) => (
  <View style={styles.stat}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.muted}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerSpacer: { width: 28 },
  brand: { alignItems: 'center' },
  brandTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  brandAccent: { color: '#9514FF' },
  tagline: { color: '#BFC2E4', fontSize: 11 },
  loading: { marginTop: 40 },
  hero: {
    height: 172,
    marginHorizontal: 18,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'center',
    padding: 18,
    gap: 5,
    backgroundColor: '#1C1630',
  },
  shade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(5,5,15,.57)',
  },
  eyebrow: {
    color: '#D27BFF',
    fontWeight: '800',
    letterSpacing: 1,
    fontSize: 10,
  },
  heroTitle: { color: '#fff', fontSize: 21, fontWeight: '800' },
  light: { color: '#fff', fontSize: 12 },
  heroButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#7913E8',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginTop: 3,
  },
  section: { marginTop: 24 },
  sectionHeader: {
    marginHorizontal: 20,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  action: { color: '#BF51FF', fontSize: 12 },
  // Room above and below for the tilted stamps and their shadows.
  row: { paddingHorizontal: 20, paddingVertical: 10, gap: 16 },
  empty: {
    alignItems: 'center',
    marginHorizontal: 18,
    marginTop: 12,
    paddingHorizontal: 22,
    paddingVertical: 30,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#29243B',
    backgroundColor: '#0D111B',
  },
  emptyIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(149,20,255,0.14)',
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
  },
  emptyBody: {
    color: '#A6ACC1',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7310DF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 20,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  muted: { color: '#A6ACC1', fontSize: 11, marginTop: 3 },
  stats: {
    marginHorizontal: 18,
    marginTop: 20,
    backgroundColor: '#0D111B',
    borderColor: '#29243B',
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 13,
  },
  stat: { alignItems: 'center' },
  statValue: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
