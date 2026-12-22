import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChatAvatar,
  ChatBottomSheet,
  ChatListState,
  ConversationListSkeleton,
  ChatSearchInput,
  ConversationListItem,
  SheetAction,
} from '$components/chat';
import { RaveXAlert } from '$components/RaveXAlert';
import { SwipeContainer } from '$components/SwipeContainer';
import type { Conversation, Message } from '$api/chat';
import {
  type InboxAction,
  useChatSearch,
  useInbox,
  useInboxAction,
  useUnreadCount,
} from '$api/chat/hooks';
import { useSessionStore } from '$zustand/session';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { messageTime } from '../../../utils/format';
import { personFromUser, toConversationRow } from '../mappers';
import type { MainStackParamList } from '../../../navigation/types';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';

type Filter = 'All' | 'Requests' | 'Archived';

export const InboxScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const isFocused = useIsFocused();
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Conversation | null>(null);
  const searchQuery = useDebouncedValue(query.trim());

  const inbox = useInbox(
    filter === 'Archived' ? 'archived' : 'main',
    isFocused,
  );
  const unread = useUnreadCount(isFocused);
  const pull = usePullToRefresh(() =>
    Promise.all([inbox.refetch(), unread.refetch()]),
  );
  const search = useChatSearch(searchQuery);
  const inboxAction = useInboxAction();
  const pendingRequests = unread.data?.pending_requests ?? 0;
  const { refetch: refetchInbox } = inbox;
  const { refetch: refetchUnread } = unread;

  // The tab stays mounted, so returning from a chat must refresh explicitly.
  useFocusEffect(
    useCallback(() => {
      refetchInbox();
      refetchUnread();
    }, [refetchInbox, refetchUnread]),
  );

  const conversations = useMemo(() => {
    const items = inbox.data?.pages.flatMap(page => page.items) ?? [];
    const needle = query.trim().toLowerCase();
    return items
      .map(item => ({ source: item, row: toConversationRow(item, myUserId) }))
      .filter(
        ({ row }) =>
          !needle ||
          row.name.toLowerCase().includes(needle) ||
          (row.handle ?? '').toLowerCase().includes(needle) ||
          row.lastMessage.toLowerCase().includes(needle),
      );
  }, [inbox.data, myUserId, query]);
  const messageMatches = useMemo(
    () =>
      searchQuery.length >= 2
        ? (search.data?.pages.flatMap(page => page.items) ?? [])
        : [],
    [search.data, searchQuery],
  );

  const openChat = useCallback(
    (conversationId: string) => navigation.navigate('Chat', { conversationId }),
    [navigation],
  );

  const runAction = (action: InboxAction) => {
    const conversation = selected;
    setSelected(null);
    if (!conversation) return;
    const perform = () =>
      inboxAction.mutate(
        { id: conversation.id, action },
        {
          onError: error =>
            RaveXAlert.alert('Something went wrong', error.message),
        },
      );
    if (action === 'delete')
      RaveXAlert.alert(
        'Delete conversation?',
        'This clears the chat history for you only. It reappears if someone sends a new message.',
        [
          { style: 'cancel', text: 'Cancel' },
          { onPress: perform, style: 'destructive', text: 'Delete' },
        ],
      );
    else perform();
  };

  return (
    <SwipeContainer>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Messages</Text>
            <TouchableOpacity
              accessibilityLabel="Explore friends"
              onPress={() => navigation.navigate('ExploreFriends')}
              style={styles.requestsIcon}
            >
              <MaterialCommunityIcons
                color="#3CD7FF"
                name="account-search-outline"
                size={23}
              />
            </TouchableOpacity>
          </View>
          <ChatSearchInput
            onChangeText={setQuery}
            placeholder="Search messages..."
            value={query}
          />
          <View style={styles.tabs}>
            {(['All', 'Requests', 'Archived'] as Filter[]).map(tab => (
              <Pressable
                key={tab}
                onPress={() =>
                  tab === 'Requests'
                    ? navigation.navigate('MessageRequests')
                    : setFilter(tab)
                }
                style={[styles.tab, filter === tab && styles.tabActive]}
              >
                <Text
                  style={[
                    styles.tabText,
                    filter === tab && styles.tabTextActive,
                  ]}
                >
                  {tab}
                </Text>
                {tab === 'Requests' && pendingRequests > 0 ? (
                  <View style={styles.requestBadge}>
                    <Text style={styles.requestBadgeText}>
                      {pendingRequests > 99 ? '99+' : pendingRequests}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>
        <FlatList
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 106 },
          ]}
          data={conversations}
          keyExtractor={item => item.source.id}
          onEndReached={() => {
            if (inbox.hasNextPage && !inbox.isFetchingNextPage)
              inbox.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              onRefresh={pull.onRefresh}
              refreshing={pull.refreshing}
              tintColor="#CDBDFF"
            />
          }
          renderItem={({ item }) => (
            <ConversationListItem
              conversation={item.row}
              onLongPress={() => setSelected(item.source)}
              onPress={() => openChat(item.source.id)}
            />
          )}
          ListEmptyComponent={
            inbox.isPending ? (
              <ConversationListSkeleton />
            ) : query.trim() && messageMatches.length ? null : (
              <ChatListState
                copy={
                  query.trim()
                    ? 'Try a different name or word.'
                    : filter === 'Archived'
                      ? 'Conversations you archive will stay here.'
                      : 'Tap + to start a conversation.'
                }
                error={inbox.isError}
                icon={
                  query.trim()
                    ? 'magnify'
                    : filter === 'Archived'
                      ? 'archive-outline'
                      : 'message-outline'
                }
                loading={false}
                onRetry={() => inbox.refetch()}
                title={
                  query.trim()
                    ? 'No matches'
                    : filter === 'Archived'
                      ? 'Nothing archived'
                      : 'No conversations yet'
                }
              />
            )
          }
          ListFooterComponent={
            messageMatches.length ? (
              <View>
                <Text style={styles.section}>MESSAGES</Text>
                {messageMatches.map(message => (
                  <MessageMatch
                    key={message.id}
                    message={message}
                    onPress={() => openChat(message.conversation_id)}
                  />
                ))}
              </View>
            ) : null
          }
        />
        <TouchableOpacity
          accessibilityLabel="Start a new message"
          onPress={() => navigation.navigate('NewMessage')}
          style={[styles.fab, { bottom: insets.bottom + 84 }]}
        >
          <MaterialCommunityIcons color="#FCF6FF" name="plus" size={29} />
        </TouchableOpacity>
        <ChatBottomSheet
          onDismiss={() => setSelected(null)}
          visible={Boolean(selected)}
        >
          <SheetAction
            icon="email-mark-as-unread"
            label="Mark as unread"
            onPress={() => runAction('mark-unread')}
            visible={!selected?.archived_at}
          />
          <SheetAction
            icon={selected?.pinned_at ? 'pin-off-outline' : 'pin-outline'}
            label={
              selected?.pinned_at ? 'Unpin conversation' : 'Pin conversation'
            }
            onPress={() => runAction(selected?.pinned_at ? 'unpin' : 'pin')}
            visible={!selected?.archived_at}
          />
          <SheetAction
            icon={selected?.muted ? 'bell-outline' : 'bell-off-outline'}
            label={
              selected?.muted ? 'Unmute notifications' : 'Mute notifications'
            }
            onPress={() => runAction(selected?.muted ? 'unmute' : 'mute')}
          />
          <SheetAction
            icon={
              selected?.archived_at
                ? 'archive-arrow-up-outline'
                : 'archive-outline'
            }
            label={selected?.archived_at ? 'Unarchive' : 'Archive'}
            onPress={() =>
              runAction(selected?.archived_at ? 'unarchive' : 'archive')
            }
          />
          <SheetAction
            danger
            icon="delete-outline"
            label="Delete conversation"
            onPress={() => runAction('delete')}
          />
        </ChatBottomSheet>
      </View>
    </SwipeContainer>
  );
};

const MessageMatch = ({
  message,
  onPress,
}: {
  message: Message;
  onPress: () => void;
}) => {
  const author = personFromUser(message.sender);
  return (
    <TouchableOpacity onPress={onPress} style={styles.match}>
      <ChatAvatar person={author} size={38} />
      <View style={styles.matchCopy}>
        <View style={styles.matchTop}>
          <Text numberOfLines={1} style={styles.matchAuthor}>
            {author.name}
          </Text>
          <Text style={styles.matchTime}>
            {messageTime(message.created_at)}
          </Text>
        </View>
        <Text numberOfLines={2} style={styles.matchBody}>
          {message.body}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#08080B', flex: 1 },
  header: { paddingHorizontal: 20 },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    color: '#FCF6FF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  requestsIcon: { padding: 6 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 8, marginTop: 10 },
  tab: {
    alignItems: 'center',
    backgroundColor: '#141319',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  tabActive: {
    backgroundColor: '#35265F',
    borderColor: '#7B4DFF',
    borderWidth: 1,
  },
  tabText: { color: '#CAC3D8', fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#FCF6FF' },
  requestBadge: {
    alignItems: 'center',
    backgroundColor: '#7B4DFF',
    borderRadius: 99,
    height: 17,
    justifyContent: 'center',
    minWidth: 17,
    paddingHorizontal: 4,
  },
  requestBadgeText: { color: '#FCF6FF', fontSize: 10, fontWeight: '900' },
  list: { flexGrow: 1, paddingTop: 5 },
  section: {
    color: '#948EA1',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginBottom: 4,
    marginLeft: 20,
    marginTop: 14,
  },
  match: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  matchCopy: { flex: 1, marginLeft: 11 },
  matchTop: { flexDirection: 'row' },
  matchAuthor: { color: '#E5E2E1', flex: 1, fontSize: 13, fontWeight: '900' },
  matchTime: { color: '#948EA1', fontSize: 11 },
  matchBody: { color: '#CAC3D8', fontSize: 13, lineHeight: 18, marginTop: 4 },
  fab: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 29,
    elevation: 8,
    height: 58,
    justifyContent: 'center',
    position: 'absolute',
    right: 22,
    shadowColor: '#7B4DFF',
    shadowOpacity: 0.55,
    shadowRadius: 14,
    width: 58,
  },
});
