import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export const SignalOptionsScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={() => navigation.goBack()} 
      />

      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom || 24 }]}>
        <View style={styles.dragHandle} />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Signal Options</Text>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="close" size={20} color="#cac3d8" />
          </TouchableOpacity>
        </View>

        {/* Options List */}
        <View style={styles.optionsContainer}>
          
          <TouchableOpacity style={styles.optionItem}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons name="eye-off-outline" size={24} color="#cac3d8" />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Hide Signal</Text>
              <Text style={styles.optionDesc}>Remove this from your feed.</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons name="volume-off" size={24} color="#cac3d8" />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Mute Artist</Text>
              <Text style={styles.optionDesc}>Stop seeing content from VXN.</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons name="content-copy" size={24} color="#cac3d8" />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Copy Signal ID</Text>
              <Text style={styles.optionDesc}>Copy raw link to clipboard.</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.optionItem}>
            <View style={[styles.iconContainer, { backgroundColor: 'rgba(255, 180, 171, 0.1)' }]}>
              <MaterialCommunityIcons name="alert-outline" size={24} color="#ffb4ab" />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={[styles.optionTitle, { color: '#ffb4ab' }]}>Report Post</Text>
              <Text style={[styles.optionDesc, { color: 'rgba(255, 180, 171, 0.7)' }]}>Flag for review by admins.</Text>
            </View>
          </TouchableOpacity>

        </View>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  bottomSheet: {
    backgroundColor: 'rgba(19, 19, 19, 0.95)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 10,
  },
  dragHandle: {
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#353534',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  title: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: '700',
    color: '#e5e2e1',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#201f1f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#201f1f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: '600',
    color: '#e5e2e1',
    marginBottom: 4,
  },
  optionDesc: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cac3d8',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginVertical: 8,
  },
});
