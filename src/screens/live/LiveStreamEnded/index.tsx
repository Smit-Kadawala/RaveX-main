import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';

const RECENT_VIDEOS = [
  {
    id: '1',
    title: 'Berlin Boiler Set',
    views: '340K Views',
    date: '2 months ago',
    duration: '01:20:00',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCtkwDFeEvoaQyKJRPN1stO9BbfqNvD1R298MIDRohc078-bxv74mDUJ829G8A_1-POOnmU3mBpoxdHVdV2jz_TMeZ1Fo14VeQwKEVRihVhj0meZGugkL1DiwW4d1pMx41uBhv1XHs5RTUSmhJcqePR4LXlEO2iZ6ZdRwXcajAUIQUdFs59wRrTKj_BCvC6L6mWDpKlfloQB2h7qOvCSKzSnTbBPFXpnrzfaTILwPvJsbkC_F5FMFKPwmMffZ6cq3y5_750cDtTYZmC',
  },
  {
    id: '2',
    title: 'Obsidian Bass Mix',
    views: '1.2M Views',
    date: '6 months ago',
    duration: '03:15:22',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDa876gPSXhSvigRhnVSPD7CBOUItov3Uivb2uhQotIUOQdQQKPN2BvSWvDMPuTi4ZHw1F79BxiHBIVewtAVZIGsA5OMGMBMGzlqcCZJaT6GTuVEBt1ckOR-iTzx6EnTVdduI5o9DO5i38Byk6wYiOOPnTWFLJf6czS3urGaxzQvydsQljdinh3BCaTXxve6C8Y0iu_LeZKVfQGXkBLKiu1eFj-3UtqJNtg-FV1NvJeiWSJKGtACEr3Dv-PCGVvchgVXwwVFZ3ZFjW2',
  },
  {
    id: '3',
    title: 'Underground Chronicles',
    views: '89K Views',
    date: '1 week ago',
    duration: '00:58:10',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9aGti82SbVrodBgd1_3NV3ivarb5PWGf01blvKnGvSDO2aX-kQEe7-MqTjjn1dsfNx7Bxv-MXEzo_-i_KtQ0Zb0JB42a4-vjQIUO5baVg_lZzhigjQEW1uvjClw7d4NPe5lBbXKTF0gEYWqSqmrYo4Le95-lwZl78WI2br-5eirgzUUdOspdBRSfkyiJlMu0dBnxOoqwDiGZ3kCwrCa7-OGA7EE2hzG8x-GnP7CLp0Pp7rYkb7Khi4rf0vJJlJuz5RcD-agLvWwAQ',
  },
];

export const LiveStreamEndedScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* Background Image & Overlay */}
      <ImageBackground 
        source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzoqCaeCU0yF3rcAcIlUhJeoyL-lwn_DR-v3R3COqqaGU119FABw10Tf-ckYSQCAUvwRyVFb1DAEhn-zBSW8h_ARXeF-CzvDvFQmoT8G8exvKXxBzO9Hs7O6PRcD61l1TdhuQuNRG_CtFSQZpsmqhEc-c8V_VLXevH2ayspnz5z92eVTTyOF6BWGBvcvdGiNYrMPs9Bjei0WgWdoKDJ6r8qrcYr3QE30z9IDWD5wabvrFqszQhav4wndczeOOO13CyEwpOtpoIGskd' }} 
        style={StyleSheet.absoluteFill}
        blurRadius={20}
      >
        <View style={styles.overlay} />
      </ImageBackground>

      {/* Header */}
      <View style={[styles.header, { marginTop: insets.top || 16 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#e5e2e1" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>RaveX</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Main Card */}
        <View style={styles.centerCardContainer}>
          <GlassCard style={styles.endedCard}>
            <View style={styles.pauseIconContainer}>
              <MaterialCommunityIcons name="pause-circle" size={48} color="#cdbdff" />
            </View>
            <Text style={styles.streamEndedText}>Stream Ended</Text>
            <Text style={styles.streamTitleText}>Techno Rituals: Warehouse Edition</Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Total Viewers</Text>
                <Text style={[styles.statValue, { color: '#cdbdff' }]}>42.8K</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Duration</Text>
                <Text style={[styles.statValue, { color: '#e5e2e1' }]}>02:45:12</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Reactions</Text>
                <Text style={[styles.statValue, { color: '#ffafd3' }]}>8.4K</Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Watch Replay</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Browse Live Now</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>

        {/* More From Section */}
        <View style={styles.moreSection}>
          <View style={styles.moreHeader}>
            <Text style={styles.moreTitle}>
              More from <Text style={{ color: '#cdbdff' }}>@techno_priest</Text>
            </Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>VIEW ALL</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {RECENT_VIDEOS.map((video) => (
              <TouchableOpacity key={video.id} style={styles.videoCard}>
                <View style={styles.thumbnailContainer}>
                  <Image source={{ uri: video.image }} style={styles.thumbnail} />
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{video.duration}</Text>
                  </View>
                </View>
                <Text style={styles.videoTitle}>{video.title}</Text>
                <Text style={styles.videoMeta}>{video.views} • {video.date}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5, 5, 5, 0.7)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
    zIndex: 10,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(14, 14, 16, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'Sora',
    fontSize: 32,
    fontWeight: '800',
    color: '#cdbdff',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  centerCardContainer: {
    paddingHorizontal: 24,
    marginBottom: 64,
  },
  endedCard: {
    padding: 32,
    alignItems: 'center',
    borderRadius: 24,
    shadowColor: '#cdbdff',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  pauseIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(53, 53, 52, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  streamEndedText: {
    fontFamily: 'Sora',
    fontSize: 40,
    fontWeight: '800',
    color: '#e5e2e1',
    marginBottom: 8,
  },
  streamTitleText: {
    fontFamily: 'Sora',
    fontSize: 18,
    color: 'rgba(202, 195, 216, 0.8)',
    marginBottom: 32,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 48,
  },
  statBox: {
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: 'rgba(202, 195, 216, 0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  statValue: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statDivider: {
    width: 1,
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 20,
  },
  actionButtons: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#7b4dff',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  primaryButtonText: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fcf6ff',
  },
  secondaryButton: {
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  secondaryButtonText: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  moreSection: {
    marginTop: 24,
  },
  moreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  moreTitle: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  viewAllText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cdbdff',
    textTransform: 'uppercase',
  },
  horizontalScroll: {
    paddingHorizontal: 24,
    gap: 16,
  },
  videoCard: {
    width: 320,
  },
  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 8,
    backgroundColor: 'rgba(14, 14, 16, 0.6)',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  durationText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  videoTitle: {
    fontFamily: 'Sora',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e5e2e1',
    marginBottom: 4,
  },
  videoMeta: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: 'rgba(202, 195, 216, 0.6)',
  },
});
