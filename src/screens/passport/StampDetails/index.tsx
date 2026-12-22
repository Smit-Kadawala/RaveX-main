import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';

export const StampDetailsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <View style={styles.container}>
      {/* Ambient Background */}
      <View style={styles.ambientGlow} />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}>
        
        <GlassCard style={styles.modalCard}>
          {/* Close Button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color="#cac3d8" />
          </TouchableOpacity>

          {/* Top Section: High-Fidelity Badge Display */}
          <View style={styles.badgeSection}>
            <View style={styles.badgeBackgroundGlow} />
            
            <Animated.View style={[styles.badgeContainer, { transform: [{ scale: pulseAnim }] }]}>
              <View style={styles.glowBorderPulse} />
              <Image 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDq_9JrR1yPm84lI4IeLOpiYSOWwAdGXCRQb_PK35yr3yVropQ7ae4of1f354Qfj0OEMxNm2m5FHBujkbnf7hhODzQQEwyqJtvPbQdeVgS9SGiAiv4236Ev0HjJE__PWu5kFBVBOQDtTyX_WbPl5882Zkrf4DNtqQ3esQfP3k7QzJu_UR2aFmtlBemt2iXNsBmgpmYRUOF5MNrJdjrS0pKUxB9R9QqsGA2nI1VgZzEIPan6ytmFfAsTMmDItc7qebfOOFyCiSdD_24' }}
                style={styles.badgeImage}
              />
            </Animated.View>

            {/* Status Pill */}
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>UNLOCKED</Text>
            </View>
          </View>

          {/* Content Section */}
          <View style={styles.contentSection}>
            
            <View style={styles.titleContainer}>
              <Text style={styles.title}>OBLIVION // 004</Text>
              <Text style={styles.subtitle}>PASSPORT STAMP ACQUIRED</Text>
            </View>

            <View style={styles.divider} />

            {/* Event Details */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailBox}>
                <View style={styles.detailHeader}>
                  <MaterialCommunityIcons name="calendar-today" size={14} color="#948ea1" />
                  <Text style={styles.detailLabel}>DATE</Text>
                </View>
                <Text style={styles.detailValue}>Oct 28, 2023</Text>
              </View>

              <View style={styles.detailBox}>
                <View style={styles.detailHeader}>
                  <MaterialCommunityIcons name="map-marker" size={14} color="#948ea1" />
                  <Text style={styles.detailLabel}>LOCATION</Text>
                </View>
                <Text style={styles.detailValue} numberOfLines={1}>Sector 4 Warehouse</Text>
              </View>
            </View>

            {/* Unlock Criteria */}
            <View style={styles.criteriaBox}>
              <View style={styles.criteriaIconContainer}>
                <MaterialCommunityIcons name="check-circle" size={16} color="#ffafd3" />
              </View>
              <View style={styles.criteriaTextContainer}>
                <Text style={styles.criteriaTitle}>Criteria Met</Text>
                <Text style={styles.criteriaBody}>Attended for 4+ hours during peak intensity phase.</Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionContainer}>
              <TouchableOpacity 
                style={styles.primaryButton}
                onPress={() => {
                  // Mock native share sheet for the stamp
                  // In a real app we would use Share.share()
                  navigation.navigate('SharePassport' as never);
                }}
              >
                <MaterialCommunityIcons name="share-variant" size={20} color="#fcf6ff" />
                <Text style={styles.primaryButtonText}>Share Achievement</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.ghostButton} onPress={() => navigation.navigate('Passport' as never)}>
                <Text style={styles.ghostButtonText}>View Digital Passport</Text>
              </TouchableOpacity>
            </View>

          </View>
        </GlassCard>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    justifyContent: 'center',
  },
  ambientGlow: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    width: '80%',
    height: '60%',
    backgroundColor: 'rgba(123, 77, 255, 0.15)',
    borderRadius: 200,
    transform: [{ scaleX: 1.5 }],
    shadowColor: '#7b4dff',
    shadowOpacity: 0.8,
    shadowRadius: 150,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    borderRadius: 24,
    overflow: 'hidden',
    padding: 0,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.8,
    shadowRadius: 40,
    elevation: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(32, 31, 31, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  badgeSection: {
    height: 320,
    backgroundColor: '#0e0e0e',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badgeBackgroundGlow: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(123, 77, 255, 0.1)',
  },
  badgeContainer: {
    width: 192,
    height: 192,
    borderRadius: 96,
    backgroundColor: '#131313',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    zIndex: 10,
  },
  glowBorderPulse: {
    ...StyleSheet.absoluteFill,
    borderRadius: 96,
    borderWidth: 2,
    borderColor: '#ff40b1',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  badgeImage: {
    width: 176,
    height: 176,
    borderRadius: 88,
  },
  statusPill: {
    position: 'absolute',
    bottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(32, 31, 31, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(123, 77, 255, 0.3)',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    zIndex: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff40b1',
    marginRight: 8,
  },
  statusText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffafd3',
    letterSpacing: 1,
  },
  contentSection: {
    padding: 24,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Sora',
    fontSize: 32,
    fontWeight: '800',
    color: '#e5e2e1',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cdbdff',
    letterSpacing: 2,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(148, 142, 161, 0.2)',
    width: '100%',
    marginVertical: 24,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  detailBox: {
    flex: 1,
    backgroundColor: '#1c1b1b',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  detailLabel: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#cac3d8',
    letterSpacing: 1,
  },
  detailValue: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  criteriaBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 64, 177, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 175, 211, 0.2)',
    marginBottom: 32,
  },
  criteriaIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 64, 177, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 2,
  },
  criteriaTextContainer: {
    flex: 1,
  },
  criteriaTitle: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e5e2e1',
    marginBottom: 4,
  },
  criteriaBody: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cac3d8',
    lineHeight: 20,
  },
  actionContainer: {
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7b4dff',
    paddingVertical: 16,
    borderRadius: 30,
    gap: 8,
    shadowColor: '#ff40b1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 5,
  },
  primaryButtonText: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fcf6ff',
  },
  ghostButton: {
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: 'rgba(19, 19, 19, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostButtonText: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#cac3d8',
  },
});
