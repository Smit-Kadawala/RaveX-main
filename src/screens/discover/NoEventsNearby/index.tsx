import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, TextInput, ScrollView, ImageBackground } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const SonarRing = ({ delay }: { delay: number }) => {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(animValue, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    
    const timeout = setTimeout(() => {
      anim.start();
    }, delay);

    return () => {
      clearTimeout(timeout);
      anim.stop();
    };
  }, [animValue, delay]);

  const scale = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 4],
  });

  const opacity = animValue.interpolate({
    inputRange: [0, 0.8, 1],
    outputRange: [0.8, 0.2, 0],
  });

  return (
    <Animated.View 
      style={[
        styles.sonarRing, 
        { 
          transform: [{ scale }],
          opacity,
        }
      ]} 
    />
  );
};

export const NoEventsNearbyScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={styles.ambientGlow} />

      {/* Top Search & Filter Bar */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={20} color="#cac3d8" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search frequencies..."
            placeholderTextColor="rgba(202, 195, 216, 0.6)"
            defaultValue="Underground techno"
          />
          <TouchableOpacity style={styles.clearButton}>
            <MaterialCommunityIcons name="close" size={20} color="#cdbdff" />
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.locationPill}>
            <MaterialCommunityIcons name="map-marker" size={16} color="#cdbdff" />
            <Text style={styles.locationText}>MUMBAI · 50KM RADIUS</Text>
          </View>
          <TouchableOpacity style={styles.editButton}>
            <MaterialCommunityIcons name="pencil" size={18} color="#e5e2e1" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Empty State */}
        <View style={styles.emptyStateContainer}>
          <View style={styles.sonarContainer}>
            <SonarRing delay={0} />
            <SonarRing delay={1000} />
            <SonarRing delay={2000} />
            <View style={styles.sonarCenter}>
              <MaterialCommunityIcons name="map-marker-off-outline" size={32} color="#cac3d8" />
            </View>
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.title}>No frequencies detected.</Text>
            <Text style={styles.description}>
              The underground is quiet in your sector. Expand your radius or check back later.
            </Text>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.expandButton}>
              <MaterialCommunityIcons name="tune" size={20} color="#cdbdff" />
              <Text style={styles.expandButtonText}>Expand Radius</Text>
            </TouchableOpacity>
            
            <TouchableOpacity>
              <Text style={styles.browseLink}>BROWSE ALL EVENTS</Text>
              <View style={styles.browseLinkUnderline} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Section */}
        <View style={styles.featuredSection}>
          <View style={styles.featuredHeader}>
            <View style={styles.featuredIndicator} />
            <Text style={styles.featuredTitle}>Featured Nationwide</Text>
          </View>

          <View style={styles.featuredGrid}>
            
            {/* Card 1 */}
            <View style={styles.featuredCard}>
              <ImageBackground 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_cO7Y1F-eDpUVokPwJ4NQTvGr8MSij6S-hVLUJ6tcqT-QQcehXDk09GsGLCYq4H-JulQdhV2QiQCvxbk59TMNbRT8EXQHS7WkqCce9fSUYS9YmcDfDH3Q0YRbuz9T4W5XzV_EuUzqtx6MET5fegxZu7CVtG7qk6uRKwKJ6zw9Wu4sTJjaphRK9RaoCSpik67hCp6jMnlACK7ewmTOpDFURsVbE0obOpPUlM4dZEq9hAQWJ69RO_ozU-WQIjIm8rtLazxwZ14HqkAR' }}
                style={styles.cardBackground}
                imageStyle={{ opacity: 0.6 }}
              >
                <View style={styles.cardOverlay}>
                  <View style={styles.liveTag}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveTagText}>LIVE NOW</Text>
                  </View>
                  
                  <View style={styles.cardContent}>
                    <Text style={styles.cardLocation}>BERLIN · TRESOR</Text>
                    <Text style={styles.cardTitle}>Neon Resonance</Text>
                    <View style={styles.cardTimeRow}>
                      <MaterialCommunityIcons name="clock-outline" size={16} color="#cac3d8" />
                      <Text style={styles.cardTimeText}>Starts at 23:00</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </View>

            {/* Card 2 */}
            <View style={styles.featuredCard}>
              <ImageBackground 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWajl7lJL1BzeI9BU_Z-iKcO_CNXwCLvitgNVNuAI7Kq7moeqbaPJeqwBz3AovHNJtdLIgImpVynPpKtzeTGcom_9YKNNqVgDxoYimDRhRb-sImOsDq92e7XEYW7ktgxjilLDh33VP84w4tR_KR29-0Yb4EG-JeOE6sC7lV-ZJm7c-BFZAOItyDhAIZ0JCjZIdYSa4Y5QcNU1GICVNDFgb3mBUWkHtJ3ud-ozT0NT3-2k-wSC_dcwjApVZ99htZIhDXJ-gW3MM_Fom' }}
                style={styles.cardBackground}
                imageStyle={{ opacity: 0.6 }}
              >
                <View style={styles.cardOverlay}>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardLocation}>LONDON · PRINTWORKS</Text>
                    <Text style={styles.cardTitle}>Synapse Shift</Text>
                    <View style={styles.cardTimeRow}>
                      <MaterialCommunityIcons name="calendar" size={16} color="#cac3d8" />
                      <Text style={styles.cardTimeText}>Oct 24</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </View>

          </View>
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
  ambientGlow: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    right: '10%',
    height: '60%',
    backgroundColor: 'rgba(205, 189, 255, 0.05)',
    borderRadius: 200,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    backgroundColor: 'rgba(14, 14, 16, 0.6)',
    zIndex: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#494456',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#e5e2e1',
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#201f1f',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 8,
  },
  locationText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#e5e2e1',
    letterSpacing: 1,
  },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#201f1f',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  emptyStateContainer: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  sonarContainer: {
    position: 'relative',
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  sonarRing: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(205, 189, 255, 0.4)',
  },
  sonarCenter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#494456',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#cdbdff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    zIndex: 10,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e5e2e1',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#cac3d8',
    textAlign: 'center',
    lineHeight: 24,
  },
  actionsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 24,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(205, 189, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(205, 189, 255, 0.4)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 24,
    gap: 8,
  },
  expandButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#cdbdff',
  },
  browseLink: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cdbdff',
    letterSpacing: 1.5,
  },
  browseLinkUnderline: {
    height: 1,
    backgroundColor: 'rgba(205, 189, 255, 0.3)',
    marginTop: 4,
  },
  featuredSection: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  featuredHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  featuredIndicator: {
    width: 4,
    height: 24,
    backgroundColor: '#cdbdff',
    marginRight: 12,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  featuredGrid: {
    gap: 16,
  },
  featuredCard: {
    height: 240,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#131313',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardBackground: {
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(14,14,14,0.4)',
    padding: 16,
    justifyContent: 'space-between',
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 175, 211, 0.3)',
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffafd3',
  },
  liveTagText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffafd3',
  },
  cardContent: {
    marginTop: 'auto',
  },
  cardLocation: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#cdbdff',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  cardTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardTimeText: {
    fontSize: 14,
    color: '#cac3d8',
  },
});
