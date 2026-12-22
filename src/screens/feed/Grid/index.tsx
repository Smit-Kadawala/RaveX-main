import React from 'react';
import { StyleSheet, View, ScrollView, Image, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { ScreenWrapper } from '../../../components/ScreenWrapper';

const { width } = Dimensions.get('window');
const SPACING = 2;
const ITEM_SIZE = (width - SPACING * 4) / 3;

export const GridScreen = () => {
  // Mock grid data
  const gridItems = Array.from({ length: 18 }).map((_, i) => ({
    id: i.toString(),
    // Using a reliable placeholder for demo
    imageUrl: `https://picsum.photos/seed/${i + 100}/200`,
  }));

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.headerTitle}>
          The Grid
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {gridItems.map((item) => (
            <Image 
              key={item.id}
              source={{ uri: item.imageUrl }}
              style={styles.gridItem}
            />
          ))}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING,
  },
  gridItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    margin: SPACING,
    backgroundColor: '#333', // Placeholder color while loading
  },
});
