import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RaveXAlert } from '$components/RaveXAlert';
import { ChatAvatar, ChatListState } from '$components/chat';
import { useChatRequests, useRespondToRequest } from '$api/chat/hooks';
import { useSessionStore } from '$zustand/session';
import { toConversationRow } from '../mappers';
import type { MainStackParamList } from '../../../navigation/types';

type RequestTab = 'People' | 'Groups';

export const MessageRequestsScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const insets = useSafeAreaInsets();
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  const [tab, setTab] = useState<RequestTab>('People');
  const requests = useChatRequests();
  const respond = useRespondToRequest();

  const all = useMemo(
    () =>
      (requests.data?.pages.flatMap(page => page.items) ?? []).map(item => ({
        source: item,
        row: toConversationRow(item, myUserId),
      })),
    [myUserId, requests.data],
  );
  const counts = {
    People: all.filter(item => item.source.kind === 'direct').length,
    Groups: all.filter(item => item.source.kind === 'group').length,
  };
  const items = all.filter(item =>
    tab === 'People'
      ? item.source.kind === 'direct'
      : item.source.kind === 'group',
  );

  const answer = (id: string, accept: boolean, block = false) =>
    respond.mutate(
      { id, accept, block },
      {
        onSuccess: () => {
          if (accept) navigation.navigate('Chat', { conversationId: id });
        },
        onError: error =>
          RaveXAlert.alert('Something went wrong', error.message),
      },
    );

  const confirmDelete = (id: string, name: string) =>
    RaveXAlert.alert(`Delete request from ${name}?`, undefined, [
      { style: 'cancel', text: 'Cancel' },
      { onPress: () => answer(id, false), text: 'Delete' },
      {
        onPress: () => answer(id, false, true),
        style: 'destructive',
        text: 'Delete and block',
      },
    ]);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="chevron-left"
            size={27}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Message Requests</Text>
        <View style={styles.headerSpacer} />
      </View>
      <View style={styles.tabs}>
        {(['People', 'Groups'] as RequestTab[]).map(label => (
          <TouchableOpacity
            key={label}
            onPress={() => setTab(label)}
            style={[styles.tab, tab === label && styles.tabActive]}
          >
            <Text
              style={[styles.tabText, tab === label && styles.tabTextActive]}
            >
              {label}
            </Text>
            {counts[label] ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{counts[label]}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 20 },
        ]}
        data={items}
        keyExtractor={item => item.source.id}
        onEndReached={() => {
          if (requests.hasNextPage && !requests.isFetchingNextPage)
            requests.fetchNextPage();
        }}
        refreshControl={
          <RefreshControl
            onRefresh={() => requests.refetch()}
            refreshing={false}
            tintColor="#CDBDFF"
          />
        }
        ListHeaderComponent={
          <Text style={styles.hint}>
            Messages from people you don’t follow will appear here. You can
            accept or delete the request.
          </Text>
        }
        ListEmptyComponent={
          <ChatListState
            error={requests.isError}
            icon="account-group-outline"
            loading={requests.isPending}
            onRetry={() => requests.refetch()}
            title={`No ${tab.toLowerCase()} requests`}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('Chat', { conversationId: item.source.id })
            }
            style={styles.request}
          >
            <ChatAvatar person={item.row} />
            <View style={styles.copy}>
              <View style={styles.nameRow}>
                <Text numberOfLines={1} style={styles.name}>
                  {item.row.name}
                </Text>
                <Text style={styles.time}>{item.row.timestamp}</Text>
              </View>
              <Text numberOfLines={1} style={styles.message}>
                {item.row.lastMessage}
              </Text>
              <View style={styles.actions}>
                <TouchableOpacity
                  disabled={respond.isPending}
                  onPress={() => answer(item.source.id, true)}
                  style={styles.accept}
                >
                  <Text style={styles.acceptText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={respond.isPending}
                  onPress={() => confirmDelete(item.source.id, item.row.name)}
                  style={styles.delete}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#08080B', flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 14,
  },
  back: { padding: 5 },
  headerSpacer: { width: 37 },
  title: { color: '#FCF6FF', fontSize: 17, fontWeight: '800' },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 20 },
  tab: {
    alignItems: 'center',
    backgroundColor: '#141319',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  tabActive: {
    backgroundColor: '#35265F',
    borderColor: '#7B4DFF',
    borderWidth: 1,
  },
  tabText: { color: '#CAC3D8', fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#FCF6FF' },
  badge: {
    alignItems: 'center',
    backgroundColor: '#494456',
    borderRadius: 99,
    height: 17,
    justifyContent: 'center',
    minWidth: 17,
    paddingHorizontal: 4,
  },
  badgeText: { color: '#FCF6FF', fontSize: 10, fontWeight: '900' },
  list: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16 },
  hint: { color: '#948EA1', fontSize: 12, lineHeight: 17, marginBottom: 16 },
  request: { flexDirection: 'row', paddingVertical: 13 },
  copy: { flex: 1, marginLeft: 12 },
  nameRow: { alignItems: 'center', flexDirection: 'row' },
  name: { color: '#FCF6FF', flex: 1, fontSize: 14, fontWeight: '800' },
  time: { color: '#948EA1', fontSize: 11 },
  message: { color: '#CAC3D8', fontSize: 13, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 9, marginTop: 11 },
  accept: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 7,
    flex: 1,
    paddingVertical: 8,
  },
  acceptText: { color: '#FCF6FF', fontSize: 12, fontWeight: '900' },
  delete: {
    alignItems: 'center',
    backgroundColor: '#202027',
    borderRadius: 7,
    flex: 1,
    paddingVertical: 8,
  },
  deleteText: { color: '#E5E2E1', fontSize: 12, fontWeight: '800' },
});
