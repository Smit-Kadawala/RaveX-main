import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { MainStackParamList } from '../../../navigation/types';
import { useAuth } from '../../../state/AuthContext';
import { AccountSettings, LogOut } from './screens/AccountSettings';
import { BlockedAccounts } from './screens/BlockedAccounts';
import { ChildSafetyStandards } from './screens/ChildSafetyStandards';
import { AboutRaveX, HelpSupport } from './screens/HelpAbout';
import { LocationSettings } from './screens/LocationSettings';
import { LoginSessions } from './screens/LoginSessions';
import { MusicPreferences } from './screens/MusicPreferences';
import { NotificationSettings } from './screens/NotificationSettings';
import { PrivacySettings } from './screens/PrivacySettings';
import { ReportSafetyConcern } from './screens/ReportSafetyConcern';
import { SafetySupport } from './screens/SafetySupport';
import { SelectionSettings } from './screens/SelectionSettings';
import { SettingsHome } from './screens/SettingsHome';
import { SETTINGS_COPY } from './settingsCatalog';
import type { SettingsPage } from './settingsTypes';

type Props = NativeStackScreenProps<MainStackParamList, 'Settings'>;

export const SettingsScreen = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const page = route.params?.page ?? 'main';
  const back = () => navigation.goBack();
  const open = (next: SettingsPage) =>
    navigation.navigate('Settings', { page: next });

  const pageContent = () => {
    switch (page) {
      case 'main':
        return <SettingsHome open={open} />;
      case 'notifications':
        return <NotificationSettings />;
      case 'preferences':
        return <MusicPreferences open={open} />;
      case 'genres':
      case 'artists':
        return <SelectionSettings category={page} onSaved={back} />;
      case 'privacy':
        return <PrivacySettings open={open} />;
      case 'blocked':
        return <BlockedAccounts />;
      case 'location':
        return <LocationSettings />;
      case 'help':
        return <HelpSupport open={open} />;
      case 'safety':
        return <SafetySupport open={open} />;
      case 'reportSafety':
        return <ReportSafetyConcern />;
      case 'childSafety':
        return <ChildSafetyStandards />;
      case 'about':
        return <AboutRaveX />;
      case 'account':
        return <AccountSettings open={open} signOut={() => void signOut()} />;
      case 'sessions':
        return <LoginSessions />;
      case 'logout':
        return <LogOut cancel={back} signOut={() => void signOut()} />;
    }
  };
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={10}
          onPress={back}
          style={styles.back}
        >
          <Icon name="arrow-left" size={21} color="#f7f7fb" />
        </TouchableOpacity>
        <Text numberOfLines={1} style={styles.headerTitle}>
          {SETTINGS_COPY[page]}
        </Text>
        <View style={styles.headerEnd} />
      </View>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 22 },
        ]}
      >
        {pageContent()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#030711' },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
  },
  back: { width: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#f7f6ff', flex: 1 },
  headerEnd: { width: 24 },
  content: { paddingHorizontal: 17, paddingTop: 9 },
});
