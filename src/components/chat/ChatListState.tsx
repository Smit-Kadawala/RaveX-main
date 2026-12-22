import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ConversationListSkeleton } from './ConversationListSkeleton';
import { MessageThreadSkeleton } from './MessageThreadSkeleton';

type Props = {
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  icon: string;
  title: string;
  copy?: string;
  loadingVariant?: 'list' | 'messages';
};

/** Loading, error and empty placeholder shared by the messaging lists. */
export const ChatListState = ({
  loading,
  error,
  onRetry,
  icon,
  title,
  copy,
  loadingVariant = 'list',
}: Props) => {
  if (loading)
    return loadingVariant === 'messages' ? (
      <MessageThreadSkeleton />
    ) : (
      <ConversationListSkeleton />
    );
  return (
    <View style={styles.container}>
      <MaterialCommunityIcons
        color="#494456"
        name={error ? 'wifi-off' : icon}
        size={36}
      />
      <Text style={styles.title}>{error ? 'Couldn’t load this' : title}</Text>
      {error || copy ? (
        <Text style={styles.copy}>
          {error ? 'Check your connection and try again.' : copy}
        </Text>
      ) : null}
      {error && onRetry ? (
        <TouchableOpacity onPress={onRetry} style={styles.retry}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 80 },
  title: {
    color: '#E5E2E1',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 14,
    textAlign: 'center',
  },
  copy: {
    color: '#948EA1',
    fontSize: 13,
    marginTop: 5,
    textAlign: 'center',
  },
  retry: {
    backgroundColor: '#35265F',
    borderColor: '#7B4DFF',
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  retryText: { color: '#FCF6FF', fontSize: 13, fontWeight: '800' },
});
