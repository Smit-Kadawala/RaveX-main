import React from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import {
  checkInErrorCode,
  checkInErrorDetail,
  useCheckIn,
  type AnnouncementDetail,
} from '$api';
import { RaveXAlert } from '$components/RaveXAlert';
import { useAppStore } from '$zustand/app';
import { PositionError, currentPosition } from './currentPosition';

// Same rules as the server: check-in opens an hour before the start and
// closes at the end (12 hours after the start when there is no end time).
const OPENS_BEFORE_MS = 60 * 60 * 1000;
const LIVE_WITHOUT_END_MS = 12 * 60 * 60 * 1000;

const km = (metres: number) =>
  metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${metres} m`;

const timeLabel = (iso: string, timezone?: string | null) => {
  const options = {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  } as const;
  try {
    return new Date(iso).toLocaleString(undefined, {
      ...options,
      ...(timezone ? { timeZone: timezone } : {}),
    });
  } catch {
    return new Date(iso).toLocaleString(undefined, options);
  }
};

type Props = {
  event: AnnouncementDetail;
  onOpenPassport: () => void;
};

/** Lets the user check in to the event they are at and earn its stamp. */
export const CheckInCard = ({ event, onOpenPassport }: Props) => {
  const showGrowl = useAppStore(state => state.showGrowl);
  const checkIn = useCheckIn(event.id);
  const [locating, setLocating] = React.useState(false);
  const busy = locating || checkIn.isPending;

  if (event.checked_in_at) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onOpenPassport}
        style={[styles.card, styles.doneCard]}
      >
        <View style={[styles.badge, styles.doneBadge]}>
          <Icon color="#0B0B10" name="check-decagram" size={22} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>You’re checked in</Text>
          <Text style={styles.body}>
            Stamp collected {timeLabel(event.checked_in_at, event.timezone)}
          </Text>
        </View>
        <Text style={styles.link}>Passport</Text>
      </Pressable>
    );
  }

  const start = new Date(event.starts_at).getTime();
  const opens = start - OPENS_BEFORE_MS;
  const closes = event.ends_at
    ? new Date(event.ends_at).getTime()
    : start + LIVE_WITHOUT_END_MS;
  const now = Date.now();
  if (Number.isNaN(start) || now > closes) return null;

  if (now < opens) {
    return (
      <View style={styles.card}>
        <View style={styles.badge}>
          <Icon color="#CDBDFF" name="passport" size={22} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Collect this stamp</Text>
          <Text style={styles.body}>
            Check-in opens{' '}
            {timeLabel(new Date(opens).toISOString(), event.timezone)}. Be at
            the venue to add it to your passport.
          </Text>
        </View>
      </View>
    );
  }

  const explain = (error: unknown) => {
    if (error instanceof PositionError) {
      if (error.problem === 'denied') {
        RaveXAlert.alert(
          'Location is off for RaveX',
          'Allow location access so we can confirm you are at the event.',
          [
            { text: 'Not now', style: 'cancel' },
            {
              text: 'Open settings',
              onPress: () => void Linking.openSettings().catch(() => undefined),
            },
          ],
        );
        return;
      }
      showGrowl(
        error.problem === 'timeout'
          ? 'Finding your location took too long. Try again outdoors or near a window.'
          : 'Could not get your location. Turn on location services and try again.',
        'error',
      );
      return;
    }
    const code = checkInErrorCode(error);
    if (code === 'too_far') {
      const { distance_m, radius_m } = checkInErrorDetail(error);
      RaveXAlert.alert(
        'You’re not at the event yet',
        distance_m && radius_m
          ? `You’re ${km(distance_m)} away. Get within ${km(radius_m)} of the venue to check in.`
          : 'Get closer to the venue to check in.',
      );
      return;
    }
    showGrowl(
      error instanceof Error && code
        ? error.message
        : 'Could not check in. Please try again.',
      'error',
    );
  };

  const runCheckIn = async () => {
    setLocating(true);
    try {
      const position = await currentPosition();
      setLocating(false);
      const result = await checkIn.mutateAsync(position);
      showGrowl(
        result.new
          ? `Stamp collected: ${result.stamp.title}`
          : 'You already have this stamp.',
        'success',
      );
    } catch (error) {
      explain(error);
    } finally {
      setLocating(false);
    }
  };

  return (
    <View style={[styles.card, styles.liveCard]}>
      <View style={styles.row}>
        <View style={styles.badge}>
          <Icon color="#FF40B1" name="map-marker-check-outline" size={22} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Are you here?</Text>
          <Text style={styles.body}>
            Check in at the venue to collect this event’s passport stamp.
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy }}
        disabled={busy}
        onPress={() => void runCheckIn()}
        style={[styles.button, busy && styles.buttonBusy]}
      >
        {busy ? (
          <>
            <ActivityIndicator color="#08080D" size="small" />
            <Text style={styles.buttonText}>
              {locating ? 'Finding you…' : 'Checking in…'}
            </Text>
          </>
        ) : (
          <>
            <Icon color="#08080D" name="passport" size={20} />
            <Text style={styles.buttonText}>Check in</Text>
          </>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#29243B',
    backgroundColor: '#0D111B',
  },
  liveCard: {
    flexDirection: 'column',
    alignItems: 'stretch',
    borderColor: 'rgba(255,64,177,0.45)',
    backgroundColor: 'rgba(255,64,177,0.06)',
  },
  doneCard: { borderColor: 'rgba(103,232,165,0.45)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(149,20,255,0.14)',
  },
  doneBadge: { backgroundColor: '#67E8A5' },
  copy: { flex: 1 },
  title: { color: '#FCF6FF', fontSize: 15, fontWeight: '800' },
  body: { color: '#A6ACC1', fontSize: 13, lineHeight: 18, marginTop: 2 },
  link: { color: '#67E8A5', fontSize: 13, fontWeight: '800' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    borderRadius: 24,
    paddingVertical: 13,
    backgroundColor: '#FF40B1',
  },
  buttonBusy: { opacity: 0.75 },
  buttonText: { color: '#08080D', fontSize: 15, fontWeight: '800' },
});
