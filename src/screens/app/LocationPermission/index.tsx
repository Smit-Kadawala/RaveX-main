/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { useAuth } from '../../../state/AuthContext';
import { useSavePreferences as usePreferencesMutation } from '$api/auth/hooks';
import { onboardingToPreferences } from '$api/auth';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';

export const LocationPermissionScreen = () => {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useAuth();
  const preferencesMutation = usePreferencesMutation();
  const onboardingData = useAppStore(state => state.onboardingData);
  const showGrowl = useAppStore(state => state.showGrowl);
  
  const handleComplete = async (choice: 'enable' | 'not_now' | 'skip') => {
    track('Location Permission Prompt', { choice });
    try {
      await preferencesMutation.mutateAsync(onboardingToPreferences(onboardingData));
      showGrowl('Welcome to the grid!', 'success');
      completeOnboarding();
    } catch (error: any) {
      console.error('Failed to submit preferences', error);
      const msg = error?.message || 'Failed to sync preferences.';
      showGrowl(msg, 'error');
      // Still complete onboarding so the user isn't stuck if the mock API fails
      completeOnboarding();
    }
  };
  
  // Animations
  const ambientScale = new Animated.Value(1);
  const ambientOpacity = new Animated.Value(0.4);
  const card1Anim = new Animated.Value(0);
  const card2Anim = new Animated.Value(0);
  const card3Anim = new Animated.Value(0);

  useEffect(() => {
    // Ambient pulse
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ambientScale, { toValue: 1.05, duration: 2000, useNativeDriver: true }),
          Animated.timing(ambientOpacity, { toValue: 0.6, duration: 2000, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(ambientScale, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.timing(ambientOpacity, { toValue: 0.4, duration: 2000, useNativeDriver: true }),
        ]),
      ])
    ).start();

    // Cards slide in sequence
    Animated.stagger(300, [
      Animated.timing(card1Anim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(card2Anim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(card3Anim, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const getCardStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-16, 0],
        })
      },
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.95, 1],
        })
      }
    ]
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.ambientGlow,
        {
          transform: [{ scale: ambientScale }],
          opacity: ambientOpacity,
        }
      ]} />

      <View style={[styles.main, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 16 }]}>
        
        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, styles.stepActive]} />
          <View style={[styles.stepDot, styles.stepActive]} />
          <View style={[styles.stepDot]} />
        </View>

        {/* Visual / Illustration Area */}
        <View style={styles.illustrationArea}>
          <View style={styles.phoneOutline}>
            <View style={styles.phoneNotch} />
            
            <Animated.View style={[styles.notificationCard, getCardStyle(card1Anim)]}>
              <View style={[styles.iconCircle, { backgroundColor: '#ffb4ab' }]}>
                <MaterialCommunityIcons name="map-marker-radius" size={14} color="#690005" />
              </View>
              <View style={styles.notificationTextContainer}>
                <Text style={styles.notificationTitle}>📍 nearby event</Text>
                <Text style={styles.notificationDesc}>Warehouse rave 2km away</Text>
              </View>
            </Animated.View>

            <Animated.View style={[styles.notificationCard, getCardStyle(card2Anim)]}>
              <View style={[styles.iconCircle, { backgroundColor: '#3cd7ff' }]}>
                <MaterialCommunityIcons name="eye-outline" size={14} color="#001f27" />
              </View>
              <View style={styles.notificationTextContainer}>
                <Text style={styles.notificationTitle}>👁 secret location</Text>
                <Text style={styles.notificationDesc}>Coordinates unlocked</Text>
              </View>
            </Animated.View>

            <Animated.View style={[styles.notificationCard, getCardStyle(card3Anim)]}>
              <View style={[styles.iconCircle, { backgroundColor: '#ffafd3' }]}>
                <MaterialCommunityIcons name="account-group" size={14} color="#620040" />
              </View>
              <View style={styles.notificationTextContainer}>
                <Text style={styles.notificationTitle}>👥 tribe radar</Text>
                <Text style={styles.notificationDesc}>5 members are nearby</Text>
              </View>
            </Animated.View>

          </View>
        </View>

        {/* Content Area */}
        <View style={styles.contentArea}>
          <Text style={styles.title}>Find the Underground.</Text>
          <Text style={styles.description}>
            Discover nearby secret events, pop-up sets, and localize tribe signals when you share your location.
          </Text>

          <View style={styles.chipsContainer}>
            <View style={[styles.chip, { backgroundColor: 'rgba(60, 215, 255, 0.2)', borderColor: 'rgba(60, 215, 255, 0.3)' }]}>
              <Text style={[styles.chipText, { color: '#3cd7ff' }]}>NEARBY EVENTS</Text>
            </View>
            <View style={[styles.chip, { backgroundColor: 'rgba(255, 175, 211, 0.2)', borderColor: 'rgba(255, 175, 211, 0.3)' }]}>
              <Text style={[styles.chipText, { color: '#ffafd3' }]}>SECRET LOCATIONS</Text>
            </View>
            <View style={[styles.chip, { backgroundColor: 'rgba(205, 189, 255, 0.2)', borderColor: 'rgba(205, 189, 255, 0.3)' }]}>
              <Text style={[styles.chipText, { color: '#cdbdff' }]}>TRIBE RADAR</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[styles.primaryButton, preferencesMutation.isPending && { opacity: 0.7 }]} 
            onPress={() => handleComplete('enable')}
            disabled={preferencesMutation.isPending}
          >
            <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.primaryButtonText}>
              {preferencesMutation.isPending ? 'Connecting...' : 'Enable Location'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => handleComplete('not_now')} disabled={preferencesMutation.isPending}>
            <Text style={styles.secondaryButtonText}>Not now</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.footerLink} onPress={() => handleComplete('skip')} disabled={preferencesMutation.isPending}>
            <Text style={styles.footerLinkText}>Enter the Grid</Text>
            <MaterialCommunityIcons name="arrow-right" size={16} color="#cdbdff" />
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  ambientGlow: {
    position: 'absolute',
    top: '20%',
    alignSelf: 'center',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#7b4dff',
    filter: 'blur(100px)',
  },
  main: {
    flex: 1,
    paddingHorizontal: 24,
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 32,
  },
  stepDot: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(205, 189, 255, 0.3)',
  },
  stepActive: {
    backgroundColor: '#cdbdff',
    shadowColor: '#cdbdff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  illustrationArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  phoneOutline: {
    width: 220,
    height: 340,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 32,
    backgroundColor: 'rgba(53, 53, 52, 0.2)',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 24,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    overflow: 'hidden',
  },
  phoneNotch: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 80,
    height: 20,
    backgroundColor: '#353534',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  notificationCard: {
    width: '100%',
    backgroundColor: 'rgba(53, 53, 52, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: '600',
    color: '#e5e2e1',
    marginBottom: 4,
  },
  notificationDesc: {
    fontFamily: 'Sora',
    fontSize: 10,
    color: '#cac3d8',
  },
  contentArea: {
    alignItems: 'center',
    marginTop: 32,
    gap: 16,
  },
  title: {
    fontFamily: 'Sora',
    fontSize: 36,
    fontWeight: '800',
    color: '#e5e2e1',
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#cac3d8',
    textAlign: 'center',
    lineHeight: 24,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  actionsContainer: {
    marginTop: 32,
    gap: 8,
    marginBottom: 16,
  },
  primaryButton: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#7b4dff', // Gradients require a library, using solid for now
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  buttonIcon: {
    marginRight: 4,
  },
  primaryButtonText: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: '700',
    color: '#cac3d8',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  footerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerLinkText: {
    fontFamily: 'Sora',
    fontSize: 14,
    fontWeight: '700',
    color: '#cdbdff',
  },
});
