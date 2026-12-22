import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { MainStackParamList } from '../../../navigation/types';
import {
  ApiError,
  useAnnouncement,
  useDeleteAnnouncement,
  type AnnouncementDetail,
} from '$api';
import { canPostAnnouncements } from '$api/auth';
import { RaveXAlert } from '$components/RaveXAlert';
import {
  durationLabel,
  endKnown,
  eventTypeLabel,
  priceLabel,
} from '$components/explore/format';
import { EventImage } from '$components/explore/EventImage';
import { IconButton, ScreenHeader } from '$components/explore/ScreenHeader';
import { explore } from '$components/explore/theme';
import { CheckInCard } from '$components/passport/CheckInCard';
import { useAuth } from '../../../state/AuthContext';
import { useAppStore } from '$zustand/app';

type Props = NativeStackScreenProps<MainStackParamList, 'AnnouncementDetails'>;

const isHttpUrl = (value?: string | null): value is string =>
  Boolean(value && /^https?:\/\//i.test(value));

/** Formats a date in the event's own timezone when the device supports it. */
const formatDate = (
  value: string,
  timezone: string | null | undefined,
  options: Intl.DateTimeFormatOptions,
) => {
  const date = new Date(value);
  try {
    return date.toLocaleString(undefined, {
      ...options,
      ...(timezone ? { timeZone: timezone } : {}),
    });
  } catch {
    return date.toLocaleString(undefined, options);
  }
};

const dateLine = (item: AnnouncementDetail) => {
  const otherYear =
    new Date(item.starts_at).getFullYear() !== new Date().getFullYear();
  const day = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: otherYear ? 'numeric' : undefined,
  } as const;
  const time = { hour: 'numeric', minute: '2-digit' } as const;
  const start = formatDate(item.starts_at, item.timezone, {
    ...day,
    ...time,
  });
  if (!item.ends_at || !endKnown(item.ends_at)) return start;
  const sameDay =
    formatDate(item.starts_at, item.timezone, day) ===
    formatDate(item.ends_at, item.timezone, day);
  const end = formatDate(
    item.ends_at,
    item.timezone,
    sameDay ? time : { ...day, ...time },
  );
  return `${start} – ${end}`;
};

const openMaps = (item: AnnouncementDetail) => {
  const query = [item.venue, item.venue_address, item.city]
    .filter(Boolean)
    .join(', ');
  void Linking.openURL(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
  ).catch(() => undefined);
};

export const AnnouncementDetailsScreen = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const showGrowl = useAppStore(state => state.showGrowl);
  const announcementId = route.params.announcementId;
  const query = useAnnouncement(announcementId);
  const deleteAnnouncement = useDeleteAnnouncement();
  const item = query.data;

  if (!item) {
    const missing =
      query.error instanceof ApiError && query.error.status === 404;
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <ScreenHeader onBack={() => navigation.goBack()} title="Event" />
        <View style={styles.centered}>
          {query.isLoading ? (
            <ActivityIndicator color="#ffafd3" />
          ) : (
            <>
              <Icon color="#948ea1" name="bullhorn-outline" size={40} />
              <Text style={styles.stateTitle}>
                {missing
                  ? 'This announcement is no longer available'
                  : 'Could not load this announcement'}
              </Text>
              {missing ? null : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void query.refetch()}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      </View>
    );
  }

  const genres = item.genres ?? [];
  const lineup = item.lineup ?? [];
  const canManage = canPostAnnouncements(user);

  const share = () =>
    void Share.share({
      message: [
        item.title,
        item.subtitle,
        dateLine(item),
        `${item.venue}, ${item.city}`,
        isHttpUrl(item.ticket_url) ? item.ticket_url : null,
      ]
        .filter(Boolean)
        .join('\n'),
    }).catch(() => undefined);

  const confirmDelete = () =>
    RaveXAlert.alert(
      'Delete this announcement?',
      'It will be removed from Explore for everyone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            deleteAnnouncement.mutate(item.id, {
              onSuccess: () => {
                showGrowl('Announcement deleted.', 'success');
                navigation.goBack();
              },
              onError: () =>
                showGrowl('Could not delete the announcement.', 'error'),
            }),
        },
      ],
      { appearance: 'danger' },
    );

  const type = eventTypeLabel(item.event_type);
  const price = priceLabel(item.price_from, item.price_currency);
  const ticketUrl = isHttpUrl(item.ticket_url) ? item.ticket_url : null;
  const duration = durationLabel(item.starts_at, item.ends_at);
  const hasFooter = Boolean(ticketUrl || price);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <ScreenHeader onBack={() => navigation.goBack()} title={item.title} />
        </View>
        <IconButton
          icon="share-variant-outline"
          label="Share"
          onPress={share}
        />
      </View>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + (hasFooter ? 120 : 32),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.body}>
          <EventImage style={styles.poster} url={item.image_url} />
          {type ? (
            <View style={styles.type}>
              <Text style={styles.typeText}>{type}</Text>
            </View>
          ) : null}
          <Text accessibilityRole="header" style={styles.title}>
            {item.title}
          </Text>
          {item.subtitle ? (
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          ) : null}

          <View style={styles.facts}>
            <Fact icon="calendar-month-outline" text={dateLine(item)} />
            <Fact
              action="Map"
              icon="map-marker-outline"
              onPress={() => openMaps(item)}
              text={
                [item.venue, item.venue_address, item.city]
                  .filter(Boolean)
                  .join(', ') || 'Venue to be announced'
              }
            />
            {typeof item.min_age === 'number' && item.min_age > 0 ? (
              <Fact
                icon="account-multiple-outline"
                text={`Age limit: ${item.min_age}+`}
              />
            ) : null}
            {genres.length ? (
              <Fact icon="music-note-outline" text={genres.join(', ')} />
            ) : null}
            {duration ? <Fact icon="timer-sand" text={duration} /> : null}
            {item.language ? (
              <Fact icon="translate" text={item.language} />
            ) : null}
          </View>

          <CheckInCard
            event={item}
            onOpenPassport={() =>
              // Back to the passport when the event was opened from it.
              navigation.navigate('Passport', undefined, { pop: true })
            }
          />

          {item.description ? <About text={item.description} /> : null}

          {lineup.length ? (
            <Section title="Lineup">
              {lineup.map((artist, index) => (
                <View key={`${artist.name}-${index}`} style={styles.artist}>
                  {isHttpUrl(artist.image_url) ? (
                    <Image
                      source={{ uri: artist.image_url }}
                      style={styles.artistImage}
                    />
                  ) : (
                    <View style={[styles.artistImage, styles.artistInitial]}>
                      <Text style={styles.artistInitialText}>
                        {artist.name.slice(0, 1).toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={styles.artistCopy}>
                    <Text style={styles.artistName}>{artist.name}</Text>
                    {artist.role ? (
                      <Text style={styles.muted}>{artist.role}</Text>
                    ) : null}
                  </View>
                </View>
              ))}
            </Section>
          ) : null}

          {canManage ? (
            <Pressable
              accessibilityRole="button"
              disabled={deleteAnnouncement.isPending}
              onPress={confirmDelete}
              style={styles.deleteRow}
            >
              <Icon color="#FF7A9D" name="trash-can-outline" size={20} />
              <Text style={styles.deleteText}>
                {deleteAnnouncement.isPending
                  ? 'Deleting…'
                  : 'Delete announcement'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      {hasFooter ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          {price ? (
            <View>
              {price === 'Free' ? null : <Text style={styles.muted}>From</Text>}
              <Text style={styles.price}>{price}</Text>
            </View>
          ) : null}
          {ticketUrl ? (
            <Pressable
              accessibilityRole="link"
              onPress={() =>
                void Linking.openURL(ticketUrl).catch(() =>
                  showGrowl('Could not open the ticket link.', 'error'),
                )
              }
              style={styles.ticketButton}
            >
              <Text style={styles.ticketText}>Get Tickets</Text>
              <Icon color="#08080D" name="open-in-new" size={19} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const Fact = ({
  icon,
  text,
  action,
  onPress,
}: {
  icon: string;
  text: string;
  action?: string;
  onPress?: () => void;
}) => (
  <Pressable
    accessibilityRole={onPress ? 'button' : undefined}
    disabled={!onPress}
    onPress={onPress}
    style={styles.fact}
  >
    <Icon color={explore.purple} name={icon} size={21} />
    <Text style={styles.factText}>{text}</Text>
    {action ? <Text style={styles.factAction}>{action}</Text> : null}
  </Pressable>
);

const LONG_TEXT = 180;

const About = ({ text }: { text: string }) => {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG_TEXT;
  return (
    <Section title="About the event">
      <Text
        numberOfLines={long && !open ? 4 : undefined}
        style={styles.description}
      >
        {text}
      </Text>
      {long ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => setOpen(!open)}
          style={styles.readMore}
        >
          <Text style={styles.factAction}>
            {open ? 'Read less' : 'Read more'}
          </Text>
        </Pressable>
      ) : null}
    </Section>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080D' },
  header: { alignItems: 'center', flexDirection: 'row', paddingRight: 8 },
  headerTitle: { flex: 1 },
  centered: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 32,
  },
  body: { paddingHorizontal: 18 },
  poster: {
    aspectRatio: 1.6,
    backgroundColor: explore.surface,
    borderColor: explore.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 6,
    width: '100%',
  },
  type: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(149,20,255,0.14)',
    borderColor: '#4A3570',
    borderRadius: 9,
    borderWidth: 1,
    marginTop: 16,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  typeText: { color: '#E1D2FF', fontSize: 13, fontWeight: '700' },
  title: {
    color: explore.text,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 31,
    marginTop: 12,
  },
  subtitle: { color: explore.textMuted, fontSize: 15, marginTop: 5 },
  facts: {
    borderBottomColor: explore.border,
    borderBottomWidth: 1,
    marginTop: 10,
    paddingBottom: 10,
  },
  fact: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 13,
    minHeight: 40,
    paddingVertical: 6,
  },
  factText: { color: explore.textBody, flex: 1, fontSize: 15, lineHeight: 21 },
  factAction: { color: '#BF51FF', fontSize: 14, fontWeight: '700' },
  readMore: { alignSelf: 'flex-start', marginTop: 8 },
  footer: {
    alignItems: 'center',
    backgroundColor: explore.surface,
    borderColor: explore.border,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    bottom: 0,
    flexDirection: 'row',
    gap: 20,
    left: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  price: { color: explore.text, fontSize: 21, fontWeight: '800' },
  ticketButton: {
    alignItems: 'center',
    backgroundColor: explore.pink,
    borderRadius: 14,
    flex: 1,
    flexDirection: 'row',
    gap: 9,
    justifyContent: 'center',
    paddingVertical: 15,
  },
  ticketText: { color: '#08080D', fontSize: 16, fontWeight: '800' },
  stateTitle: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 14,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4A4458',
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  retryText: { color: '#FCF6FF', fontWeight: '700' },
  muted: { color: '#A6ACC1', fontSize: 13, marginTop: 2 },
  section: { marginTop: 24 },
  sectionTitle: {
    color: '#FCF6FF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  description: { color: '#D5D0E3', fontSize: 15, lineHeight: 22 },
  artist: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  artistImage: { width: 48, height: 48, borderRadius: 24 },
  artistInitial: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C1630',
  },
  artistInitialText: { color: '#CDBDFF', fontSize: 18, fontWeight: '800' },
  artistCopy: { flex: 1 },
  artistName: { color: '#FCF6FF', fontSize: 15, fontWeight: '700' },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 32,
    paddingVertical: 12,
  },
  deleteText: { color: '#FF7A9D', fontSize: 15, fontWeight: '700' },
});
