import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import {
  useExploreEvents,
  useExploreSearch,
  type ArtistResult,
  type PlaceResult,
} from '$api';
import { track } from '$analytics';
import { countryName } from '$constants';
import { EventRow } from '$components/explore/EventCards';
import { EventList, useOpenEvent } from '$components/explore/EventList';
import { eventCount } from '$components/explore/format';
import { IconButton } from '$components/explore/ScreenHeader';
import {
  LoadError,
  Loading,
  StateMessage,
} from '$components/explore/StateMessage';
import { explore } from '$components/explore/theme';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'ExploreSearch'>;

const TABS = ['All', 'Events', 'Artists', 'Places'] as const;
type Tab = (typeof TABS)[number];
const PREVIEW = 3;

export const ExploreSearchScreen = ({ navigation }: Props) => {
  const openEvent = useOpenEvent();
  const [text, setText] = useState('');
  const [tab, setTab] = useState<Tab>('All');
  const q = useDebouncedValue(text.trim()).slice(0, 60);
  const active = q.length > 0;
  const events = useExploreEvents({ q }, { enabled: active });
  const search = useExploreSearch(q);
  const total = events.data?.pages[0]?.total;

  useEffect(() => {
    if (q.length >= 2 && total !== undefined)
      track('Announcements Searched', { query: q, result_count: total });
  }, [q, total]);

  const openArtist = ({ name }: ArtistResult) =>
    navigation.navigate('ExploreEvents', {
      title: name,
      params: { artist: name },
    });
  const openPlace = (place: PlaceResult) =>
    navigation.navigate('ExploreEvents', {
      title: place.name,
      params: {
        country: place.country || undefined,
        city: place.kind === 'city' ? place.name : place.city || undefined,
        venue: place.kind === 'venue' ? place.name : undefined,
      },
    });

  const nothing = (
    <StateMessage
      icon="magnify-close"
      text="Check the spelling, or try an artist, city or genre."
      title={`No results for “${q}”`}
    />
  );
  const artists = search.data?.artists ?? [];
  const places = search.data?.places ?? [];
  const firstEvents = events.data?.pages[0]?.items ?? [];
  const retry = () => {
    void events.refetch();
    void search.refetch();
  };

  const body = () => {
    if (!active)
      return (
        <StateMessage
          icon="magnify"
          text="Find events by name, artist, genre, venue or city."
          title="What are you looking for?"
        />
      );
    if (tab === 'Events')
      return (
        <EventList
          empty={nothing}
          header={count =>
            count ? (
              <Text style={styles.count}>{eventCount(count)} found</Text>
            ) : null
          }
          params={{ q }}
        />
      );
    if (search.isLoading || (tab === 'All' && events.isLoading))
      return <Loading />;
    if (search.isError || (tab === 'All' && events.isError))
      return <LoadError onRetry={retry} />;

    const showArtists = tab !== 'Places' && artists.length > 0;
    const showPlaces = tab !== 'Artists' && places.length > 0;
    const showEvents = tab === 'All' && firstEvents.length > 0;
    if (!showArtists && !showPlaces && !showEvents) return nothing;
    const some = <T,>(list: T[]) =>
      tab === 'All' ? list.slice(0, PREVIEW) : list;
    return (
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        {showArtists ? (
          <Group
            more={tab === 'All' && artists.length > PREVIEW}
            onMore={() => setTab('Artists')}
            title="Artists"
          >
            {some(artists).map(artist => (
              <ResultRow
                detail={eventCount(artist.event_count)}
                icon="account-music-outline"
                image={artist.image_url}
                key={artist.name}
                onPress={() => openArtist(artist)}
                title={artist.name}
              />
            ))}
          </Group>
        ) : null}
        {showPlaces ? (
          <Group
            more={tab === 'All' && places.length > PREVIEW}
            onMore={() => setTab('Places')}
            title="Places"
          >
            {some(places).map(place => (
              <ResultRow
                detail={[
                  place.kind === 'venue'
                    ? place.city
                    : countryName(place.country),
                  eventCount(place.event_count),
                ]
                  .filter(Boolean)
                  .join(' · ')}
                icon={
                  place.kind === 'venue'
                    ? 'map-marker-outline'
                    : 'city-variant-outline'
                }
                key={`${place.kind}-${place.country}-${place.city}-${place.name}`}
                onPress={() => openPlace(place)}
                title={place.name}
              />
            ))}
          </Group>
        ) : null}
        {showEvents ? (
          <Group
            more={(total ?? 0) > PREVIEW}
            onMore={() => setTab('Events')}
            title="Events"
          >
            {firstEvents.slice(0, PREVIEW).map(event => (
              <EventRow
                event={event}
                key={event.id}
                onPress={() => openEvent(event.id)}
              />
            ))}
          </Group>
        ) : null}
      </ScrollView>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.searchRow}>
        <IconButton
          icon="arrow-left"
          label="Back"
          onPress={() => navigation.goBack()}
        />
        <View style={styles.field}>
          <Icon color={explore.text} name="magnify" size={21} />
          <TextInput
            accessibilityLabel="Search events, artists, genres and cities"
            autoCorrect={false}
            autoFocus
            maxLength={60}
            onChangeText={setText}
            placeholder="Events, artists, genres, cities…"
            placeholderTextColor={explore.placeholder}
            returnKeyType="search"
            selectionColor={explore.pink}
            style={styles.input}
            value={text}
          />
          {text ? (
            <Pressable
              accessibilityLabel="Clear search"
              accessibilityRole="button"
              hitSlop={12}
              onPress={() => setText('')}
            >
              <Icon color={explore.text} name="close" size={20} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {TABS.map(name => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === name }}
            key={name}
            onPress={() => setTab(name)}
            style={[styles.tab, tab === name && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === name && styles.tabTextOn]}>
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.flex}>{body()}</View>
    </SafeAreaView>
  );
};

const Group = ({
  title,
  more,
  onMore,
  children,
}: {
  title: string;
  more: boolean;
  onMore: () => void;
  children: React.ReactNode;
}) => (
  <View style={styles.group}>
    <View style={styles.groupHeader}>
      <Text accessibilityRole="header" style={styles.groupTitle}>
        {title}
      </Text>
      {more ? (
        <Pressable
          accessibilityLabel={`See all ${title.toLowerCase()}`}
          accessibilityRole="button"
          hitSlop={12}
          onPress={onMore}
        >
          <Text style={styles.more}>See all</Text>
        </Pressable>
      ) : null}
    </View>
    {children}
  </View>
);

const ResultRow = ({
  icon,
  image,
  title,
  detail,
  onPress,
}: {
  icon: string;
  image?: string | null;
  title: string;
  detail: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={({ pressed }) => [styles.result, pressed && styles.pressed]}
  >
    {image ? (
      <Image source={{ uri: image }} style={styles.resultImage} />
    ) : (
      <View style={[styles.resultImage, styles.resultIcon]}>
        <Icon color={explore.pinkText} name={icon} size={22} />
      </View>
    )}
    <View style={styles.flex}>
      <Text numberOfLines={1} style={styles.resultTitle}>
        {title}
      </Text>
      <Text numberOfLines={1} style={styles.resultDetail}>
        {detail}
      </Text>
    </View>
    <Icon color={explore.textMuted} name="chevron-right" size={22} />
  </Pressable>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { backgroundColor: explore.background, flex: 1 },
  searchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
    paddingLeft: 6,
    paddingRight: 18,
    paddingVertical: 8,
  },
  field: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.outline,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 9,
    height: 46,
    paddingHorizontal: 12,
  },
  input: {
    color: explore.text,
    flex: 1,
    fontSize: 16,
    height: '100%',
    padding: 0,
  },
  tabs: {
    borderBottomColor: explore.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    marginHorizontal: 18,
  },
  tab: {
    alignItems: 'center',
    borderBottomColor: 'transparent',
    borderBottomWidth: 3,
    flex: 1,
    justifyContent: 'center',
    minHeight: 46,
  },
  tabActive: { borderBottomColor: explore.pink },
  tabText: { color: explore.textMuted, fontSize: 15, fontWeight: '600' },
  tabTextOn: { color: explore.text, fontWeight: '800' },
  content: { paddingBottom: 32, paddingHorizontal: 18 },
  count: { color: explore.textMuted, fontSize: 14, marginVertical: 14 },
  group: { marginTop: 20 },
  groupHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  groupTitle: { color: explore.text, fontSize: 18, fontWeight: '800' },
  more: { color: explore.pinkText, fontSize: 14, fontWeight: '700' },
  result: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 64,
    paddingVertical: 7,
  },
  pressed: { opacity: 0.7 },
  resultImage: { borderRadius: 14, height: 48, width: 48 },
  resultIcon: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.border,
    borderWidth: 1,
    justifyContent: 'center',
  },
  resultTitle: { color: explore.text, fontSize: 16, fontWeight: '700' },
  resultDetail: { color: explore.textMuted, fontSize: 13, marginTop: 2 },
});
