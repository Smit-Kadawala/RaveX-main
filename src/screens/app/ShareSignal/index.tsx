import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export const ShareSignalScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Blurred Background Simulation */}
      <View style={styles.backgroundContainer}>
        <ImageBackground 
          source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPvWbNPJT2Vvptd_1dE21i6GOBjKgyKhjCcyjRu2FZIePCdzBXyEBnAovnMZ-OmDu1UJiZFqBWj6R-C3O0t04a6r3aCtRqcNmMaZ9e4g4xnHoS6MNZU6tHahoWGHhA3jWIqF7wJbEeMS_Gbd0NJTYKHerCObEn61Ys0aWpea9QF7p5ju2VfAYyAyenk9RByyzOXHCQ-jLWyY2HM1m2GcKhcScUdVAHX36ZhkkpsMnGN0JI4d-L-IlVVyuz7njhTpMzuK_JUAiBjlA2' }}
          style={styles.backgroundImage}
          blurRadius={10}
        />
        <View style={styles.overlay} />
      </View>

      {/* Bottom Sheet Modal */}
      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.dragHandle} />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Share Signal</Text>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="close" size={20} color="#cac3d8" />
          </TouchableOpacity>
        </View>

        {/* Content Preview */}
        <View style={styles.previewContainer}>
          <ImageBackground 
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAm49EIpl7Lbecjls4GDjRTRuA7313o3JKZ5JqBrhZYhhU9Xr84nxO7aRq0DStKQrEbVWM9Grosmb688Urgy4pHDWSGk_LcHzX6NJW2K0RCLZxeY5q2-WJ18PpHZnZZtBI7_wb0nu814agHL0wJX0PeLqEbIRxifagehNogUiUAHLumz3bSK1-KDx_OPgy4gJIoMKOJzNm7YjdZ_0-kQF8oAq-gZ_OzY66hiHSxBWi03zH1rIjMxTtO6gGH5PNHOIMa_Va3I9cGQROJ' }}
            style={styles.previewImage}
            imageStyle={{ borderRadius: 8 }}
          />
          <View style={styles.previewTextContainer}>
            <Text style={styles.previewTitle} numberOfLines={1}>Midnight Protocol Session</Text>
            <Text style={styles.previewSubtitle}>Live Now</Text>
          </View>
        </View>

        {/* Action Grid */}
        <View style={styles.actionGrid}>
          {/* Action 1 */}
          <TouchableOpacity style={styles.actionItem}>
            <View style={[styles.actionIconContainer, { borderColor: 'transparent' }]}>
              <MaterialCommunityIcons name="link-variant" size={24} color="#cdbdff" />
            </View>
            <Text style={styles.actionText}>Copy Link</Text>
          </TouchableOpacity>

          {/* Action 2 */}
          <TouchableOpacity style={styles.actionItem}>
            <View style={[styles.actionIconContainer, { borderColor: 'transparent' }]}>
              <MaterialCommunityIcons name="send-outline" size={24} color="#3cd7ff" />
            </View>
            <Text style={styles.actionText}>Direct Message</Text>
          </TouchableOpacity>

          {/* Action 3 */}
          <TouchableOpacity style={styles.actionItem}>
            <View style={[styles.actionIconContainer, { borderColor: 'transparent' }]}>
              <MaterialCommunityIcons name="account-group" size={24} color="#ffafd3" />
            </View>
            <Text style={styles.actionText}>Share to Tribe</Text>
          </TouchableOpacity>

          {/* Action 4 */}
          <TouchableOpacity style={styles.actionItem}>
            <View style={[styles.actionIconContainer, { borderColor: 'transparent' }]}>
              <MaterialCommunityIcons name="dots-horizontal" size={24} color="#e5e2e1" />
            </View>
            <Text style={styles.actionText}>More</Text>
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
  backgroundContainer: {
    ...StyleSheet.absoluteFill,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    transform: [{ scale: 1.05 }],
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(19, 19, 19, 0.4)',
  },
  bottomSheet: {
    backgroundColor: 'rgba(19, 19, 19, 0.8)',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 24,
    paddingTop: 16,
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
  },
  dragHandle: {
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#353534',
    alignSelf: 'center',
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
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
  previewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#1c1b1b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    gap: 16,
    marginBottom: 32,
  },
  previewImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  previewTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  previewTitle: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#e5e2e1',
    marginBottom: 4,
  },
  previewSubtitle: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: '600',
    color: '#cdbdff',
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  actionItem: {
    alignItems: 'center',
    width: '22%',
    gap: 8,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#201f1f',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  actionText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: '600',
    color: '#cac3d8',
    textAlign: 'center',
  },
});
