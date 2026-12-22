import React, { useState } from 'react';
import { Image, ImageBackground, ScrollView, StyleSheet } from 'react-native';
import { IconButton } from 'react-native-paper';
import { UStack, Text } from '$components/standard';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GlassCard } from '../../../components/GlassCard';
import { NeonButton } from '../../../components/NeonButton';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { signals, tribes } from '../../../data/ravex';
import { track } from '$analytics';
import type { MainStackParamList } from '../../../navigation/types';
import { compactNumber } from '../../../utils/format';

type Props = NativeStackScreenProps<MainStackParamList, 'TribeDetails'>;

export const TribeDetailsScreen = ({ navigation, route }: Props) => {
  const tribe =
    tribes.find(item => item.id === route.params?.tribeId) ?? tribes[0];
  const [joined, setJoined] = useState(tribe.joined);

  return (
    <ScreenWrapper withSafeArea={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <ImageBackground source={tribe.image} style={styles.hero}>
          <UStack style={styles.overlay}>
            <UStack style={styles.top}>
              <IconButton
                icon="arrow-left"
                iconColor="#fff"
                onPress={navigation.goBack}
              />
              <IconButton icon="dots-vertical" iconColor="#fff" />
            </UStack>
            <Text style={styles.badge}>
              ● ACTIVE NOW {tribe.genre.toUpperCase()}
            </Text>
            <Text variant="hero" style={styles.title}>
              {tribe.name.toUpperCase()}
            </Text>
            <Text style={styles.copy}>
              A collective forged in the deep underground. Heavy basslines,
              sharp lasers, and global industrial circuit energy.
            </Text>
            <Text style={styles.members}>
              {compactNumber(tribe.members)} members
            </Text>
          </UStack>
        </ImageBackground>

        <UStack style={styles.body}>
          <NeonButton
            mode={joined ? 'outlined' : 'contained'}
            onPress={() => {
              track(joined ? 'Tribe Left' : 'Tribe Joined', {
                tribe_id: tribe.id,
              });
              setJoined(!joined);
            }}
          >
            {joined ? 'Member' : 'Join Tribe'}
          </NeonButton>

          <Text style={styles.section}>Tribe Signal</Text>
          {signals.slice(0, 2).map(signal => (
            <GlassCard key={signal.id} style={styles.post}>
              <UStack style={styles.postHeader}>
                <Image source={signal.avatar} style={styles.avatar} />
                <UStack>
                  <Text style={styles.author}>
                    {signal.author.replace('@', '')}
                  </Text>
                  <Text style={styles.time}>2 hours ago</Text>
                </UStack>
              </UStack>
              <Text style={styles.postBody}>{signal.body}</Text>
              {signal.image ? (
                <Image source={signal.image} style={styles.postImage} />
              ) : null}
              <Text style={styles.metrics}>
                ♡ {signal.likes} □ {signal.comments}
              </Text>
            </GlassCard>
          ))}

          <GlassCard intense>
            <Text style={styles.nextLabel}>NEXT DEPLOYMENT</Text>
            <Text variant="title" style={styles.nextTitle}>
              Monolith Experience
            </Text>
            <Text style={styles.copy}>Dec 20 · Mumbai</Text>
          </GlassCard>
        </UStack>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 110,
  },
  hero: {
    height: 360,
  },
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 18,
  },
  badge: {
    color: '#ffafd3',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  title: {
    color: '#fff',
    fontWeight: '900',
  },
  copy: {
    color: '#e5e2e1',
    lineHeight: 23,
    marginTop: 8,
  },
  members: {
    color: '#fff',
    fontWeight: '900',
    marginTop: 16,
  },
  body: {
    padding: 20,
  },
  section: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    marginVertical: 26,
  },
  post: {
    padding: 20,
  },
  postHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  author: {
    color: '#fff',
    fontWeight: '900',
  },
  time: {
    color: '#cac3d8',
    fontSize: 12,
  },
  postBody: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 23,
    marginTop: 14,
  },
  postImage: {
    borderRadius: 10,
    height: 220,
    marginTop: 16,
    width: '100%',
  },
  metrics: {
    color: '#cac3d8',
    fontWeight: '800',
    marginTop: 14,
  },
  nextLabel: {
    color: '#ffd8e7',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  nextTitle: {
    fontWeight: '900',
    marginTop: 8,
  },
});
