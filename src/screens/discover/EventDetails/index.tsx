import React from 'react';
import {
  ImageBackground,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { RaveXAlert } from '$components/RaveXAlert';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { IconButton, Text } from 'react-native-paper';

import { GlassCard } from '../../../components/GlassCard';
import { NeonButton } from '../../../components/NeonButton';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { events, stamps } from '../../../data/ravex';
import { track } from '$analytics';
import { MainStackParamList } from '../../../navigation/types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type Props = NativeStackScreenProps<MainStackParamList, 'EventDetails'>;

export const EventDetailsScreen = ({ navigation, route }: Props) => {
  const event =
    events.find(item => item.id === route.params?.eventId) ?? events[0];
  const stamp = stamps.find(item => event.id.includes(item.id) && !item.locked);

  return (
    <ScreenWrapper withSafeArea={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <ImageBackground source={event.image} style={styles.hero}>
          <View style={styles.heroOverlay}>
            <View style={styles.topActions}>
              <IconButton
                icon="arrow-left"
                iconColor="#fff"
                onPress={navigation.goBack}
              />
              <IconButton icon="share-variant-outline" iconColor="#fff" />
            </View>
            <View>
              {stamp ? (
                <View style={styles.attendedBadge}>
                  <Icon name="check-circle" size={14} color="#00E5FF" />
                  <Text style={styles.attendedText}>ATTENDED</Text>
                </View>
              ) : (
                <Text style={styles.badge}>TRANSMITTING LIVE</Text>
              )}
              <Text variant="displaySmall" style={styles.title}>
                {event.title.replace(' // ', ' / / ')}
              </Text>
              <Text style={styles.meta}>
                {event.date}
                {' / / '}
                {event.time}
              </Text>
              <Text style={styles.meta}>{event.venue}</Text>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.body}>
          <Text variant="headlineLarge" style={styles.section}>
            THE PROTOCOL
          </Text>
          <GlassCard>
            <Text style={styles.protocol}>
              Initiate sequence 004. We return to the underground for an
              uncompromising auditory assault. High-fidelity sound systems meet
              brutalist architecture in an undisclosed industrial sector.
            </Text>
            <View style={styles.tags}>
              {['TECHNO', 'INDUSTRIAL', 'IMMERSIVE'].map(tag => (
                <Text key={tag} style={styles.tag}>
                  {tag}
                </Text>
              ))}
            </View>
          </GlassCard>

          <Text variant="headlineLarge" style={styles.section}>
            THE LINEUP
          </Text>
          {['Sara Landry', 'David Guetta', 'Axwell'].map((artist, index) => (
            <View key={artist} style={styles.lineupRow}>
              <View style={styles.artistDot} />
              <View>
                <Text variant="titleLarge" style={styles.artist}>
                  {artist}
                </Text>
                <Text style={styles.artistRole}>
                  {index === 0
                    ? 'HEADLINE DEBUT'
                    : index === 1
                      ? 'THE MONOLITH SET'
                      : 'SPECIAL GUEST'}
                </Text>
              </View>
            </View>
          ))}

          {stamp ? (
            <NeonButton
              onPress={() =>
                navigation.navigate('StampDetails', { stampId: stamp.id })
              }
            >
              View My Stamp ↗
            </NeonButton>
          ) : (
            <NeonButton
              onPress={() => {
                const url =
                  event.ticketUrl ??
                  `https://tickets.ravex.partner.com/event/${event.id}`;
                track('Get Tickets Clicked', { event_id: event.id });
                Linking.openURL(url).catch(() =>
                  RaveXAlert.alert(
                    'Unable to open',
                    'Could not open the ticketing partner. Please try again later.',
                  ),
                );
              }}
            >
              Get Tickets ↗
            </NeonButton>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 32,
  },
  hero: {
    height: 390,
  },
  heroOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    flex: 1,
    justifyContent: 'space-between',
    padding: 18,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,175,211,0.25)',
    borderRadius: 999,
    color: '#ffafd3',
    fontWeight: '900',
    letterSpacing: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  attendedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 229, 255, 0.15)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  attendedText: {
    color: '#00E5FF',
    fontWeight: '900',
    letterSpacing: 1,
    fontSize: 12,
  },
  title: {
    color: '#fff',
    fontWeight: '900',
    marginTop: 8,
  },
  meta: {
    color: '#e5e2e1',
    fontWeight: '700',
    marginTop: 6,
  },
  body: {
    padding: 24,
  },
  section: {
    fontWeight: '900',
    marginBottom: 12,
    marginTop: 24,
    opacity: 0.86,
  },
  protocol: {
    color: '#e5e2e1',
    lineHeight: 24,
  },
  tags: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
  },
  tag: {
    backgroundColor: '#2a2a2a',
    borderRadius: 999,
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  lineupRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    marginVertical: 12,
  },
  artistDot: {
    backgroundColor: '#cdbdff',
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  artist: {
    fontWeight: '900',
  },
  artistRole: {
    color: '#cdbdff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
