import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { currentUser } from '../../../data/ravex';

export const SharePassportScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const handleShare = () => {
    // Invoke native share sheet
    navigation.goBack();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="close" size={28} color="#FCF6FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share Passport</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        {/* Share Card Container */}
        <View style={styles.cardWrapper}>
          <LinearGradient
            colors={['#101217', '#1A1C29', '#2E224F']}
            style={styles.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardLogo}>RAVEX PASSPORT</Text>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.iconCircle}>
                <Icon name="passport" size={54} color="#7146EF" />
              </View>
              <Text style={styles.displayName}>{currentUser.displayName}'s Journey</Text>
              
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{currentUser.events}</Text>
                  <Text style={styles.statLabel}>Events</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{currentUser.stamps}</Text>
                  <Text style={styles.statLabel}>Stamps</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <View style={styles.actionIconWrap}>
              <Icon name="content-copy" size={24} color="#FCF6FF" />
            </View>
            <Text style={styles.actionText}>Copy Link</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <View style={[styles.actionIconWrap, { backgroundColor: '#7146EF' }]}>
              <Icon name="share-variant" size={24} color="#FCF6FF" />
            </View>
            <Text style={styles.actionText}>Share to...</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  content: { padding: 24, flex: 1, alignItems: 'center' },
  cardWrapper: {
    width: '100%',
    aspectRatio: 0.8,
    borderRadius: 24,
    shadowColor: '#7146EF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 40,
  },
  card: {
    flex: 1,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardHeader: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  cardLogo: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  cardBody: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#101217',
    borderWidth: 1,
    borderColor: '#7146EF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  displayName: {
    color: '#FCF6FF',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 32,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 40,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#FCF6FF',
    fontSize: 32,
    fontWeight: '900',
  },
  statLabel: {
    color: '#BFC2E4',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 24,
  },
  actionButton: {
    alignItems: 'center',
    gap: 8,
  },
  actionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#101217',
    borderWidth: 1,
    borderColor: '#202535',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    color: '#BFC2E4',
    fontSize: 13,
    fontWeight: '600',
  },
});
