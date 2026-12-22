import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';
import { usePassport } from '$api';
import {
  PostageStamp,
  STAMP_TILTS,
  stampYear,
} from '$components/passport/PostageStamp';

const SIDE = 24;
const GAP = 22;

/** Every stamp in the passport, two per row, filterable by year. */
export const AllStampsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { width } = useWindowDimensions();
  const passport = usePassport();
  const [year, setYear] = useState('All');

  const stamps = useMemo(() => passport.data?.stamps ?? [], [passport.data]);
  const years = useMemo(
    () => [
      'All',
      ...Array.from(new Set(stamps.map(stampYear))).sort((a, b) =>
        b.localeCompare(a),
      ),
    ],
    [stamps],
  );
  const visible =
    year === 'All' ? stamps : stamps.filter(s => stampYear(s) === year);
  const stampWidth = Math.floor((width - SIDE * 2 - GAP) / 2);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityLabel="Back"
          accessibilityRole="button"
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={28} color="#FCF6FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Stamps</Text>
        <View style={styles.backButton} />
      </View>

      {years.length > 2 ? (
        <View style={styles.filtersContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {years.map(item => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ selected: year === item }}
                key={item}
                style={[
                  styles.filterPill,
                  year === item && styles.filterPillActive,
                ]}
                onPress={() => setYear(item)}
              >
                <Text
                  style={[
                    styles.filterText,
                    year === item && styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {passport.isLoading ? (
        <ActivityIndicator color="#CDBDFF" style={styles.loading} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={item => item.event_id}
          numColumns={2}
          columnWrapperStyle={styles.columns}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 32 },
          ]}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {passport.isError
                ? 'Couldn’t load your stamps.'
                : 'No stamps yet. Check in at an event to collect one.'}
            </Text>
          }
          renderItem={({ item, index }) => (
            <View style={styles.cell}>
              <PostageStamp
                onPress={() =>
                  navigation.navigate('AnnouncementDetails', {
                    announcementId: item.event_id,
                  })
                }
                stamp={item}
                tilt={STAMP_TILTS[index % STAMP_TILTS.length] * 0.75}
                width={stampWidth}
              />
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  filtersContainer: {
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  filtersScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 12,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  filterPillActive: {
    backgroundColor: 'rgba(113, 70, 239, 0.2)',
    borderColor: '#7146EF',
  },
  filterText: { color: '#BFC2E4', fontSize: 14, fontWeight: '600' },
  filterTextActive: { color: '#FCF6FF', fontWeight: '800' },
  loading: { marginTop: 40 },
  content: { paddingHorizontal: SIDE, paddingTop: 24 },
  columns: { gap: GAP },
  cell: { marginBottom: 26 },
  empty: {
    color: '#A6ACC1',
    fontSize: 14,
    marginTop: 40,
    textAlign: 'center',
  },
});
