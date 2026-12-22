import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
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

import { useExploreLocations } from '$api';
import { track } from '$analytics';
import { countryFlag, countryName } from '$constants';
import { RaveXAlert } from '$components/RaveXAlert';
import { eventCount } from '$components/explore/format';
import { ScreenHeader } from '$components/explore/ScreenHeader';
import {
  LoadError,
  Loading,
  StateMessage,
} from '$components/explore/StateMessage';
import { explore } from '$components/explore/theme';
import {
  currentPosition,
  PositionError,
} from '$components/passport/currentPosition';
import { useAppStore } from '$zustand/app';
import { useExploreStore, type ExploreLocation } from '$zustand/explore';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'ChooseLocation'>;

const POPULAR = 5;

/** About 1 km: enough for "near me" without sending an exact position. */
const coarse = (degrees: number) => Math.round(degrees * 100) / 100;

export const ChooseLocationScreen = ({ navigation, route }: Props) => {
  const { target } = route.params;
  const { applied, draft, nearRadius, setApplied, setDraft } =
    useExploreStore();
  const current = (target === 'draft' ? draft : applied).location;
  const showGrowl = useAppStore(state => state.showGrowl);
  const locations = useExploreLocations();
  const [text, setText] = useState('');
  const [locating, setLocating] = useState(false);

  const choose = (location: ExploreLocation) => {
    track('Explore Location Chosen', {
      kind: location.kind,
      ...(location.kind === 'place'
        ? { country: location.country, city: location.city ?? '' }
        : {}),
    });
    (target === 'draft' ? setDraft : setApplied)({ location });
    navigation.goBack();
  };

  const chooseNearMe = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const { latitude, longitude } = await currentPosition('near-me');
      // The user may have gone back while the phone was looking.
      if (navigation.isFocused())
        choose({ kind: 'near', lat: coarse(latitude), lng: coarse(longitude) });
    } catch (error) {
      if (!navigation.isFocused()) return;
      if (error instanceof PositionError && error.problem === 'denied')
        RaveXAlert.alert(
          'Location is off for RaveX',
          'Allow location access to see events near you, or pick a city instead.',
          [
            { text: 'Not now', style: 'cancel' },
            {
              text: 'Open settings',
              onPress: () => void Linking.openSettings().catch(() => undefined),
            },
          ],
        );
      else
        showGrowl(
          'Could not get your location. Try again, or pick a city instead.',
          'error',
        );
    } finally {
      setLocating(false);
    }
  };

  const countries = useMemo(() => locations.data ?? [], [locations.data]);
  const cities = useMemo(
    () =>
      countries
        .flatMap(country =>
          country.cities.map(city => ({ ...city, country: country.code })),
        )
        .sort((a, b) => b.count - a.count),
    [countries],
  );
  const search = text.trim().toLowerCase();
  const matches = (name: string) => name.toLowerCase().includes(search);
  const foundCountries = search
    ? countries.filter(({ code }) => matches(countryName(code)))
    : countries;
  const foundCities = search
    ? cities.filter(
        city => matches(city.name) || matches(countryName(city.country)),
      )
    : cities;

  const isCity = (country: string, name: string) =>
    current.kind === 'place' &&
    current.country === country &&
    current.city?.toLowerCase() === name.toLowerCase();

  const cityRow = (city: (typeof cities)[number]) => (
    <PlaceRow
      detail={`${countryName(city.country)} · ${eventCount(city.count)}`}
      icon="city-variant-outline"
      key={`${city.country}-${city.name}`}
      onPress={() =>
        choose({ kind: 'place', country: city.country, city: city.name })
      }
      selected={isCity(city.country, city.name)}
      title={city.name}
    />
  );
  const countryRows = foundCountries.map(({ code, count }) => (
    <PlaceRow
      detail={eventCount(count)}
      flag={countryFlag(code)}
      key={code}
      onPress={() => choose({ kind: 'place', country: code })}
      selected={
        current.kind === 'place' && current.country === code && !current.city
      }
      title={countryName(code)}
    />
  ));

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScreenHeader
        onBack={() => navigation.goBack()}
        title="Choose Location"
      />
      <View style={styles.field}>
        <Icon color={explore.text} name="magnify" size={21} />
        <TextInput
          accessibilityLabel="Search country or city"
          autoCorrect={false}
          onChangeText={setText}
          placeholder="Search country or city…"
          placeholderTextColor={explore.placeholder}
          returnKeyType="search"
          selectionColor={explore.pink}
          style={styles.input}
          value={text}
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {search ? null : (
          <>
            <PlaceRow
              card
              detail="Discover events across all countries"
              icon="web"
              onPress={() => choose({ kind: 'worldwide' })}
              selected={current.kind === 'worldwide'}
              title="Worldwide"
            />
            <PlaceRow
              busy={locating}
              card
              detail={
                locating
                  ? 'Finding you…'
                  : `Events within ${nearRadius} km of you`
              }
              icon="navigation-variant-outline"
              onPress={() => void chooseNearMe()}
              selected={current.kind === 'near'}
              title="Near Me"
            />
          </>
        )}
        {locations.isLoading ? (
          <Loading />
        ) : locations.isError ? (
          <LoadError onRetry={() => void locations.refetch()} />
        ) : search && !foundCities.length && !foundCountries.length ? (
          <StateMessage
            icon="map-marker-off-outline"
            text="Only places with upcoming events are listed."
            title={`No events in “${text.trim()}”`}
          />
        ) : search ? (
          <>
            {countryRows}
            {foundCities.map(cityRow)}
          </>
        ) : (
          <>
            {cities.length ? (
              <Text accessibilityRole="header" style={styles.heading}>
                Popular Destinations
              </Text>
            ) : null}
            {cities.slice(0, POPULAR).map(cityRow)}
            {countryRows.length ? (
              <Text accessibilityRole="header" style={styles.heading}>
                Countries
              </Text>
            ) : null}
            {countryRows}
            {cities.length > POPULAR ? (
              <Text accessibilityRole="header" style={styles.heading}>
                More cities
              </Text>
            ) : null}
            {cities.slice(POPULAR).map(cityRow)}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const PlaceRow = ({
  title,
  detail,
  icon,
  flag,
  selected,
  card,
  busy,
  onPress,
}: {
  title: string;
  detail: string;
  icon?: string;
  flag?: string;
  selected: boolean;
  card?: boolean;
  busy?: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected, busy }}
    onPress={onPress}
    style={({ pressed }) => [
      styles.row,
      card && styles.card,
      selected && styles.selected,
      pressed && styles.pressed,
    ]}
  >
    <View style={styles.rowIcon}>
      {flag ? (
        <Text style={styles.flag}>{flag}</Text>
      ) : (
        <Icon
          color={selected ? explore.pinkText : explore.text}
          name={icon ?? 'map-marker-outline'}
          size={22}
        />
      )}
    </View>
    <View style={styles.rowCopy}>
      <Text numberOfLines={1} style={styles.rowTitle}>
        {title}
      </Text>
      <Text numberOfLines={1} style={styles.rowDetail}>
        {detail}
      </Text>
    </View>
    {busy ? (
      <ActivityIndicator color={explore.pinkText} />
    ) : selected ? (
      <Icon color={explore.pinkText} name="check-circle" size={22} />
    ) : card ? null : (
      <Icon color={explore.textMuted} name="chevron-right" size={22} />
    )}
  </Pressable>
);

const styles = StyleSheet.create({
  screen: { backgroundColor: explore.background, flex: 1 },
  field: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.outline,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    height: 46,
    marginHorizontal: 18,
    marginTop: 4,
    paddingHorizontal: 12,
  },
  input: {
    color: explore.text,
    flex: 1,
    fontSize: 16,
    height: '100%',
    padding: 0,
  },
  content: { paddingBottom: 40, paddingHorizontal: 18, paddingTop: 14 },
  heading: {
    color: explore.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 16,
  },
  row: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 9,
    minHeight: 62,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  card: { minHeight: 70 },
  selected: {
    backgroundColor: 'rgba(69,28,60,0.54)',
    borderColor: explore.pinkText,
  },
  pressed: { opacity: 0.75 },
  rowIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  flag: { fontSize: 20 },
  rowCopy: { flex: 1 },
  rowTitle: { color: explore.text, fontSize: 16, fontWeight: '700' },
  rowDetail: { color: explore.textMuted, fontSize: 13, marginTop: 2 },
});
