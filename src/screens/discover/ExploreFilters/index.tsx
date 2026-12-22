import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useExploreEventCount, useExploreFilterOptions } from '$api';
import { track } from '$analytics';
import { Chip } from '$components/explore/Chip';
import {
  eventCount,
  eventTypeLabel,
  locationLabel,
} from '$components/explore/format';
import { IconButton } from '$components/explore/ScreenHeader';
import { explore } from '$components/explore/theme';
import {
  NO_FILTERS,
  toEventParams,
  useExploreStore,
  type DatePreset,
} from '$zustand/explore';
import { KeyboardAvoider } from '../../../components/KeyboardAvoider';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'ExploreFilters'>;
type Edge = 'first' | 'last';

const DATES: Array<[DatePreset, string]> = [
  ['any', 'Any time'],
  ['today', 'Today'],
  ['weekend', 'This weekend'],
  ['week', 'Next 7 days'],
  ['month', 'This month'],
  ['custom', 'Custom'],
];

const dayLabel = (value?: number) =>
  value === undefined
    ? 'Choose'
    : new Date(value).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

const toAmount = (text: string) => {
  const value = Number(text);
  return text && Number.isFinite(value) ? value : undefined;
};

export const ExploreFiltersScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const { draft, nearRadius, setDraft, applyDraft } = useExploreStore();
  const options = useExploreFilterOptions();
  const [editing, setEditing] = useState<Edge | null>(null);
  const { date, genres, price } = draft;

  const priceBackwards =
    price.kind === 'range' &&
    price.min !== undefined &&
    price.max !== undefined &&
    price.max < price.min;
  // Wait for typing in the price fields to pause before counting again.
  const count = useExploreEventCount(
    JSON.parse(
      useDebouncedValue(JSON.stringify(toEventParams(draft, nearRadius))),
    ),
  );

  const setDay = (edge: Edge, value: number) => {
    const next = { ...date, [edge]: value };
    // Keep the range in order by moving the other end along.
    if (
      next.first !== undefined &&
      next.last !== undefined &&
      next.last < next.first
    )
      next[edge === 'first' ? 'last' : 'first'] = value;
    setDraft({ date: next });
  };

  const openDay = (edge: Edge) => {
    const value = new Date(date[edge] ?? date.first ?? Date.now());
    if (Platform.OS === 'ios') {
      if (date[edge] === undefined) setDay(edge, value.getTime());
      setEditing(editing === edge ? null : edge);
      return;
    }
    DateTimePickerAndroid.open({
      mode: 'date',
      value,
      minimumDate: new Date(),
      onChange: (event, picked) => {
        if (event.type === 'set' && picked) setDay(edge, picked.getTime());
      },
    });
  };

  const toggleGenre = (key: string) =>
    setDraft({
      genres: genres.includes(key)
        ? genres.filter(item => item !== key)
        : [...genres, key],
    });

  const currency = options.data?.currencies[0];
  const types = options.data?.types ?? [];
  const genreOptions = options.data?.genres ?? [];
  const disabled = count.data === 0 || priceBackwards;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton
          icon="close"
          label="Close filters"
          onPress={() => navigation.goBack()}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Filters
        </Text>
        <Pressable
          accessibilityLabel="Reset filters"
          accessibilityRole="button"
          onPress={() => {
            setEditing(null);
            setDraft(NO_FILTERS);
          }}
          style={styles.reset}
        >
          <Text style={styles.resetText}>Reset</Text>
        </Pressable>
      </View>

      <KeyboardAvoider style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityLabel={`Location: ${locationLabel(draft.location)}. Change`}
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('ChooseLocation', { target: 'draft' })
            }
            style={[styles.section, styles.location]}
          >
            <View style={styles.flex}>
              <SectionTitle icon="map-marker-outline" title="Location" />
              <Text style={styles.locationText}>
                {locationLabel(draft.location)}
              </Text>
            </View>
            <Icon color={explore.text} name="chevron-right" size={24} />
          </Pressable>

          <View style={styles.section}>
            <SectionTitle icon="calendar-month-outline" title="Date" />
            <View style={styles.chips}>
              {DATES.map(([preset, label]) => (
                <Chip
                  active={date.preset === preset}
                  key={preset}
                  label={label}
                  onPress={() => {
                    setEditing(null);
                    setDraft({
                      date:
                        preset === 'custom'
                          ? { first: Date.now(), ...date, preset }
                          : { preset },
                    });
                  }}
                />
              ))}
            </View>
            {date.preset === 'custom' ? (
              <View style={styles.pair}>
                <DayButton
                  active={editing === 'first'}
                  label="From"
                  onPress={() => openDay('first')}
                  value={dayLabel(date.first)}
                />
                <DayButton
                  active={editing === 'last'}
                  label="To"
                  onPress={() => openDay('last')}
                  value={dayLabel(date.last)}
                />
              </View>
            ) : null}
            {editing && date.preset === 'custom' ? (
              <DateTimePicker
                accentColor={explore.pink}
                display="inline"
                minimumDate={new Date()}
                mode="date"
                onChange={(_event, picked) => {
                  if (picked) setDay(editing, picked.getTime());
                }}
                themeVariant="dark"
                value={new Date(date[editing] ?? Date.now())}
              />
            ) : null}
          </View>

          {types.length ? (
            <View style={styles.section}>
              <SectionTitle
                icon="ticket-confirmation-outline"
                title="Event type"
              />
              <View style={styles.chips}>
                <Chip
                  active={!draft.type}
                  label="All"
                  onPress={() => setDraft({ type: '' })}
                />
                {types.map(({ key }) => (
                  <Chip
                    active={draft.type === key}
                    key={key}
                    label={eventTypeLabel(key)}
                    onPress={() => setDraft({ type: key })}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {genreOptions.length ? (
            <View style={styles.section}>
              <SectionTitle icon="waveform" title="Genre" />
              <View style={styles.chips}>
                <Chip
                  active={!genres.length}
                  label="All"
                  onPress={() => setDraft({ genres: [] })}
                />
                {genreOptions.map(({ key, name }) => (
                  <Chip
                    active={genres.includes(key)}
                    key={key}
                    label={name}
                    onPress={() => toggleGenre(key)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {/* Left out until events have prices: it could only hide them. */}
          {options.data?.priced ? (
            <View style={styles.section}>
              <SectionTitle icon="tag-outline" title="Price" />
              <View style={styles.chips}>
                {(['all', 'free', 'paid'] as const).map(kind => (
                  <Chip
                    active={price.kind === kind}
                    key={kind}
                    label={{ all: 'All', free: 'Free', paid: 'Paid' }[kind]}
                    onPress={() => setDraft({ price: { kind } })}
                  />
                ))}
                {currency ? (
                  <Chip
                    active={price.kind === 'range'}
                    label="Price range"
                    onPress={() =>
                      setDraft({ price: { kind: 'range', currency } })
                    }
                  />
                ) : null}
              </View>
              {price.kind === 'range' ? (
                <View style={styles.pair}>
                  <AmountField
                    label={`Min (${price.currency})`}
                    onChange={min => setDraft({ price: { ...price, min } })}
                    value={price.min}
                  />
                  <AmountField
                    label={`Max (${price.currency})`}
                    onChange={max => setDraft({ price: { ...price, max } })}
                    value={price.max}
                  />
                </View>
              ) : null}
              {priceBackwards ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  The maximum is lower than the minimum.
                </Text>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => {
              track('Announcements Filtered', {
                location: draft.location.kind,
                date: date.preset,
                type: draft.type,
                genres: genres.join(','),
                price: price.kind,
              });
              applyDraft();
              navigation.goBack();
            }}
            style={[styles.apply, disabled && styles.applyOff]}
          >
            <Text style={styles.applyText}>
              {count.data === undefined
                ? 'Show events'
                : count.data === 0
                  ? 'No events match'
                  : `Show ${eventCount(count.data)}`}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoider>
    </View>
  );
};

const SectionTitle = ({ icon, title }: { icon: string; title: string }) => (
  <View style={styles.sectionTitle}>
    <Icon color={explore.text} name={icon} size={20} />
    <Text style={styles.sectionTitleText}>{title}</Text>
  </View>
);

const DayButton = ({
  label,
  value,
  active,
  onPress,
}: {
  label: string;
  value: string;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityLabel={`${label}: ${value}`}
    accessibilityRole="button"
    onPress={onPress}
    style={[styles.box, active && styles.boxActive]}
  >
    <Text style={styles.boxLabel}>{label}</Text>
    <Text style={styles.boxValue}>{value}</Text>
  </Pressable>
);

const AmountField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: number;
  onChange: (value?: number) => void;
}) => {
  const [text, setText] = useState(value === undefined ? '' : String(value));
  return (
    <View style={styles.box}>
      <Text style={styles.boxLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType="number-pad"
        maxLength={8}
        onChangeText={next => {
          const digits = next.replace(/\D/g, '');
          setText(digits);
          onChange(toAmount(digits));
        }}
        placeholder="Any"
        placeholderTextColor={explore.placeholder}
        selectionColor={explore.pink}
        style={styles.boxInput}
        value={text}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { backgroundColor: explore.background, flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  title: {
    color: explore.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  reset: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    minWidth: 54,
  },
  resetText: { color: explore.pinkText, fontSize: 15, fontWeight: '700' },
  content: { gap: 12, padding: 16 },
  section: {
    backgroundColor: explore.surface,
    borderColor: explore.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  location: { alignItems: 'center', flexDirection: 'row' },
  locationText: {
    color: explore.textMuted,
    fontSize: 14,
    marginLeft: 29,
    marginTop: 4,
  },
  sectionTitle: { alignItems: 'center', flexDirection: 'row', gap: 9 },
  sectionTitleText: { color: explore.text, fontSize: 16, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 12 },
  pair: { flexDirection: 'row', gap: 10, marginTop: 12 },
  box: {
    borderColor: explore.outline,
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  boxActive: { borderColor: explore.pinkText },
  boxLabel: { color: explore.textMuted, fontSize: 12 },
  boxValue: {
    color: explore.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 3,
  },
  boxInput: {
    color: explore.text,
    fontSize: 16,
    fontWeight: '700',
    minHeight: 28,
    padding: 0,
  },
  error: { color: '#FF7A9D', fontSize: 13, marginTop: 9 },
  footer: {
    borderTopColor: explore.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  apply: {
    alignItems: 'center',
    backgroundColor: explore.pink,
    borderRadius: 14,
    paddingVertical: 16,
  },
  applyOff: { opacity: 0.45 },
  applyText: { color: explore.onPink, fontSize: 16, fontWeight: '800' },
});
