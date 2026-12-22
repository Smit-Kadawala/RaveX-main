import React, { useState } from 'react';
import { FlatList, Image, StyleSheet, TouchableOpacity, View, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';

import { GlassCard } from '../../../components/GlassCard';
import { mockPassportResponse } from '../../../shared/api/passport/mock';

const FILTERS = ['All', '2025', '2024', '2023'];

export const PastEventsListScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const [activeFilter, setActiveFilter] = useState('All');

  const pastEvents = mockPassportResponse.data.events.filter(item => activeFilter === 'All' || item.year === activeFilter);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FCF6FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Past Events</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {FILTERS.map(filter => (
            <TouchableOpacity 
              key={filter}
              style={[styles.filterPill, activeFilter === filter && styles.filterPillActive]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={pastEvents}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.eventWrapper}
            onPress={() => navigation.navigate('PassportEventDetails', { eventId: item.id })}
          >
            <GlassCard style={styles.eventCard} disableMountAnimation>
              <Image source={item.image} style={styles.eventImage} />
              <View style={styles.eventInfo}>
              <Text style={styles.eventDate}>{item.date}</Text>
              <Text style={styles.eventTitle}>{item.title}</Text>
              <Text style={styles.eventVenue}>{item.city}</Text>
              </View>
              <Icon name="chevron-right" size={24} color="#BFC2E4" />
            </GlassCard>
          </TouchableOpacity>
        )}
      />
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
  headerTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  filtersContainer: {
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  filtersScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 12,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  filterPillActive: {
    backgroundColor: 'rgba(113, 70, 239, 0.2)',
    borderColor: '#7146EF',
  },
  filterText: {
    color: '#BFC2E4',
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FCF6FF',
    fontWeight: '800',
  },
  content: {
    padding: 24,
    paddingBottom: 110,
    gap: 16,
  },
  eventWrapper: {
    width: '100%',
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  eventImage: {
    width: 72,
    height: 72,
    borderRadius: 8,
    marginRight: 16,
  },
  eventInfo: {
    flex: 1,
  },
  eventDate: {
    color: '#7146EF',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  eventTitle: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  eventVenue: {
    color: '#BFC2E4',
    fontSize: 13,
    fontWeight: '600',
  },
});
