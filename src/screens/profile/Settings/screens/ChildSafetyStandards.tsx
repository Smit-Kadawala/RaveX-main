import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { openLegalDocument } from '../../../../utils/legalDocuments';
import { SettingsButton } from '../components/SettingsPrimitives';

const rules = [
  'Child sexual abuse and exploitation are prohibited on RaveX.',
  'Creating, sharing, requesting, or possessing child sexual abuse material is prohibited.',
  'Grooming, sexualized contact with minors, and other inappropriate content involving minors are prohibited.',
  'Do not download, copy, forward, or otherwise redistribute suspected abusive material. Report the account or content in the app.',
];

export function ChildSafetyStandards() {
  return (
    <View style={styles.container}>
      <Text style={styles.intro}>
        RaveX does not allow child sexual abuse or exploitation. Use Report a
        Safety Concern to tell us about suspected violations without attaching
        or sharing sensitive media.
      </Text>
      {rules.map(rule => (
        <View key={rule} style={styles.rule}>
          <View style={styles.bullet} />
          <Text style={styles.ruleText}>{rule}</Text>
        </View>
      ))}
      <SettingsButton
        onPress={() => void openLegalDocument('childSafety')}
        secondary
        title="Read the Full Standards"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 24 },
  intro: { color: '#d9dbe5', fontSize: 15, lineHeight: 23, marginBottom: 20 },
  rule: { alignItems: 'flex-start', flexDirection: 'row', marginBottom: 16 },
  bullet: {
    backgroundColor: '#cdbdff',
    borderRadius: 4,
    height: 7,
    marginRight: 12,
    marginTop: 8,
    width: 7,
  },
  ruleText: { color: '#aeb2c2', flex: 1, fontSize: 14, lineHeight: 21 },
});
