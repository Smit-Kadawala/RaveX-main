import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { openLegalDocument } from '../../../../utils/legalDocuments';
import { SettingsRow, SettingsSection } from '../components/SettingsPrimitives';
import { APP_VERSION } from '../settingsCatalog';
import type { SettingsPage } from '../settingsTypes';

const LegalRows = () => (
  <>
    <SettingsRow
      onPress={() => void openLegalDocument('terms')}
      title="Terms of Service"
    />
    <SettingsRow
      onPress={() => void openLegalDocument('privacy')}
      title="Privacy Policy"
    />
  </>
);

export const HelpSupport = ({
  open,
}: {
  open: (page: SettingsPage) => void;
}) => (
  <SettingsSection title="HELP & SUPPORT">
    <SettingsRow
      onPress={() => void openLegalDocument('contact')}
      subtitle="Write to the RaveX team on ravex.live"
      title="Contact Support"
    />
    <SettingsRow onPress={() => open('safety')} title="Safety & Support" />
    <LegalRows />
    <SettingsRow title="App Version" value={`v${APP_VERSION}`} />
  </SettingsSection>
);

export const AboutRaveX = () => (
  <View style={styles.about}>
    <View style={styles.brand}>
      <Icon name="music-note" size={31} color="#d9baff" />
    </View>
    <Text style={styles.brandName}>RaveX</Text>
    <Text style={styles.version}>Version {APP_VERSION}</Text>
    <Text style={styles.heading}>About RaveX</Text>
    <Text style={styles.copy}>
      Discover music, events, artists and people that move you. Find your next
      rave with RaveX.
    </Text>
    <SettingsSection title="LEGAL">
      <LegalRows />
    </SettingsSection>
  </View>
);

const styles = StyleSheet.create({
  about: { paddingTop: 18 },
  brand: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#1b1230',
    borderColor: '#45246e',
    borderRadius: 19,
    borderWidth: 1,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  brandName: {
    color: '#fff',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 10,
    textAlign: 'center',
  },
  version: {
    color: '#8191aa',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  heading: {
    color: '#f0f3fa',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 24,
    textAlign: 'center',
  },
  copy: {
    color: '#9fb0cc',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 18,
    textAlign: 'center',
  },
});
