import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatAvatar, ChatListState, ChatSearchInput } from '$components/chat';
import type { Message } from '$api/chat';
import { useChatSearch, useConversationMedia } from '$api/chat/hooks';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { chatTimestamp } from '../../../utils/format';
import { personFromUser } from '../mappers';
import type { MainStackParamList } from '../../../navigation/types';

type Filter = 'Messages' | 'Media' | 'Files';

const isVisualMedia = (message: Message) =>
  message.attachments.some(
    attachment => attachment.kind === 'image' || attachment.kind === 'video',
  );

export const ChatSearchScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<MainStackParamList, 'ChatSearch'>>();
  const conversationId = route.params?.conversationId ?? '';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('Messages');
  const searchQuery = useDebouncedValue(query.trim());

  const search = useChatSearch(searchQuery, conversationId);
  const media = useConversationMedia(conversationId, filter !== 'Messages');

  const results = useMemo(() => {
    if (filter === 'Messages')
      return searchQuery.length >= 2
        ? (search.data?.pages.flatMap(page => page.items) ?? [])
        : [];
    const items = media.data?.pages.flatMap(page => page.items) ?? [];
    return items.filter(message =>
      filter === 'Media' ? isVisualMedia(message) : !isVisualMedia(message),
    );
  }, [filter, media.data, search.data, searchQuery]);

  const active = filter === 'Messages' ? search : media;
  const waitingForQuery = filter === 'Messages' && searchQuery.length < 2;

  return (
    <View style={styles.container}>
      <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="chevron-left"
            size={28}
          />
        </TouchableOpacity>
        <View style={styles.search}>
          <ChatSearchInput
            autoFocus
            onChangeText={setQuery}
            placeholder="Search in this chat..."
            value={query}
          />
        </View>
      </View>
      <View style={styles.filters}>
        {(['Messages', 'Media', 'Files'] as Filter[]).map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.filter, filter === item && styles.activeFilter]}
          >
            <Text
              style={[
                styles.filterText,
                filter === item && styles.activeFilterText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={results}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.results}
        onEndReached={() => {
          if (active.hasNextPage && !active.isFetchingNextPage)
            active.fetchNextPage();
        }}
        ListEmptyComponent={
          <ChatListState
            error={!waitingForQuery && active.isError}
            icon="magnify"
            loading={!waitingForQuery && active.isLoading}
            onRetry={() => active.refetch()}
            title={
              waitingForQuery
                ? 'Search messages'
                : filter === 'Messages'
                  ? 'No matches found'
                  : `No ${filter.toLowerCase()} shared yet`
            }
            copy={waitingForQuery ? 'Type at least 2 characters.' : undefined}
          />
        }
        renderItem={({ item }) => {
          const author = personFromUser(item.sender);
          return (
            <View style={styles.result}>
              <ChatAvatar person={author} size={38} />
              <View style={styles.resultCopy}>
                <View style={styles.resultTop}>
                  <Text numberOfLines={1} style={styles.author}>
                    {author.name}
                  </Text>
                  <Text style={styles.time}>
                    {chatTimestamp(item.created_at)}
                  </Text>
                </View>
                <Text numberOfLines={2} style={styles.body}>
                  {item.body ||
                    item.attachments
                      .map(attachment => attachment.name || attachment.kind)
                      .join(', ')}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#08080B', flex: 1 },
  top: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
  },
  search: { flex: 1 },
  filters: {
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  filter: {
    backgroundColor: '#141319',
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  activeFilter: {
    backgroundColor: '#35265F',
    borderColor: '#7B4DFF',
    borderWidth: 1,
  },
  filterText: { color: '#948EA1', fontSize: 11, fontWeight: '800' },
  activeFilterText: { color: '#FCF6FF' },
  results: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 12 },
  result: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    paddingVertical: 10,
  },
  resultCopy: { flex: 1, marginLeft: 11 },
  resultTop: { flexDirection: 'row' },
  author: { color: '#E5E2E1', flex: 1, fontSize: 13, fontWeight: '900' },
  time: { color: '#948EA1', fontSize: 11 },
  body: { color: '#CAC3D8', fontSize: 13, lineHeight: 18, marginTop: 4 },
});
