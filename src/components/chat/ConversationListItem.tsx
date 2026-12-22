import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ChatConversation } from './types';
import { ChatAvatar } from './ChatAvatar';

type Props = {
  conversation: ChatConversation;
  onPress: () => void;
  onLongPress?: () => void;
};

export const ConversationListItem = React.memo(function ConversationListItem({
  conversation,
  onPress,
  onLongPress,
}: Props) {
  const count = conversation.unreadCount ?? 0;
  const unread = count > 0 || Boolean(conversation.markedUnread);
  return (
    <TouchableOpacity
      activeOpacity={0.72}
      onLongPress={onLongPress}
      onPress={onPress}
      style={styles.row}
    >
      <ChatAvatar person={conversation} />
      <View style={styles.copy}>
        <View style={styles.topRow}>
          <Text
            numberOfLines={1}
            style={[styles.name, unread && styles.unreadText]}
          >
            {conversation.name}
          </Text>
          {conversation.muted ? (
            <MaterialCommunityIcons
              color="#948EA1"
              name="bell-off-outline"
              size={13}
              style={styles.flag}
            />
          ) : null}
          {conversation.pinned ? (
            <MaterialCommunityIcons
              color="#948EA1"
              name="pin"
              size={13}
              style={styles.flag}
            />
          ) : null}
          <Text style={[styles.time, unread && styles.timeUnread]}>
            {conversation.timestamp}
          </Text>
        </View>
        <View style={styles.previewRow}>
          <Text
            numberOfLines={1}
            style={[styles.preview, unread && styles.unreadText]}
          >
            {conversation.lastMessage}
          </Text>
          {unread ? (
            <View
              style={[
                styles.badge,
                conversation.muted && styles.badgeMuted,
                !count && styles.dot,
              ]}
            >
              {count ? (
                <Text style={styles.badgeText}>
                  {count > 99 ? '99+' : count}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  copy: { flex: 1, marginLeft: 12 },
  topRow: { alignItems: 'center', flexDirection: 'row', marginBottom: 5 },
  name: {
    color: '#E5E2E1',
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
    marginRight: 6,
  },
  flag: { marginRight: 4 },
  time: {
    color: '#948EA1',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 'auto',
    paddingLeft: 6,
  },
  timeUnread: { color: '#3CD7FF' },
  previewRow: { alignItems: 'center', flexDirection: 'row' },
  preview: {
    color: '#948EA1',
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    marginRight: 8,
  },
  unreadText: { color: '#FCF6FF', fontWeight: '700' },
  badge: {
    alignItems: 'center',
    backgroundColor: '#3CD7FF',
    borderRadius: 99,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 5,
  },
  badgeMuted: { backgroundColor: '#948EA1' },
  dot: { height: 10, minWidth: 10, paddingHorizontal: 0 },
  badgeText: { color: '#08080B', fontSize: 10, fontWeight: '900' },
});
