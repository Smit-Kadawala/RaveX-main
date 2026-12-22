import React from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import {
  useExploreEvents,
  useExploreFilterOptions,
  type ExploreEventParams,
} from '$api';
import { track } from '$analytics';
import { Chip } from '$components/explore/Chip';
import { EventHeroCard } from '$components/explore/EventCards';
import { EventList, useOpenEvent } from '$components/explore/EventList';
import { eventTypeLabel, locationLabel } from '$components/explore/format';
import { IconButton } from '$components/explore/ScreenHeader';
import { StateMessage } from '$components/explore/StateMessage';
import { explore } from '$components/explore/theme';
import {
  hiddenFilterCount,
  toEventParams,
  useExploreStore,
} from '$zustand/explore';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import {
  SidewaysScroller,
  SwipeContainer,
} from '../../../components/SwipeContainer';
import type { MainStackParamList } from '../../../navigation/types';

const PICKS = 6;

export const DiscoverHubScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { applied, nearRadius, setApplied, startDraft, reset } =
    useExploreStore();
  const options = useExploreFilterOptions();
  const params = toEventParams(applied, nearRadius);
  const near = applied.location.kind === 'near';
  const forYou = applied.type === '';
  const picks = useExploreEvents(
    { ...params, sort: 'for_you' },
    { limit: PICKS, enabled: forYou },
  );
  const personalized = forYou && Boolean(picks.data?.pages[0]?.personalized);
  const hidden = hiddenFilterCount(applied);
  const filtered =
    hidden > 0 || !forYou || applied.location.kind !== 'worldwide';

  const heading = !forYou
    ? `${eventTypeLabel(applied.type)} events`
    : near
      ? 'Closest to you'
      : 'All events';

  const header = (total: number | undefined) => (
    <View>
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={styles.title}>
            Explore
          </Text>
          <Text style={styles.subtitle}>Discover your next experience</Text>
        </View>
        <IconButton
          icon="bell-outline"
          label="Notifications"
          onPress={() => navigation.navigate('Notifications')}
        />
      </View>

      <View style={styles.searchRow}>
        <Pressable
          accessibilityLabel="Search events, artists, genres and cities"
          accessibilityRole="button"
          onPress={() => navigation.navigate('ExploreSearch')}
          style={styles.search}
        >
          <Icon color={explore.text} name="magnify" size={23} />
          <Text numberOfLines={1} style={styles.searchText}>
            Events, artists, genres, cities…
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel={hidden ? `Filters, ${hidden} on` : 'Filters'}
          accessibilityRole="button"
          onPress={() => {
            startDraft();
            navigation.navigate('ExploreFilters');
          }}
          style={[styles.filterButton, hidden > 0 && styles.filterButtonOn]}
        >
          <Icon color={explore.text} name="tune-variant" size={22} />
        </Pressable>
      </View>

      <View style={styles.locationRow}>
        <Pressable
          accessibilityLabel={`Location: ${locationLabel(applied.location)}. Change`}
          accessibilityRole="button"
          onPress={() =>
            navigation.navigate('ChooseLocation', { target: 'applied' })
          }
          style={styles.location}
        >
          <Icon
            color={explore.text}
            name={near ? 'navigation-variant-outline' : 'web'}
            size={20}
          />
          <Text numberOfLines={1} style={styles.locationText}>
            {locationLabel(applied.location)}
          </Text>
          <Icon color={explore.text} name="chevron-down" size={20} />
        </Pressable>
        {personalized ? (
          <View style={styles.personalized}>
            <Icon color={explore.pinkText} name="creation" size={16} />
            <Text style={styles.personalizedText}>Personalized for you</Text>
          </View>
        ) : null}
      </View>

      <SidewaysScroller>
        <ScrollView
          contentContainerStyle={styles.chips}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
        >
          <Chip
            active={forYou}
            label="For You"
            onPress={() => setApplied({ type: '' })}
          />
          {(options.data?.types ?? []).map(({ key }) => (
            <Chip
              active={applied.type === key}
              key={key}
              label={eventTypeLabel(key)}
              onPress={() => {
                track('Announcements Filtered', { type: key });
                setApplied({ type: key });
              }}
            />
          ))}
        </ScrollView>
      </SidewaysScroller>

      {/* A new filter starts again from the first card. */}
      {forYou ? (
        <Picks key={JSON.stringify(params)} params={params} query={picks} />
      ) : null}

      <View style={styles.headingRow}>
        <Text accessibilityRole="header" style={styles.heading}>
          {heading}
        </Text>
        {total ? (
          <Text style={styles.total}>{total.toLocaleString()}</Text>
        ) : null}
      </View>
    </View>
  );

  return (
    <SwipeContainer>
      <ScreenWrapper>
        <EventList
          bottomInset={118}
          empty={
            filtered ? (
              <StateMessage
                action="Show all events"
                icon="calendar-search"
                onAction={reset}
                text={
                  near
                    ? `Nothing matches within ${nearRadius} km of you.`
                    : 'Try another place, date or type of event.'
                }
                title="No events match"
              />
            ) : (
              <StateMessage
                icon="calendar-blank-outline"
                text="New events will show up here."
                title="No upcoming events yet"
              />
            )
          }
          header={header}
          onRefresh={() =>
            Promise.all([options.refetch(), forYou ? picks.refetch() : null])
          }
          params={near ? { ...params, sort: 'nearby' } : params}
        />
      </ScreenWrapper>
    </SwipeContainer>
  );
};

function Picks({
  query,
  params,
}: {
  query: ReturnType<typeof useExploreEvents>;
  params: ExploreEventParams;
}) {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const openEvent = useOpenEvent();
  const { width } = useWindowDimensions();
  const [page, setPage] = React.useState(0);
  const cardWidth = Math.min(width - 56, 420);
  const step = cardWidth + 12;
  const first = query.data?.pages[0];
  const items = first?.items ?? [];
  // Hold the space while loading, so the list below does not jump.
  if (query.isLoading) return <View style={styles.picksLoading} />;
  // The list below already shows empty and error states.
  if (!items.length) return null;
  // Without known taste these are simply the next events, so say that.
  const title = first?.personalized ? 'Picked for you' : 'Up next';

  return (
    <View>
      <View style={styles.headingRow}>
        <Text accessibilityRole="header" style={styles.heading}>
          {title}
        </Text>
        <Pressable
          accessibilityLabel={`See all, ${title}`}
          accessibilityRole="button"
          hitSlop={12}
          onPress={() =>
            navigation.navigate('ExploreEvents', {
              title,
              params: { ...params, sort: 'for_you' },
            })
          }
          style={styles.seeAll}
        >
          <Text style={styles.seeAllText}>See all</Text>
          <Icon color={explore.pinkText} name="arrow-right" size={16} />
        </Pressable>
      </View>
      <SidewaysScroller>
        <FlatList
          contentContainerStyle={styles.picks}
          data={items}
          decelerationRate="fast"
          horizontal
          keyExtractor={item => item.id}
          onScroll={({ nativeEvent }) =>
            setPage(Math.round(nativeEvent.contentOffset.x / step))
          }
          renderItem={({ item }) => (
            <EventHeroCard
              event={item}
              onPress={() => openEvent(item.id)}
              width={cardWidth}
            />
          )}
          scrollEventThrottle={32}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          style={styles.bleed}
        />
      </SidewaysScroller>
      {items.length > 1 ? (
        <View accessible={false} style={styles.dots}>
          {items.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.dot,
                index === Math.min(page, items.length - 1) && styles.dotActive,
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  titleRow: { alignItems: 'center', flexDirection: 'row', paddingTop: 8 },
  title: {
    color: explore.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: { color: explore.textMuted, fontSize: 15, marginTop: 2 },
  searchRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  search: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.outline,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
  },
  searchText: { color: explore.textMuted, flex: 1, fontSize: 15 },
  filterButton: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.outline,
    borderRadius: 16,
    borderWidth: 1,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  filterButtonOn: { backgroundColor: explore.pink, borderColor: explore.pink },
  locationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 6,
  },
  location: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 7,
    minHeight: 44,
  },
  locationText: {
    color: explore.text,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  personalized: { alignItems: 'center', flexDirection: 'row', gap: 5 },
  personalizedText: {
    color: explore.pinkText,
    fontSize: 13,
    fontWeight: '600',
  },
  // Rows that scroll sideways reach the screen edges.
  bleed: { marginHorizontal: -18 },
  chips: { gap: 9, paddingHorizontal: 18, paddingVertical: 6 },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 20,
  },
  heading: { color: explore.text, fontSize: 19, fontWeight: '800' },
  total: { color: explore.textMuted, fontSize: 14, fontWeight: '600' },
  seeAll: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  seeAllText: { color: explore.pinkText, fontSize: 14, fontWeight: '700' },
  // Heading, card and dots.
  picksLoading: { height: 323 },
  picks: { gap: 12, paddingHorizontal: 18 },
  dots: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 12,
  },
  dot: {
    backgroundColor: explore.outline,
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  dotActive: { backgroundColor: explore.pink, width: 16 },
});
