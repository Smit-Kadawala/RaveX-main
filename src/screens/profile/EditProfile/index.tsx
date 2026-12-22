import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../../../navigation/types';
import { ME, useProfile } from '$api/profile/hooks';

export const EditProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const profile = useProfile(ME).data;

  const ItemRow = ({
    title,
    subtitle,
    icon,
    onPress,
  }: {
    title: string;
    subtitle?: string;
    icon?: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity style={styles.itemRow} onPress={onPress}>
      {icon && (
        <View style={styles.iconWrap}>
          <Icon name={icon} size={20} color="#BFC2E4" />
        </View>
      )}
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.itemSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Icon name="chevron-right" size={20} color="#5f5a72" />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={28} color="#FCF6FF" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Text style={styles.headerSubtitle}>Make it yours</Text>
        </View>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <ItemRow
            title="Profile Photo"
            icon="account-circle-outline"
            onPress={() => navigation.navigate('ProfilePhotoFlow')}
          />
          <View style={styles.divider} />
          <ItemRow
            title="Cover Photo"
            icon="image-outline"
            onPress={() => navigation.navigate('CoverPhotoFlow')}
          />
        </View>

        <View style={styles.card}>
          <ItemRow
            title="Name"
            subtitle={profile?.display_name}
            icon="account-outline"
            onPress={() => navigation.navigate('EditName')}
          />
          <View style={styles.divider} />
          <ItemRow
            title="Username"
            subtitle={profile ? `@${profile.handle}` : undefined}
            icon="at"
            onPress={() => navigation.navigate('EditUsername')}
          />
          <View style={styles.divider} />
          <ItemRow
            title="Bio"
            subtitle={profile?.bio || 'Add a bio'}
            icon="text-short"
            onPress={() => navigation.navigate('EditBio')}
          />
          <View style={styles.divider} />
          <ItemRow
            title="Interests"
            subtitle={
              profile?.interests.length
                ? profile.interests.join(' • ')
                : 'Add interests'
            }
            icon="heart-outline"
            onPress={() => navigation.navigate('EditInterests')}
          />
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.saveButtonText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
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
  headerTitleWrap: { alignItems: 'center' },
  headerTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  headerSubtitle: { color: '#BFC2E4', fontSize: 13, marginTop: 2 },
  content: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#101217',
    borderRadius: 16,
    borderColor: '#202535',
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(135, 63, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemContent: { flex: 1 },
  itemTitle: { color: '#FCF6FF', fontSize: 16, fontWeight: '600' },
  itemSubtitle: { color: '#BFC2E4', fontSize: 13, marginTop: 2 },
  divider: {
    height: 1,
    backgroundColor: '#202535',
    marginLeft: 64,
  },
  saveButton: {
    backgroundColor: '#7146EF',
    borderRadius: 99,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '800',
  },
});
