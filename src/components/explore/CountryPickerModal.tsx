import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COUNTRIES } from '$constants';

type Props = {
  visible: boolean;
  value: string;
  onSelect: (code: string) => void;
  onDismiss: () => void;
};

/** Full-screen, searchable list of countries. Returns the ISO code. */
export const CountryPickerModal = ({
  visible,
  value,
  onSelect,
  onDismiss,
}: Props) => {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = React.useState('');

  React.useEffect(() => {
    if (visible) setQuery('');
  }, [visible]);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    const matches = COUNTRIES.filter(
      country =>
        country.name.toLowerCase().includes(q) ||
        country.code.toLowerCase() === q,
    );
    // "ger" lists Germany before Algeria and Niger.
    const rank = (name: string) => (name.toLowerCase().startsWith(q) ? 0 : 1);
    return matches.sort((a, b) => rank(a.name) - rank(b.name));
  }, [query]);

  return (
    <Modal animationType="slide" onRequestClose={onDismiss} visible={visible}>
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Select country</Text>
          <Pressable
            accessibilityLabel="Close"
            accessibilityRole="button"
            hitSlop={10}
            onPress={onDismiss}
            style={styles.close}
          >
            <Icon color="#FCF6FF" name="close" size={23} />
          </Pressable>
        </View>
        <View style={styles.search}>
          <Icon color="#cac3d8" name="magnify" size={22} />
          <TextInput
            accessibilityLabel="Search countries"
            autoCorrect={false}
            onChangeText={setQuery}
            placeholder="Search countries..."
            placeholderTextColor="#858293"
            selectionColor="#FF40B1"
            style={styles.searchInput}
            value={query}
          />
        </View>
        <FlatList
          data={results}
          keyboardShouldPersistTaps="handled"
          keyExtractor={item => item.code}
          ListEmptyComponent={
            <Text style={styles.empty}>No country matches “{query}”.</Text>
          }
          renderItem={({ item }) => {
            const active = item.code === value;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  onSelect(item.code);
                  onDismiss();
                }}
                style={[styles.row, active && styles.rowActive]}
              >
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={styles.name}>{item.name}</Text>
                {active ? (
                  <Icon color="#FF40B1" name="check" size={22} />
                ) : null}
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { backgroundColor: '#0e0e11', flex: 1, paddingHorizontal: 18 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: { color: '#FCF6FF', fontSize: 21, fontWeight: '900' },
  close: {
    alignItems: 'center',
    backgroundColor: '#232329',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  search: {
    alignItems: 'center',
    backgroundColor: '#18181d',
    borderColor: '#494456',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    height: 50,
    marginBottom: 8,
    paddingHorizontal: 14,
  },
  searchInput: {
    color: '#e5e2e1',
    flex: 1,
    fontSize: 16,
    height: '100%',
    marginLeft: 10,
    padding: 0,
  },
  row: {
    alignItems: 'center',
    borderBottomColor: '#232329',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 14,
    minHeight: 54,
    paddingHorizontal: 6,
  },
  rowActive: { backgroundColor: 'rgba(255,64,177,0.08)' },
  flag: { fontSize: 22 },
  name: { color: '#e5e2e1', flex: 1, fontSize: 16, fontWeight: '600' },
  empty: { color: '#cac3d8', marginTop: 30, textAlign: 'center' },
});
