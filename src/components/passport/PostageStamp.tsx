import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { PassportStamp } from '$api';
import { countryName } from '$constants';
import { events } from '../../data/ravex';

/** The image the event page shows when an event has none. */
const FALLBACK_IMAGE = events[0].image;

// Sizes are drawn for a 112-wide stamp and scaled from there.
const BASE_WIDTH = 112;
const HOLE_GAP = 12;
const HOLE_RADIUS = 4;

const INK = 'rgba(115,16,223,0.85)';

/** Alternating tilts so a row of stamps looks stuck in by hand. */
export const STAMP_TILTS = [-2, 1.5, -1, 2];

/** Date parts in the event's own timezone, e.g. { day: '12 DEC', year: '2026' }. */
const dateParts = (iso: string, timezone?: string) => {
  const date = new Date(iso);
  const pick = (options: Intl.DateTimeFormatOptions) => {
    try {
      return date.toLocaleDateString('en-GB', {
        ...options,
        ...(timezone ? { timeZone: timezone } : {}),
      });
    } catch {
      return date.toLocaleDateString('en-GB', options);
    }
  };
  return {
    day: pick({ day: '2-digit', month: 'short' }).toUpperCase(),
    year: pick({ year: 'numeric' }),
  };
};

/** The stamp's year: when the event was, else when the user checked in. */
export const stampYear = (stamp: PassportStamp) =>
  dateParts(stamp.starts_at ?? stamp.checked_in_at, stamp.timezone).year;

type Props = {
  stamp: PassportStamp;
  width?: number;
  /** Degrees; a slight tilt makes the stamps look stuck in by hand. */
  tilt?: number;
  /** Full country name under the title instead of the 2-letter code. */
  longCountry?: boolean;
  /** Must match the screen background: the holes are punched in it. */
  holeColor?: string;
  onPress?: () => void;
};

/**
 * A postage stamp for one passport entry: perforated paper with the event's
 * image, a postmark with the city and check-in date, and the event's name.
 */
export const PostageStamp = ({
  stamp,
  width = BASE_WIDTH,
  tilt = 0,
  longCountry = false,
  holeColor = '#07080D',
  onPress,
}: Props) => {
  const scale = width / BASE_WIDTH;
  const height = Math.round(width * (160 / BASE_WIDTH));
  const pad = Math.round(9 * scale);
  const imageHeight = Math.round(88 * scale);
  const mark = Math.round(50 * scale);
  const checkedIn = dateParts(stamp.checked_in_at, stamp.timezone);
  const city = stamp.city.trim();
  const place = [
    city,
    stamp.country
      ? longCountry
        ? countryName(stamp.country)
        : stamp.country
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  // Holes along all four edges, centred on the edge so half is cut away.
  const holes: Array<{ left: number; top: number }> = [];
  for (let x = HOLE_GAP / 2; x < width; x += HOLE_GAP) {
    holes.push({ left: x, top: 0 }, { left: x, top: height });
  }
  for (let y = HOLE_GAP / 2; y < height; y += HOLE_GAP) {
    holes.push({ left: 0, top: y }, { left: width, top: y });
  }

  return (
    <Pressable
      accessibilityLabel={`${stamp.title} stamp, ${place}, ${stampYear(stamp)}`}
      accessibilityRole="button"
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.paper,
        {
          width,
          height,
          padding: pad,
          paddingBottom: 0,
          transform: [{ rotate: `${tilt}deg` }, { scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <Image
        source={stamp.image_url ? { uri: stamp.image_url } : FALLBACK_IMAGE}
        style={[styles.image, { height: imageHeight }]}
      />
      <Text
        numberOfLines={2}
        style={[
          styles.title,
          {
            fontSize: 11 * scale,
            marginTop: 6 * scale,
            lineHeight: 13 * scale,
          },
        ]}
      >
        {stamp.title}
      </Text>
      <View style={styles.meta}>
        <Text numberOfLines={1} style={[styles.place, { fontSize: 9 * scale }]}>
          {place.toUpperCase()}
        </Text>
        <Text style={[styles.year, { fontSize: 11 * scale }]}>
          {stampYear(stamp)}
        </Text>
      </View>

      <View
        pointerEvents="none"
        style={[
          styles.postmark,
          {
            width: mark,
            height: mark,
            borderRadius: mark / 2,
            right: -2 * scale,
            top: 54 * scale,
          },
        ]}
      >
        <View style={[styles.postmarkInner, { borderRadius: mark / 2 }]} />
        {/* Cancellation lines running out of the postmark. */}
        {[0, 1, 2].map(line => (
          <View
            key={line}
            style={[
              styles.cancelLine,
              {
                left: -30 * scale,
                top: (16 + line * 7) * scale,
                width: 32 * scale,
              },
            ]}
          />
        ))}
        {[
          city.slice(0, 10).toUpperCase() || 'RAVEX',
          checkedIn.day,
          checkedIn.year,
        ].map(line => (
          <Text
            key={line}
            numberOfLines={1}
            style={[styles.postmarkText, { fontSize: 7 * scale }]}
          >
            {line}
          </Text>
        ))}
      </View>

      {holes.map(hole => (
        <View
          key={`${hole.left}-${hole.top}`}
          pointerEvents="none"
          style={[
            styles.hole,
            {
              backgroundColor: holeColor,
              left: hole.left - HOLE_RADIUS,
              top: hole.top - HOLE_RADIUS,
            },
          ]}
        />
      ))}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  paper: {
    backgroundColor: '#F4EFE6',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  image: {
    width: '100%',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(26,20,38,0.25)',
    backgroundColor: '#1C1630',
  },
  title: { color: '#1A1426', fontWeight: '800' },
  meta: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 4,
    marginTop: 2,
  },
  place: {
    color: '#6B6478',
    flexShrink: 1,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  year: { color: '#7310DF', fontWeight: '900' },
  postmark: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(115,16,223,0.78)',
    backgroundColor: 'rgba(244,239,230,0.18)',
    transform: [{ rotate: '-14deg' }],
  },
  postmarkInner: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    margin: 3,
    borderWidth: 1,
    borderColor: 'rgba(115,16,223,0.55)',
  },
  cancelLine: {
    position: 'absolute',
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(115,16,223,0.6)',
  },
  postmarkText: {
    color: INK,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  hole: {
    position: 'absolute',
    width: HOLE_RADIUS * 2,
    height: HOLE_RADIUS * 2,
    borderRadius: HOLE_RADIUS,
  },
});
