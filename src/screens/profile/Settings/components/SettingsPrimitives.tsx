import React from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export function SettingsSection({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.group}>{children}</View>
    </View>
  );
}
export function SettingsRow({
  title,
  subtitle,
  value,
  loading = false,
  onPress,
  destructive = false,
  disabled = false,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  loading?: boolean;
  onPress?: () => void;
  destructive?: boolean;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      disabled={!onPress || disabled}
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.row, disabled && styles.disabledRow]}
    >
      <View style={styles.copy}>
        <Text style={[styles.title, destructive && styles.danger]}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {loading ? (
        <View style={styles.valueSkeleton} />
      ) : value ? (
        <Text numberOfLines={1} style={styles.value}>
          {value}
        </Text>
      ) : null}
      {onPress ? (
        <Icon
          name="chevron-right"
          size={20}
          color={destructive ? '#ff5667' : '#91a6c5'}
        />
      ) : null}
    </TouchableOpacity>
  );
}
export function SettingsToggle({
  title,
  subtitle,
  value,
  onChange,
  disabled = false,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={title}
        disabled={disabled}
        style={styles.switch}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#27354a', true: '#9638ff' }}
        thumbColor="#fff"
      />
    </View>
  );
}
export function SettingsSearch({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.search}>
      <Icon name="magnify" size={19} color="#91a6c5" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8191aa"
        style={styles.input}
        returnKeyType="search"
      />
    </View>
  );
}
export function SettingsChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
export function SettingsButton({
  title,
  onPress,
  destructive = false,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  destructive?: boolean;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        destructive && styles.destructive,
        secondary && styles.secondary,
        disabled && styles.disabledRow,
      ]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}
export function SettingsDescription({ children }: React.PropsWithChildren) {
  return <Text style={styles.description}>{children}</Text>;
}
export function SettingsError({
  text,
  onRetry,
}: {
  text: string;
  onRetry: () => void;
}) {
  return (
    <View style={styles.error}>
      <Text style={styles.errorText}>{text}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        hitSlop={10}
        onPress={onRetry}
      >
        <Text style={styles.retry}>Try again</Text>
      </TouchableOpacity>
    </View>
  );
}
export function SettingsEmpty({ children }: React.PropsWithChildren) {
  return <Text style={styles.empty}>{children}</Text>;
}

const styles = StyleSheet.create({
  section: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 10,
    color: '#cba5ff',
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  group: {
    backgroundColor: '#081222',
    borderRadius: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#16243a',
  },
  row: {
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1a2940',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  disabledRow: { opacity: 0.55 },
  copy: { flex: 1, paddingVertical: 8 },
  title: { color: '#f0f3fa', fontSize: 14, fontWeight: '500' },
  subtitle: { color: '#91a6c5', fontSize: 11, marginTop: 3, lineHeight: 15 },
  value: { color: '#91a6c5', fontSize: 11, maxWidth: '48%' },
  valueSkeleton: {
    backgroundColor: 'rgba(145,166,197,0.18)',
    borderRadius: 4,
    height: 9,
    width: 64,
  },
  danger: { color: '#ff5667' },
  // React Native pins the iOS switch to the top of its row.
  switch: { alignSelf: 'center' },
  toggleRow: {
    minHeight: 51,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1a2940',
    flexDirection: 'row',
    alignItems: 'center',
  },
  search: {
    height: 43,
    backgroundColor: '#081222',
    borderColor: '#17243a',
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    marginBottom: 17,
  },
  input: {
    flex: 1,
    color: '#f4f6fb',
    fontSize: 13,
    paddingVertical: 5,
    marginLeft: 7,
  },
  chip: {
    minHeight: 34,
    backgroundColor: '#0a1424',
    borderColor: '#1b2b43',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: '#8228d9', borderColor: '#bd74ff' },
  chipText: { color: '#d0d8e8', fontSize: 11 },
  chipTextSelected: { color: '#fff', fontWeight: '700' },
  button: {
    height: 46,
    borderRadius: 24,
    backgroundColor: '#8c2bee',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 15,
  },
  destructive: { backgroundColor: '#f32d4f' },
  secondary: { backgroundColor: '#101a2a' },
  buttonText: { fontWeight: '700', fontSize: 14, color: '#fff' },
  description: {
    color: '#9fb0cc',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 15,
  },
  error: { alignItems: 'center', gap: 12, paddingVertical: 60 },
  errorText: { color: '#9fb0cc', fontSize: 13, textAlign: 'center' },
  retry: { color: '#d1a6ff', fontSize: 13, fontWeight: '700' },
  empty: {
    color: '#91a6c5',
    fontSize: 12,
    lineHeight: 17,
    paddingVertical: 13,
  },
});
