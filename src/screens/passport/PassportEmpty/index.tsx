import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';

export const PassportEmptyScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Background Glows */}
      <View style={[styles.glowLeft, { top: insets.top + 50 }]} />
      <View style={[styles.glowRight, { bottom: 150 }]} />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: 250 }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity>
            <MaterialCommunityIcons name="menu" size={28} color="#cac3d8" />
          </TouchableOpacity>
          <Text style={styles.brandText}>RaveX</Text>
          <TouchableOpacity>
            <MaterialCommunityIcons name="bell-outline" size={28} color="#cac3d8" />
          </TouchableOpacity>
        </View>

        {/* Active Access Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Access</Text>
          <View style={styles.emptyAccessBox}>
            <View style={styles.dashedBorder} />
            <MaterialCommunityIcons name="qrcode-scan" size={40} color="#948ea1" style={{ opacity: 0.5, marginBottom: 8 }} />
            <Text style={styles.emptyAccessText}>No events attended</Text>
          </View>
        </View>

        {/* Collection Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Collection</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {[1, 2, 3].map((item) => (
              <View key={item} style={styles.lockedSlot}>
                <MaterialCommunityIcons name="lock" size={32} color="#494456" />
                <Text style={styles.lockedSlotText}>ATTEND TO UNLOCK</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Achievements Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsGrid}>
            {[1, 2, 3, 4].map((item) => (
              <View key={item} style={styles.achievementBadge}>
                <MaterialCommunityIcons name="lock" size={32} color="#494456" />
              </View>
            ))}
          </View>
        </View>

      </ScrollView>

      {/* Floating CTA */}
      <View style={[styles.floatingCTA, { bottom: insets.bottom + 80 }]}>
        <GlassCard style={styles.ctaCard}>
          <MaterialCommunityIcons name="ticket-confirmation" size={48} color="#cdbdff" style={{ marginBottom: 16 }} />
          <Text style={styles.ctaTitle}>Your passport is empty.</Text>
          <Text style={styles.ctaBody}>Attend your first event to earn your first stamp and start building your underground legacy.</Text>
          <TouchableOpacity style={styles.ctaButton}>
            <Text style={styles.ctaButtonText}>Find Events</Text>
          </TouchableOpacity>
        </GlassCard>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  glowLeft: {
    position: 'absolute',
    left: -50,
    width: 300,
    height: 300,
    backgroundColor: 'rgba(123, 77, 255, 0.1)',
    borderRadius: 150,
    transform: [{ scaleX: 1.2 }],
    shadowColor: '#7b4dff',
    shadowOpacity: 0.8,
    shadowRadius: 100,
  },
  glowRight: {
    position: 'absolute',
    right: -50,
    width: 250,
    height: 250,
    backgroundColor: 'rgba(255, 64, 177, 0.1)',
    borderRadius: 125,
    shadowColor: '#ff40b1',
    shadowOpacity: 0.8,
    shadowRadius: 80,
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
  brandText: {
    fontFamily: 'Sora',
    fontSize: 28,
    fontWeight: '800',
    color: '#cdbdff',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e5e2e1',
    marginBottom: 16,
  },
  emptyAccessBox: {
    height: 180,
    backgroundColor: 'rgba(14, 14, 16, 0.6)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  dashedBorder: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(205, 189, 255, 0.3)',
    borderStyle: 'dashed',
  },
  emptyAccessText: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#948ea1',
  },
  horizontalScroll: {
    gap: 16,
  },
  lockedSlot: {
    width: 140,
    height: 180,
    backgroundColor: '#201f1f',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(73, 68, 86, 0.5)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  lockedSlotText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#948ea1',
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 1,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  achievementBadge: {
    width: '47%',
    aspectRatio: 1,
    backgroundColor: '#201f1f',
    borderRadius: 100, // Make it a circle
    borderWidth: 1,
    borderColor: 'rgba(73, 68, 86, 0.5)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingCTA: {
    position: 'absolute',
    left: 24,
    right: 24,
    zIndex: 40,
  },
  ctaCard: {
    padding: 24,
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(205, 189, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.8,
    shadowRadius: 32,
    elevation: 10,
  },
  ctaTitle: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e5e2e1',
    marginBottom: 8,
    textAlign: 'center',
  },
  ctaBody: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cac3d8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  ctaButton: {
    backgroundColor: '#7b4dff',
    width: '100%',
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
  ctaButtonText: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});
