import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { countryName } from '$constants';
import type { ExploreEvent } from '$api';
import { EventImage } from './EventImage';
import { eventDateLabel, eventTypeLabel, priceLabel } from './format';
import { explore } from './theme';

type Props = { event: ExploreEvent; onPress: () => void };

const placeOf = (event: ExploreEvent) =>
  event.city || countryName(event.country) || 'Location TBA';

const summary = (event: ExploreEvent) =>
  [
    event.title,
    placeOf(event),
    eventDateLabel(event.starts_at, event.ends_at),
    priceLabel(event.price_from, event.price_currency),
  ]
    .filter(Boolean)
    .join(', ');

const Tag = ({ event }: { event: ExploreEvent }) => {
  const label =
    event.status === 'live' ? 'Live now' : eventTypeLabel(event.event_type);
  return label ? (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label.toUpperCase()}</Text>
    </View>
  ) : null;
};

const Meta = ({ icon, text }: { icon: string; text: string }) => (
  <View style={styles.meta}>
    <Icon color={explore.purple} name={icon} size={15} />
    <Text numberOfLines={1} style={styles.metaText}>
      {text}
    </Text>
  </View>
);

/** Large poster card for the "Picked for you" row. */
export const EventHeroCard = ({
  event,
  onPress,
  width,
}: Props & { width: number }) => (
  <Pressable
    accessibilityLabel={summary(event)}
    accessibilityRole="button"
    onPress={onPress}
    style={({ pressed }) => [styles.hero, { width }, pressed && styles.pressed]}
  >
    <View style={styles.heroImage}>
      <EventImage style={styles.heroPoster} url={event.image_url} />
      <LinearGradient
        colors={['rgba(7,7,10,0.06)', 'rgba(7,7,10,0.78)', 'rgba(7,7,10,0.95)']}
        locations={[0.25, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Tag event={event} />
      <View>
        <Text numberOfLines={2} style={styles.heroTitle}>
          {event.title}
        </Text>
        {event.subtitle ? (
          <Text numberOfLines={1} style={styles.heroSubtitle}>
            {event.subtitle}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          <Meta icon="map-marker-outline" text={placeOf(event)} />
          <Meta
            icon="calendar-month-outline"
            text={eventDateLabel(event.starts_at, event.ends_at)}
          />
        </View>
      </View>
    </View>
  </Pressable>
);

/** Compact card for lists and search results. */
export const EventRow = ({ event, onPress }: Props) => {
  const price = priceLabel(event.price_from, event.price_currency);
  return (
    <Pressable
      accessibilityLabel={summary(event)}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <EventImage style={styles.rowImage} url={event.image_url} />
      <View style={styles.rowCopy}>
        <View style={styles.rowTop}>
          <Tag event={event} />
          {price ? <Text style={styles.price}>{price}</Text> : null}
        </View>
        <Text numberOfLines={2} style={styles.rowTitle}>
          {event.title}
        </Text>
        <View style={styles.metaRow}>
          <Meta
            icon="map-marker-outline"
            text={
              event.distance_km === null
                ? placeOf(event)
                : `${placeOf(event)} · ${Math.max(1, Math.round(event.distance_km))} km`
            }
          />
          <Meta
            icon="calendar-month-outline"
            text={eventDateLabel(event.starts_at, event.ends_at)}
          />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(69,28,60,0.54)',
    borderColor: explore.pinkText,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    color: explore.pinkText,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  metaRow: {
    columnGap: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    rowGap: 4,
  },
  meta: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: 5 },
  metaText: { color: explore.textBody, flexShrink: 1, fontSize: 13 },
  hero: {
    borderColor: explore.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 250,
    overflow: 'hidden',
  },
  heroImage: { flex: 1, justifyContent: 'space-between', padding: 16 },
  heroPoster: {
    ...StyleSheet.absoluteFill,
    height: undefined,
    width: undefined,
  },
  heroTitle: {
    color: explore.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 29,
  },
  heroSubtitle: { color: explore.textBody, fontSize: 14, marginTop: 4 },
  row: {
    backgroundColor: explore.surface,
    borderColor: explore.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    minHeight: 112,
    overflow: 'hidden',
  },
  rowImage: { alignSelf: 'stretch', minHeight: 112, width: 104 },
  rowCopy: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 12,
    paddingVertical: 11,
  },
  rowTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  price: { color: explore.text, fontSize: 13, fontWeight: '800' },
  rowTitle: {
    color: explore.text,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
    marginTop: 6,
  },
});
