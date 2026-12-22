import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { track } from '$analytics';
import { RaveXAlert } from '$components/RaveXAlert';
import { ChatAvatar, ChatListState, ChatSearchInput } from '$components/chat';
import { chatApi } from '$api/chat';
import {
  useAddMembers,
  useChatContacts,
  useConversation,
  useCreateConversation,
} from '$api/chat/hooks';
import { useSessionStore } from '$zustand/session';
import { personFromConnection } from '../mappers';
import type { MainStackParamList } from '../../../navigation/types';

const actions = [
  {
    icon: 'account-group-outline',
    label: 'New Group',
    caption: 'Create a group chat',
  },
  {
    icon: 'calendar-blank-outline',
    label: 'New Event Chat',
    caption: 'Chat with event attendees',
  },
  {
    icon: 'account-plus-outline',
    label: 'Invite Friends',
    caption: 'Bring your friends to Signals',
  },
];

type Mode = 'direct' | 'group' | 'add';

export const NewMessageScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProp<MainStackParamList, 'NewMessage'>>();
  const addToConversationId = route.params?.conversationId ?? '';
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  const [mode, setMode] = useState<Mode>(
    addToConversationId ? 'add' : 'direct',
  );
  const [query, setQuery] = useState('');
  const [groupTitle, setGroupTitle] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const postToShare = route.params?.sharePost;

  const contacts = useChatContacts(myUserId);
  const target = useConversation(addToConversationId);
  const createConversation = useCreateConversation();
  const addMembers = useAddMembers();
  const busy = createConversation.isPending || addMembers.isPending;

  const results = useMemo(() => {
    const existing = new Set(target.data?.members?.map(member => member.id));
    const needle = query.trim().toLowerCase();
    return (contacts.data ?? [])
      .filter(person => mode !== 'add' || !existing.has(person.id))
      .map(personFromConnection)
      .filter(
        person =>
          !needle ||
          `${person.name} ${person.handle ?? ''}`
            .toLowerCase()
            .includes(needle),
      );
  }, [contacts.data, mode, query, target.data]);

  const openChat = (userId: string) =>
    createConversation.mutate(
      { kind: 'direct', member_ids: [userId] },
      {
        onSuccess: async conversation => {
          if (postToShare) {
            const handle = postToShare.authorHandle
              ? ` (@${postToShare.authorHandle})`
              : '';
            try {
              await chatApi.sendMessage(conversation.id, {
                client_message_id: `share-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
                body: `Shared a post by ${postToShare.authorName}${handle}${postToShare.caption ? `:\n${postToShare.caption}` : '.'}`,
                metadata: {
                  type: 'post_share',
                  post_id: postToShare.postId,
                },
              });
              track('Post Shared', {
                post_id: postToShare.postId,
                destination: 'chat',
              });
              navigation.replace('Chat', { conversationId: conversation.id });
            } catch (error) {
              RaveXAlert.alert(
                'Couldn’t share post',
                error instanceof Error ? error.message : 'Please try again.',
              );
            }
            return;
          }
          navigation.replace('Chat', { conversationId: conversation.id });
        },
        onError: error =>
          RaveXAlert.alert('Couldn’t start chat', error.message),
      },
    );

  const submit = () => {
    if (!selected.length) return;
    if (mode === 'add')
      addMembers.mutate(
        { conversationId: addToConversationId, userIds: selected },
        {
          onSuccess: () => navigation.goBack(),
          onError: error =>
            RaveXAlert.alert('Couldn’t add members', error.message),
        },
      );
    else
      createConversation.mutate(
        { kind: 'group', title: groupTitle.trim(), member_ids: selected },
        {
          onSuccess: conversation =>
            navigation.replace('Chat', { conversationId: conversation.id }),
          onError: error =>
            RaveXAlert.alert('Couldn’t create group', error.message),
        },
      );
  };

  const toggle = (userId: string) =>
    setSelected(current =>
      current.includes(userId)
        ? current.filter(id => id !== userId)
        : [...current, userId],
    );

  const title =
    postToShare && mode === 'direct'
      ? 'Share post'
      : mode === 'add'
        ? 'Add Members'
        : mode === 'group'
          ? 'New Group'
          : 'New Message';
  const multiSelect = mode !== 'direct';

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          accessibilityLabel={mode === 'group' ? 'Back' : 'Close'}
          onPress={() => {
            if (mode === 'group') {
              setMode('direct');
              setSelected([]);
            } else navigation.goBack();
          }}
          style={styles.headerSide}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name={mode === 'group' ? 'chevron-left' : 'close'}
            size={mode === 'group' ? 28 : 23}
          />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.headerSide}>
          {multiSelect ? (
            busy ? (
              <Text style={styles.submit}>Working…</Text>
            ) : (
              <TouchableOpacity disabled={!selected.length} onPress={submit}>
                <Text
                  style={[styles.submit, !selected.length && styles.disabled]}
                >
                  {mode === 'add' ? 'Add' : 'Create'}
                </Text>
              </TouchableOpacity>
            )
          ) : busy ? (
            <Text style={styles.submit}>Opening…</Text>
          ) : null}
        </View>
      </View>
      {mode === 'group' ? (
        <View style={styles.groupTitle}>
          <TextInput
            maxLength={120}
            onChangeText={setGroupTitle}
            placeholder="Group name (optional)"
            placeholderTextColor="#948EA1"
            selectionColor="#CDBDFF"
            style={styles.groupTitleInput}
            value={groupTitle}
          />
        </View>
      ) : null}
      <View style={styles.search}>
        <ChatSearchInput
          autoFocus={mode === 'direct'}
          onChangeText={setQuery}
          placeholder={
            postToShare ? 'Choose someone to share with...' : 'Search people...'
          }
          value={query}
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={person => person.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        ListHeaderComponent={
          !query && mode === 'direct' ? (
            <>
              <View style={styles.actionList}>
                {actions.map(action => (
                  <TouchableOpacity
                    key={action.label}
                    onPress={
                      action.label === 'New Group'
                        ? () => setMode('group')
                        : undefined
                    }
                    style={styles.action}
                  >
                    <View style={styles.actionIcon}>
                      <MaterialCommunityIcons
                        color="#CDBDFF"
                        name={action.icon}
                        size={22}
                      />
                    </View>
                    <View>
                      <Text style={styles.actionTitle}>{action.label}</Text>
                      <Text style={styles.actionCaption}>{action.caption}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
              {results.length ? (
                <Text style={styles.suggested}>SUGGESTED</Text>
              ) : null}
            </>
          ) : null
        }
        ListEmptyComponent={
          <ChatListState
            copy={
              query
                ? 'Try a different name.'
                : 'Follow people to start chatting with them.'
            }
            error={contacts.isError}
            icon="account-search-outline"
            loading={contacts.isPending}
            onRetry={() => contacts.refetch()}
            title={query ? 'No one found' : 'No one to message yet'}
          />
        }
        renderItem={({ item }) => {
          const isSelected = selected.includes(item.id);
          return (
            <TouchableOpacity
              disabled={busy}
              onPress={() =>
                multiSelect ? toggle(item.id) : openChat(item.id)
              }
              style={styles.person}
            >
              <ChatAvatar person={item} />
              <View style={styles.personCopy}>
                <Text style={styles.personName}>{item.name}</Text>
                {item.handle ? (
                  <Text style={styles.handle}>{item.handle}</Text>
                ) : null}
              </View>
              {multiSelect ? (
                <MaterialCommunityIcons
                  color={isSelected ? '#7B4DFF' : '#948EA1'}
                  name={isSelected ? 'check-circle' : 'circle-outline'}
                  size={22}
                />
              ) : (
                <MaterialCommunityIcons
                  color="#948EA1"
                  name="chevron-right"
                  size={22}
                />
              )}
            </TouchableOpacity>
          );
        }}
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
    paddingHorizontal: 20,
  },
  headerSide: { alignItems: 'flex-start', minWidth: 56 },
  title: { color: '#FCF6FF', fontSize: 17, fontWeight: '800' },
  submit: {
    color: '#3CD7FF',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'right',
    width: 56,
  },
  disabled: { color: '#494456' },
  groupTitle: { marginBottom: 10, paddingHorizontal: 20 },
  groupTitleInput: {
    backgroundColor: '#141319',
    borderRadius: 12,
    color: '#FCF6FF',
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  search: { paddingHorizontal: 20 },
  actionList: { marginTop: 9, paddingHorizontal: 20 },
  action: { alignItems: 'center', flexDirection: 'row', paddingVertical: 12 },
  actionIcon: {
    alignItems: 'center',
    backgroundColor: '#442A90',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    marginRight: 13,
    width: 36,
  },
  actionTitle: { color: '#FCF6FF', fontSize: 14, fontWeight: '800' },
  actionCaption: { color: '#948EA1', fontSize: 12, marginTop: 2 },
  suggested: {
    color: '#948EA1',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginBottom: 4,
    marginLeft: 20,
    marginTop: 14,
  },
  person: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  personCopy: { flex: 1, marginLeft: 12 },
  personName: { color: '#FCF6FF', fontSize: 14, fontWeight: '800' },
  handle: { color: '#948EA1', fontSize: 12, marginTop: 3 },
});
