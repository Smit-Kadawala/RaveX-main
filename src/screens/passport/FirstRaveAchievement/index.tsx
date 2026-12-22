import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';
import { useReducedMotion } from '../../../hooks/useReducedMotion';

const STAMPS = [
  { id: '1', year: '2023', title: 'Awakenings', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB-nIhblpk_3sE0Kr_v2s7yi9HMx0WCHpMWHv9E7ChZRTe51xFT8Xuoq6RvtHTfOuGQK9V2NIN0zn0uzLfIzN0GLLw-hrilJcr4R05yBrp8tT01WwzNIL6GAFbqYLhJEAs2PeiQvHXWDPY1sNLr5PElNYbUxgwN3XWjxeZFl80ruNPk3KgCuMEGKQWurUcHAG3fP__i8QACc8Fg6cgSwKHoP4NpkHYKLVAQgH7Hig4siUsMxE5WkKghkZIL75WuuiYUx8VyemntMEKy' },
  { id: '2', year: '2022', title: 'Time Warp', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAH7RJyvSW9d8IYbsfg2-JxWwx4vXZlJCUJgUSDhvRfHKxOVAs2K69rphxTomCSi1_VInsa6sIX0vAIfqRYEY2NPKSMik_aVF_GdSLSHIbKfUzjfMJeMIzQTVLwmRllZL1lbXcPOi_wPetQcrki3RfOcKliT97wx-FWdyTq5fYRuNVHdGwf-0c79vQQGYiLwWyA-QOW1V1Mx1uosfgP_JOR6gAGvJMTrF6UsRNbQakGQDunopUYZrTekMCQCa2axDkSVKg1BplQ77me' },
  { id: '3', year: '2021', title: 'Dekmantel', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDnDd0ltdU4LOlGKQOj-PnYdlFOT6uqKjZqPTTOCb2iWV3SntdfVFd_Dloyt0z_kiZJLDWW8wtAd1z9n7LdYSNsqQIpPcUqxTKgywmxUwLQfWJxiJi7xQyc5NkSwqIt5XrpiC-aPn8C7ZHkHK6S3mVfypRDpsWPPSIrnzV3LtTUBwd-9lvnlKLxF3zAToX3IqhymuLdCCwt48t1ERPDcpiyf0CSbuob2xDHMwduSYkVa34z9v5gIuZGr7r-9Ix5TsDfOkFFivB4hZLH' },
  { id: '4', year: '2024', title: 'First Rave', image: 'https://lh3.googleusercontent.com/aida/ADBb0ugSZT1g74aXs9DTm0w1zlB_aBamrjHxRgEuwo6nwQdZS6oHnAvPPZGsWmhrZo5g154Uuo5ABExjpB5AvPyPxlkobwf28bVdIn8cxUInl-6w8fi5zEhXGuc6XUZfw9_ocIBqO2vVs7gR46F5RZUzoWzdrlk-qaw4ZFHeUxt0GTDiYhpbqlEPwLI_bLbAGCatHY-Z_kvvhIIL688uzHQKm0AHwolcY5xktnlynQfCLcSOnq-Rc3vRkvnrK28b' },
];

export const FirstRaveAchievementScreen = () => {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const scalePop = useRef(new Animated.Value(0.5)).current;
  const ringScale = useRef(new Animated.Value(0)).current;
  const ringOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reducedMotion) {
      scalePop.setValue(1);
      ringScale.setValue(2);
      ringOpacity.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.spring(scalePop, {
        toValue: 1,
        tension: 80,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.timing(ringScale, {
        toValue: 2,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(ringOpacity, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    ]).start();
  }, [reducedMotion, scalePop, ringScale, ringOpacity]);

  return (
    <View style={styles.container}>
      {/* Background Glows */}
      <View style={[styles.ambientGlow, { top: 0, left: -50, backgroundColor: 'rgba(123, 77, 255, 0.15)' }]} />
      <View style={[styles.ambientGlow, { top: '30%', right: -50, backgroundColor: 'rgba(255, 64, 177, 0.1)' }]} />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: 120 }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image 
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCUHKCQzwyUjCQ0Pu0V4BZ7qjNo1qIgIu2wpmk-oa6xy6yq3mPDN7q2pR2bj4fHLlZfJsed2Ebly-A6-KLYIc3CqhscVHtPOmuLIS2pn-mkSDtTjQwkBljvopbf23BhVywpWfLoDtrliYmmRGFN9N6sGwfbtOq8qoLW8D5NOofp1z9OJBl0bhcVvxNXOa7Xbvs_ggehAjTrT8l84gE7Odv84fqtng2g6c64ZDql57G8thn21AjSrMMY2_slF6qo9Sc4QQRrpTnFTWcL' }}
              style={styles.headerAvatar}
            />
            <Text style={styles.brandText}>RaveX</Text>
          </View>
          <TouchableOpacity>
            <MaterialCommunityIcons name="bell-outline" size={28} color="#cdbdff" />
          </TouchableOpacity>
        </View>

        {/* Identity Section */}
        <View style={styles.identitySection}>
          <Animated.View style={[styles.avatarWrapper, { transform: [{ scale: scalePop }] }]}>
            <Animated.View style={[styles.neonBurst, { transform: [{ scale: ringScale }], opacity: ringOpacity }]} />
            <Image 
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBAmNODAYrfoP7jgrpFmY2I7R_w3FGFcnnVcnz9t_tLC7lS3f_RUgKuDLdIM2hT8i0i1LRTXO42bzfg4f6akCJROx-AvrqkkC6slyU8XE0RBj6Cz8eezKtpLoAMUk-Z9R6NoGPDKjr7B-4Ruw02a9rvG4RUPPf2eMYzJtaA0IG4eFW39GFybRN5fH-jJ_fmkKJC9Oa1OCrv8G4PNQnbanfETXYs0JK7UezEGoIhvkQTZu68zN3C4mVDz73s4rdkQbAdxYEH5VEKlz9g' }}
              style={styles.mainAvatar}
            />
            <View style={styles.levelBadge}>
              <MaterialCommunityIcons name="lightning-bolt" size={14} color="#3cd7ff" />
              <Text style={styles.levelText}>942</Text>
            </View>
          </Animated.View>

          <Text style={styles.userName}>Alex Nova</Text>
          <Text style={styles.userBio}>Raving since 2019 • Based in Berlin</Text>
          
          <View style={styles.chipsContainer}>
            <View style={styles.chip}>
              <View style={styles.chipDot} />
              <Text style={styles.chipText}>Underground Purist</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>Early Bird</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>Techno Nomad</Text>
            </View>
          </View>
        </View>

        {/* Stats & DNA Row (mocking desktop layout with vertical stack on mobile) */}
        
        {/* Vital Stats */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>Vital Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: '#cdbdff' }]}>47</Text>
              <Text style={styles.statLabel}>Events{'\n'}Attended</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: '#3cd7ff' }]}>12</Text>
              <Text style={styles.statLabel}>Cities{'\n'}Explored</Text>
            </View>
          </View>
        </GlassCard>

        {/* Sonic DNA */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>Sonic DNA</Text>
          <View style={styles.dnaBars}>
            
            <View style={styles.dnaBarContainer}>
              <View style={[styles.dnaFill, { width: '75%', backgroundColor: '#7b4dff' }]} />
              <Text style={styles.dnaText}>Hard Techno (75%)</Text>
            </View>

            <View style={styles.dnaBarContainer}>
              <View style={[styles.dnaFill, { width: '15%', backgroundColor: '#ff40b1' }]} />
              <Text style={styles.dnaText}>Acid (15%)</Text>
            </View>

            <View style={styles.dnaBarContainer}>
              <View style={[styles.dnaFill, { width: '10%', backgroundColor: '#007c96' }]} />
              <Text style={styles.dnaText}>Trance (10%)</Text>
            </View>

          </View>
        </GlassCard>

        {/* Pulse Rate */}
        <GlassCard style={styles.card}>
          <View style={styles.pulseHeader}>
            <View>
              <Text style={styles.cardTitle}>Pulse Rate</Text>
              <Text style={styles.cardSubtitle}>Nightlife frequency over 6 months</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.cardTitle, { color: '#ffafd3' }]}>High</Text>
              <Text style={styles.cardSubtitle}>Current Energy</Text>
            </View>
          </View>

          <View style={styles.pulseGraph}>
            {[20, 40, 60, 30, 10, 50, 80, 40, 70, 90, 100, 60].map((h, i) => (
              <View key={i} style={[
                styles.pulseBar, 
                { height: `${h}%` },
                h >= 80 ? { backgroundColor: '#ff40b1', shadowColor: '#ff40b1', shadowOpacity: 0.5, shadowRadius: 5 } : 
                h >= 60 ? { backgroundColor: '#7b4dff' } : 
                { backgroundColor: '#353534' }
              ]} />
            ))}
          </View>
        </GlassCard>

        {/* Collected Stamps */}
        <GlassCard style={styles.card}>
          <View style={styles.stampsHeader}>
            <MaterialCommunityIcons name="check-decagram" size={24} color="#cdbdff" />
            <Text style={[styles.cardTitle, { marginBottom: 0 }]}>Collected Stamps</Text>
          </View>

          <View style={styles.stampsGrid}>
            {STAMPS.map(stamp => (
              <TouchableOpacity key={stamp.id} style={styles.stampBox}>
                <Image source={{ uri: stamp.image }} style={styles.stampImage} />
                <View style={styles.stampOverlay}>
                  <Text style={[styles.stampYear, { color: stamp.id === '4' ? '#cdbdff' : '#ffafd3' }]}>{stamp.year}</Text>
                  <Text style={styles.stampTitle}>{stamp.title}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#131313',
  },
  ambientGlow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    filter: 'blur(50px)',
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  brandText: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: '800',
    color: '#cdbdff',
  },
  identitySection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 24,
  },
  mainAvatar: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: '#cdbdff',
  },
  neonBurst: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 80,
    borderWidth: 4,
    borderColor: '#cdbdff',
    backgroundColor: 'rgba(205,189,255,0.2)',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    backgroundColor: '#353534',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3cd7ff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelText: {
    fontFamily: 'Sora',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3cd7ff',
  },
  userName: {
    fontFamily: 'Sora',
    fontSize: 36,
    fontWeight: '800',
    color: '#e5e2e1',
    marginBottom: 8,
  },
  userBio: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#cac3d8',
    marginBottom: 16,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#353534',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff40b1',
    marginRight: 6,
  },
  chipText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#e5e2e1',
  },
  card: {
    padding: 24,
    marginBottom: 24,
    borderRadius: 16,
  },
  cardTitle: {
    fontFamily: 'Sora',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e5e2e1',
    marginBottom: 16,
  },
  cardSubtitle: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cac3d8',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1c1b1b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statNumber: {
    fontFamily: 'Sora',
    fontSize: 40,
    fontWeight: '800',
    marginBottom: 4,
  },
  statLabel: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#cac3d8',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  dnaBars: {
    gap: 12,
  },
  dnaBarContainer: {
    width: '100%',
    height: 32,
    backgroundColor: '#1c1b1b',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  dnaFill: {
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
  },
  dnaText: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    textAlignVertical: 'center',
    paddingHorizontal: 16,
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    lineHeight: 32,
  },
  pulseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  pulseGraph: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  pulseBar: {
    flex: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  stampsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  stampsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  stampBox: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  stampImage: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  stampOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  stampYear: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stampTitle: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
