import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { NeonButton } from '../../../components/NeonButton';
import { useNavigation } from '@react-navigation/native';

const FREQUENCIES = [
  'Techno', 'House', 'Trance', 'Drum & Bass', 'Hardstyle', 
  'Ambient', 'Cyberpunk', 'Acid', 'Psytrance', 'Industrial'
];

export const SelectFrequenciesScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');

  const toggleFrequency = (freq: string) => {
    if (selected.includes(freq)) {
      setSelected(selected.filter(f => f !== freq));
    } else {
      setSelected([...selected, freq]);
    }
    setError('');
  };

  const handleContinue = () => {
    if (selected.length === 0) {
      setError('Please select at least one frequency to tune your experience.');
      return;
    }
    navigation.navigate('Register' as never);
  };

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          Select Your Frequencies
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Tune your algorithm. What genres drive you?
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.pillContainer}>
          {FREQUENCIES.map(freq => {
            const isSelected = selected.includes(freq);
            return (
              <TouchableOpacity
                key={freq}
                onPress={() => toggleFrequency(freq)}
                style={[
                  styles.pill,
                  { borderColor: theme.colors.outline },
                  isSelected && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                ]}
              >
                <Text 
                  style={[
                    styles.pillText, 
                    isSelected && { color: theme.colors.onPrimary, fontWeight: 'bold' }
                  ]}
                >
                  {freq}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {error ? <Text style={[styles.errorText, { color: theme.colors.error }]}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <NeonButton
          mode="contained"
          onPress={handleContinue}
        >
          CONTINUE
        </NeonButton>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    marginTop: 40,
    marginBottom: 32,
  },
  title: {
    fontWeight: '900',
    marginBottom: 8,
  },
  subtitle: {
    opacity: 0.7,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  pillText: {
    fontSize: 16,
  },
  errorText: {
    marginTop: 24,
    fontWeight: 'bold',
  },
  footer: {
    paddingBottom: 24,
  },
});
