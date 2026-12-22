import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { explore } from './theme';

export const Loading = () => (
  <View style={styles.box}>
    <ActivityIndicator color={explore.pinkText} />
  </View>
);

/** Empty and error states, with an optional way out. */
export const StateMessage = ({
  icon,
  title,
  text,
  action,
  onAction,
}: {
  icon: string;
  title: string;
  text?: string;
  action?: string;
  onAction?: () => void;
}) => (
  <View style={styles.box}>
    <Icon color={explore.placeholder} name={icon} size={38} />
    <Text style={styles.title}>{title}</Text>
    {text ? <Text style={styles.text}>{text}</Text> : null}
    {action && onAction ? (
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{action}</Text>
      </Pressable>
    ) : null}
  </View>
);

export const LoadError = ({ onRetry }: { onRetry: () => void }) => (
  <StateMessage
    action="Try again"
    icon="wifi-off"
    onAction={onRetry}
    text="Check your connection and try again."
    title="Couldn’t load events"
  />
);

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingHorizontal: 28, paddingVertical: 52 },
  title: {
    color: explore.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 12,
    textAlign: 'center',
  },
  text: {
    color: explore.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    textAlign: 'center',
  },
  button: {
    borderColor: explore.pinkText,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  buttonText: { color: explore.pinkText, fontSize: 14, fontWeight: '800' },
});
