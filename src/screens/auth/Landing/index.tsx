import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Animated,
  Easing,
  Dimensions,
  TouchableOpacity,
  Platform,
  ScrollView,
} from 'react-native';
import { Text } from 'react-native-paper';
import { AppleButton } from '@invertase/react-native-apple-authentication';
import { ScreenWrapper } from '../../../components/ScreenWrapper';

import { LaserShow } from '../../../components/LaserShow';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSocialLogin } from '$api/auth/hooks';
import { openLegalDocument } from '../../../utils/legalDocuments';
import { useAuth } from '../../../state/AuthContext';
import { useAppStore } from '../../../store/useAppStore';
import {
  getAppleAuthRequest,
  getGoogleAuthRequest,
  getSpotifyAuthRequest,
  SocialAuthCancelledError,
} from '$api/auth/socialProviders';

const { width, height } = Dimensions.get('window');

const Ray = ({ angle, color, opacity, thickness = 1 }: any) => {
  return (
    <View
      style={[
        styles.rayBase,
        {
          transform: [{ rotate: angle }],
        },
      ]}
    >
      <View
        style={[
          styles.rayLine,
          { backgroundColor: color, opacity, width: thickness },
        ]}
      />
    </View>
  );
};

export const LandingScreen = () => {
  const { signIn } = useAuth();
  const reducedMotion = useReducedMotion();
  const socialLoginMutation = useSocialLogin();
  const showGrowl = useAppStore(state => state.showGrowl);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const rotateReverseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Background pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Geometric rotation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 40000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.timing(rotateReverseAnim, {
        toValue: 1,
        duration: 30000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, [
    fadeAnim,
    pulseAnim,
    reducedMotion,
    rotateAnim,
    rotateReverseAnim,
    slideAnim,
  ]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spinReverse = rotateReverseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const handleSocialLogin = async (
    provider: 'apple' | 'google' | 'spotify',
  ) => {
    if (socialLoginMutation.isPending) return;
    try {
      const request =
        provider === 'apple'
          ? await getAppleAuthRequest()
          : provider === 'google'
            ? await getGoogleAuthRequest()
            : await getSpotifyAuthRequest();
      const response = await socialLoginMutation.mutateAsync(request);
      signIn(response.is_new_user ?? false, response.user);
    } catch (error: unknown) {
      if (error instanceof SocialAuthCancelledError) return;
      showGrowl(
        error instanceof Error
          ? error.message
          : `Unable to sign in with ${provider[0].toUpperCase()}${provider.slice(1)}. Please try again.`,
        'error',
      );
    }
  };

  return (
    <ScreenWrapper style={styles.container}>
      <LaserShow centerY={0.3} />
      <View style={styles.background}>
        <Animated.View
          style={[styles.geoCenter, { transform: [{ scale: pulseAnim }] }]}
        >
          <View
            style={[
              styles.bgCircle,
              {
                width: 360,
                height: 360,
                borderRadius: 180,
                backgroundColor: '#1a0933',
                opacity: 0.9,
              },
            ]}
          />
          <View
            style={[
              styles.bgCircle,
              {
                width: 220,
                height: 220,
                borderRadius: 110,
                backgroundColor: '#220e42',
                opacity: 0.8,
              },
            ]}
          />
          <View
            style={[
              styles.bgCircle,
              {
                width: 110,
                height: 110,
                borderRadius: 55,
                backgroundColor: '#2d1258',
                opacity: 0.7,
              },
            ]}
          />

          <Animated.View
            style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin }] }]}
          >
            <Ray angle="0deg" color="#7c3aed" opacity={0.5} />
            <Ray angle="45deg" color="#9d4edd" opacity={0.35} />
            <Ray angle="90deg" color="#c084fc" opacity={0.3} />
            <Ray angle="135deg" color="#e879f9" opacity={0.4} />
            <Ray angle="180deg" color="#c084fc" opacity={0.3} />
            <Ray angle="225deg" color="#9d4edd" opacity={0.35} />
            <Ray angle="270deg" color="#7c3aed" opacity={0.5} />
            <Ray angle="315deg" color="#6d28d9" opacity={0.3} />
          </Animated.View>

          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { transform: [{ rotate: spinReverse }] },
            ]}
          >
            <View
              style={[
                styles.bgCircle,
                {
                  width: 360,
                  height: 360,
                  borderRadius: 180,
                  borderColor: '#4c1d95',
                  borderWidth: 1,
                  opacity: 0.4,
                },
              ]}
            />
            <View
              style={[
                styles.bgCircle,
                {
                  width: 260,
                  height: 260,
                  borderRadius: 130,
                  borderColor: '#5b21b6',
                  borderWidth: 1,
                  opacity: 0.35,
                },
              ]}
            />
            <View
              style={[
                styles.bgCircle,
                {
                  width: 160,
                  height: 160,
                  borderRadius: 80,
                  borderColor: '#7c3aed',
                  borderWidth: 1,
                  opacity: 0.3,
                },
              ]}
            />
          </Animated.View>
        </Animated.View>

        <View style={styles.bottomGradientCover} />
      </View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.brandOverlay,
          {
            top: height * 0.3 - 30,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.wordmarkRow}>
          <Text style={styles.wordmarkWhite}>Rave</Text>
          <Text style={styles.wordmarkPurple}>X</Text>
        </View>
        <Text style={[styles.tagline, styles.taglineOverlay]}>
          Your music, your people, your rave.
        </Text>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.heroZone} />

          <View style={styles.bottomZone}>
            <View style={styles.socialStack}>
              {Platform.OS === 'ios' && (
                <AppleButton
                  style={styles.appleSocBtn}
                  buttonStyle={AppleButton.Style.WHITE}
                  buttonType={AppleButton.Type.CONTINUE}
                  cornerRadius={12}
                  onPress={() => void handleSocialLogin('apple')}
                />
              )}
              <View style={styles.socialRow}>
                <TouchableOpacity
                  style={styles.btnSoc}
                  activeOpacity={0.7}
                  disabled={socialLoginMutation.isPending}
                  onPress={() => void handleSocialLogin('google')}
                >
                  <Icon name="google" size={16} color="#4285F4" />
                  <Text style={styles.btnSocLbl}>
                    {socialLoginMutation.isPending
                      ? 'Connecting…'
                      : 'Continue with Google'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.emailHint}>
              Used email before? Continue with Google using the same email.
            </Text>

            <Text style={styles.termsTxt}>
              By continuing you agree to our{' '}
              <Text
                accessibilityRole="link"
                onPress={() => void openLegalDocument('terms')}
                style={styles.termsLink}
              >
                Terms of Service
              </Text>{' '}
              and{' '}
              <Text
                accessibilityRole="link"
                onPress={() => void openLegalDocument('privacy')}
                style={styles.termsLink}
              >
                Privacy Policy
              </Text>
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08060f',
  },
  background: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  brandOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  geoCenter: {
    position: 'absolute',
    top: height * 0.3,
    left: width / 2,
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgCircle: {
    position: 'absolute',
  },
  rayBase: {
    position: 'absolute',
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rayLine: {
    position: 'absolute',
    height: height,
    top: -height / 2,
  },
  bottomGradientCover: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: '#08060f',
    opacity: 0.8,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    zIndex: 10,
  },
  heroZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 8,
  },
  wordmarkWhite: {
    fontSize: 52,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -2,
  },
  wordmarkPurple: {
    fontSize: 52,
    fontWeight: '800',
    color: '#c084fc',
    letterSpacing: -2,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 3,
    // color: 'rgba(255,255,255,0.4)',
    marginBottom: 32,
    textAlign: 'center',
    alignSelf: 'center',
  },
  taglineOverlay: {
    marginBottom: 0,
  },
  bottomZone: {
    gap: 12,
    marginBottom: 20,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 8,
  },
  socialStack: {
    gap: 8,
  },
  appleSocBtn: {
    width: '100%',
    height: 44,
    borderRadius: 12,
  },
  btnSoc: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 0.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnSocLbl: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.5,
  },
  emailHint: {
    textAlign: 'center',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  termsTxt: {
    textAlign: 'center',
    fontSize: 10,
    color: 'rgba(255,255,255,0.3)',
    marginTop: 8,
  },
  termsLink: {
    color: 'rgba(255,255,255,0.5)',
  },
});
