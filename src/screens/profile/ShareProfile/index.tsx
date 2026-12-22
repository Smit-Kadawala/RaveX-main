import React from 'react';
import {
  Image,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { track } from '$analytics';
import { ME, useProfile } from '$api/profile/hooks';
import { compactNumber } from '../../../utils/format';

const defaultCover = require('../../../assets/profile/sunburn-goa-hero.png');

export const ShareProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const profile = useProfile(ME).data;

  const handleShare = async () => {
    if (!profile) return;
    try {
      const result = await Share.share({
        message: `Find ${profile.display_name || `@${profile.handle}`} on RaveX: @${profile.handle}`,
      });
      if (result.action === Share.sharedAction)
        track('Profile Shared', { profile_id: profile.id });
    } catch {
      // Dismissing the share sheet is not an error worth surfacing.
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="close" size={28} color="#FCF6FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share Profile</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        {/* Share Card Container */}
        <View style={styles.cardWrapper}>
          <View style={styles.card}>
            <Image
              source={
                profile?.cover.url ? { uri: profile.cover.url } : defaultCover
              }
              style={styles.coverImage}
            />
            <LinearGradient
              colors={[
                'rgba(16,18,23,0.2)',
                'rgba(16,18,23,0.9)',
                '#101217',
                '#101217',
              ]}
              style={styles.cardGradient}
              locations={[0, 0.4, 0.6, 1]}
            />

            <View style={styles.cardHeader}>
              <Text style={styles.cardLogo}>
                Rave<Text style={{ color: '#b84dff' }}>X</Text>
              </Text>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.avatarBorder}>
                {profile?.avatar.url ? (
                  <Image
                    source={{ uri: profile.avatar.url }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={[styles.avatar, styles.avatarFallback]}>
                    <Icon color="#CDBDFF" name="account" size={40} />
                  </View>
                )}
              </View>
              <Text style={styles.displayName}>
                {profile?.display_name || profile?.handle}
              </Text>
              <Text style={styles.handle}>
                {profile ? `@${profile.handle}` : ''}
              </Text>
              <Text style={styles.bio}>{profile?.interests.join(' • ')}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {compactNumber(profile?.counts.posts ?? 0)}
                  </Text>
                  <Text style={styles.statLabel}>Posts</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {compactNumber(profile?.counts.events ?? 0)}
                  </Text>
                  <Text style={styles.statLabel}>Events</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {compactNumber(profile?.counts.followers ?? 0)}
                  </Text>
                  <Text style={styles.statLabel}>Followers</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.pagination}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            disabled={!profile}
            onPress={handleShare}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Share via...</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07080B' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FCF6FF', fontSize: 16, fontWeight: '700' },
  content: { padding: 24, flex: 1, alignItems: 'center' },
  cardWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 40,
  },
  card: {
    width: '100%',
    aspectRatio: 0.85,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    backgroundColor: '#101217',
    shadowColor: '#b84dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  coverImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardHeader: {
    width: '100%',
    alignItems: 'flex-start',
    padding: 24,
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  cardLogo: {
    color: '#FCF6FF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 32,
    zIndex: 2,
  },
  avatarBorder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: '#FCF6FF',
    padding: 0,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#1C1B24',
    justifyContent: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  displayName: {
    color: '#FCF6FF',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  handle: {
    color: '#BFC2E4',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  bio: {
    color: '#8A8F9E',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 32,
    paddingHorizontal: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: '#FCF6FF',
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    color: '#8A8F9E',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: '#b84dff',
  },
  actions: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    backgroundColor: '#b84dff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '700',
  },
});
