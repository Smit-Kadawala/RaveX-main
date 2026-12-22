import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';

export const LiveEventScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for the LIVE indicator and energy vibration
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        })
      ])
    ).start();

    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();
  }, [pulseAnim, rotateAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  /*
    TODO: Add Real-time Energy/Pulse Sync
    - Connect to a backend WebSocket to get real-time crowd energy and chat moments.
  */

  return (
    <View style={styles.container}>
      {/* Fake Background Glows */}
      <View style={[styles.bgGlow, { top: -100, left: -50, backgroundColor: '#7b4dff' }]} />
      <View style={[styles.bgGlow, { bottom: -100, right: -50, backgroundColor: '#ff40b1' }]} />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: 150 }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerTitle}>
            <View style={styles.avatarContainer}>
              <Image 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCM_2vfw5EWVzZN141RPADURbAs40SQMiTvY91rUokd-BrA0tUS8jzcRt0L57g6wpgPIkfUZE7sSCJZsQaOxpIId98hyEJ88tNn9jSow2b7m8SWgF25ULN65vnrM6y6rnNiFEdaE5WB8NkzaNn21ZwV7IrZDc8QM6Vo-V_mrGVoGyroEzye4SdpzAQcXxuzTYHKj-tFFVwAGhVToxMLg7xywcXVg9w8WRJCLca1VGoRk4XxNgPt4VmgZ58ne91P_4IPp29nR0kXH1iP' }}
                style={styles.avatar}
              />
            </View>
            <Text style={styles.brandText}>RaveX</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <MaterialCommunityIcons name="bell-outline" size={28} color="#cac3d8" />
          </TouchableOpacity>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.liveChip}>
            <Animated.View style={[styles.liveDot, { transform: [{ scale: pulseAnim }] }]} />
            <Text style={styles.liveChipText}>LIVE AT SECRET LOCATION, BROOKLYN</Text>
          </View>
          <Text style={styles.heroTitle}>OBLIVION // 004</Text>
        </View>

        {/* Stats Chips */}
        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <MaterialCommunityIcons name="account-group" size={16} color="#3cd7ff" />
            <Text style={styles.statText}>1.2K Raving Now</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <MaterialCommunityIcons name="heart" size={16} color="#ffafd3" />
            <Text style={styles.statText}>54 Friends in Pit</Text>
          </GlassCard>
        </View>

        {/* Live Energy Meter */}
        <View style={styles.energyMeterContainer}>
          <View style={styles.energyMeterAura} />
          <View style={styles.energyMeterCircle}>
            {/* Spinning Ring */}
            <Animated.View style={[styles.energyRing, { transform: [{ rotate: spin }] }]} />
            
            <Animated.View style={[styles.energyContent, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.energyValue}>94%</Text>
              <Text style={styles.energyLabel}>ENERGY</Text>
              <View style={styles.peakTag}>
                <Text style={styles.peakTagText}>PEAK</Text>
              </View>
            </Animated.View>
            
            <View style={styles.fluidFill} />
          </View>
        </View>

        {/* Crowd Pulse Visualization */}
        <GlassCard style={styles.pulseContainer}>
          <View style={styles.pulseHeader}>
            <Text style={styles.pulseTitle}>CROWD PULSE</Text>
            <MaterialCommunityIcons name="waveform" size={16} color="#cdbdff" />
          </View>
          <View style={styles.barsContainer}>
            {[40, 80, 100, 60, 30, 90, 50, 75, 40, 80, 100, 60].map((h, i) => (
              <View key={i} style={[styles.bar, { height: `${h}%`, backgroundColor: i % 2 === 0 ? '#cdbdff' : '#ff40b1' }]} />
            ))}
          </View>
        </GlassCard>

        {/* Live Chat / Moments Feed */}
        <View style={styles.momentsFeed}>
          <GlassCard style={[styles.momentCard, { alignSelf: 'flex-start' }]}>
            <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCxmBxom5riC6KQgy1CY3XYRy7k0kbW9Br1iWDHSXSt9z5B7E88xXb6XI_1dWqfbYUOMHwcikmDF21oRB6tgQgXtx00dn2YXh-f0pGQFApvnnsAvDsvuyZFAUy2NRiPfKkGMXwWIqwZzegclmDQPoihlibHbQYgtrUAZekhH7Lf3JfwBhxrEOB2OVx3gdXuQPP91JtMqBsfnFdFAGCaLGZkEFYjkEoZaSWYBOztnFkAj_f4o0KxJJGQyWdVy855LnivW_IJgbzNgU9' }} style={styles.momentAvatar} />
            <View>
              <Text style={styles.momentUser}>@neon_drifter</Text>
              <Text style={styles.momentText}>THE DROP WAS INSANE! 🔥</Text>
            </View>
          </GlassCard>

          <GlassCard style={[styles.momentCard, { alignSelf: 'flex-end', backgroundColor: 'rgba(123, 77, 255, 0.2)' }]}>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.momentUser, { color: '#ffafd3' }]}>@bass_junkie</Text>
              <Text style={styles.momentText}>Vibes are 11/10 right now in the back left.</Text>
            </View>
            <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBf1D66_Mek8VFxF3c4fyVk_Zaqzy9v1WW5w1ECCxase9YCzPqkQHDSN5df5pa4rN6J917vENFb8DdUIbzLOU97txyf6SJfgMxGVrX2d6kv6JU631uVoRGR1h8G88xLS-vevjhob8He79GtIT3r3tnkTWsQJky818gNgowhyQkGmqzPg9bAxxlSw82jx2XjJzKGfRIgc1URVWy775ZGGu7Ckj0QQc5kLH9W7E47zyaqu6FGZjf00_OPQceeu3MV8AV7HFQWtgjNIJxq' }} style={styles.momentAvatar} />
          </GlassCard>

          <GlassCard style={[styles.momentCard, { alignSelf: 'flex-start', opacity: 0.7 }]}>
            <View style={[styles.momentAvatar, { backgroundColor: '#353534', justifyContent: 'center', alignItems: 'center' }]}>
              <MaterialCommunityIcons name="account" size={16} color="#cac3d8" />
            </View>
            <View>
              <Text style={[styles.momentUser, { color: '#948ea1' }]}>@techno_kid</Text>
              <Text style={styles.momentText}>Anyone know the track ID?</Text>
            </View>
          </GlassCard>
        </View>

      </ScrollView>

      {/* Floating Boost Button */}
      <View style={styles.floatingBoostContainer}>
        <TouchableOpacity style={styles.boostButton}>
          <Text style={styles.boostTitle}>TAP TO BOOST ENERGY</Text>
          <View style={styles.boostSubtitleContainer}>
            <Animated.View style={[styles.boostDot, { transform: [{ scale: pulseAnim }] }]} />
            <Text style={styles.boostSubtitle}>CONTRIBUTE TO THE GRID</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    position: 'relative',
  },
  bgGlow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.2,
    ...Platform.select({
      ios: {
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 100,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  brandText: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#cdbdff',
    letterSpacing: -0.5,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 64, 177, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 64, 177, 0.5)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 16,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ff40b1',
    marginRight: 8,
  },
  liveChipText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: '600',
    color: '#ffafd3',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontFamily: 'Sora',
    fontSize: 48,
    fontWeight: '800',
    color: '#e5e2e1',
    textTransform: 'uppercase',
    letterSpacing: -2,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 64, 177, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  statText: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#e5e2e1',
  },
  energyMeterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
    position: 'relative',
  },
  energyMeterAura: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#7b4dff',
    opacity: 0.2,
  },
  energyMeterCircle: {
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 3,
    borderColor: '#201f1f',
    backgroundColor: 'rgba(14, 14, 14, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  energyRing: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 2,
    borderColor: 'rgba(123, 77, 255, 0.4)',
    borderStyle: 'dashed',
  },
  energyContent: {
    alignItems: 'center',
    zIndex: 10,
  },
  energyValue: {
    fontFamily: 'Sora',
    fontSize: 48,
    fontWeight: '900',
    color: '#cdbdff',
    textShadowColor: 'rgba(255, 64, 177, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  energyLabel: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#cac3d8',
    letterSpacing: 3,
    marginTop: 8,
  },
  peakTag: {
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#ff40b1',
    borderRadius: 4,
  },
  peakTagText: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    color: '#fff',
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  fluidFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '94%',
    backgroundColor: 'rgba(123, 77, 255, 0.3)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(123, 77, 255, 0.5)',
  },
  pulseContainer: {
    padding: 16,
    borderRadius: 12,
    height: 100,
    marginBottom: 32,
    borderColor: 'rgba(123, 77, 255, 0.3)',
    borderWidth: 1,
  },
  pulseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    zIndex: 10,
  },
  pulseTitle: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#cac3d8',
    letterSpacing: 1,
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 4,
    zIndex: 10,
  },
  bar: {
    flex: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  momentsFeed: {
    gap: 12,
  },
  momentCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    gap: 12,
    width: '80%',
    alignItems: 'flex-start',
  },
  momentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  momentUser: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    color: '#3cd7ff',
    marginBottom: 2,
  },
  momentText: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#e5e2e1',
  },
  floatingBoostContainer: {
    position: 'absolute',
    bottom: 90, // Above bottom nav
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 40,
  },
  boostButton: {
    backgroundColor: '#7b4dff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#ff40b1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  boostTitle: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  boostSubtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  boostDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#fff',
    marginRight: 6,
  },
  boostSubtitle: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
  },
});
