import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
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
import { RaveXAlert } from '$components/RaveXAlert';
import { ChatAvatar, ChatListState } from '$components/chat';
import { socialApi } from '$api/social';
import {
  useConversation,
  useInboxAction,
  useLeaveConversation,
  usePinnedMessages,
  useUpdateConversation,
} from '$api/chat/hooks';
import { useSessionStore } from '$zustand/session';
import {
  conversationPerson,
  displayName,
  membersLabel,
  personFromUser,
} from '../mappers';
import type { MainStackParamList } from '../../../navigation/types';

export const ConversationDetailsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const route =
    useRoute<RouteProp<MainStackParamList, 'ConversationDetails'>>();
  const conversationId = route.params?.conversationId ?? '';
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  const conversationQuery = useConversation(conversationId);
  const pinned = usePinnedMessages(conversationId);
  const inboxAction = useInboxAction();
  const leave = useLeaveConversation();
  const updateConversation = useUpdateConversation();
  const [renameVisible, setRenameVisible] = useState(false);
  const [groupTitle, setGroupTitle] = useState('');

  const conversation = conversationQuery.data;
  if (!conversation)
    return (
      <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.headerBack}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="chevron-left"
            size={28}
          />
        </TouchableOpacity>
        <ChatListState
          error={conversationQuery.isError}
          icon="message-outline"
          loading={conversationQuery.isPending}
          onRetry={() => conversationQuery.refetch()}
          title="Conversation not found"
        />
      </View>
    );

  const person = conversationPerson(conversation, myUserId);
  const isGroup = conversation.kind === 'group';
  const myRole = conversation.members?.find(
    member => member.id === myUserId,
  )?.role;
  const canManage = myRole === 'owner' || myRole === 'admin';
  const trimmedGroupTitle = groupTitle.trim();

  const openRename = () => {
    setGroupTitle(conversation.title);
    setRenameVisible(true);
  };

  const saveGroupTitle = () => {
    if (!trimmedGroupTitle || trimmedGroupTitle.length > 120) {
      RaveXAlert.alert(
        'Enter a group name',
        'Group names must be 1–120 characters.',
      );
      return;
    }
    if (trimmedGroupTitle === conversation.title.trim()) {
      setRenameVisible(false);
      return;
    }
    updateConversation.mutate(
      { conversationId, title: trimmedGroupTitle },
      {
        onSuccess: () => setRenameVisible(false),
        onError: error =>
          RaveXAlert.alert('Couldn’t rename group', error.message),
      },
    );
  };

  const toggleMute = () =>
    inboxAction.mutate(
      { id: conversationId, action: conversation.muted ? 'unmute' : 'mute' },
      {
        onError: error =>
          RaveXAlert.alert('Something went wrong', error.message),
      },
    );

  const leaveGroup = () =>
    RaveXAlert.alert('Leave group?', 'You will stop receiving its messages.', [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Leave',
        onPress: () =>
          leave.mutate(
            { conversationId, userId: myUserId },
            {
              onSuccess: () => navigation.popToTop(),
              onError: error =>
                RaveXAlert.alert('Couldn’t leave group', error.message),
            },
          ),
      },
    ]);

  const blockPeer = () => {
    const peer = conversation.peer;
    if (!peer) return;
    RaveXAlert.alert(
      `Block ${displayName(peer)}?`,
      'They won’t be able to message you.',
      [
        { style: 'cancel', text: 'Cancel' },
        {
          style: 'destructive',
          text: 'Block',
          onPress: () =>
            socialApi
              .toggleBlock(peer.id, false)
              .then(() => navigation.popToTop())
              .catch(error =>
                RaveXAlert.alert('Couldn’t block', error.message),
              ),
        },
      ],
    );
  };

  const deleteChat = () =>
    RaveXAlert.alert(
      'Delete conversation?',
      'This clears the chat history for you only.',
      [
        { style: 'cancel', text: 'Cancel' },
        {
          style: 'destructive',
          text: 'Delete',
          onPress: () =>
            inboxAction.mutate(
              { id: conversationId, action: 'delete' },
              {
                onSuccess: () => navigation.popToTop(),
                onError: error =>
                  RaveXAlert.alert('Something went wrong', error.message),
              },
            ),
        },
      ],
    );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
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
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}>
        <View style={styles.hero}>
          <ChatAvatar person={person} size={76} />
          <View style={styles.nameRow}>
            <Text style={styles.name}>{person.name}</Text>
            {isGroup && canManage ? (
              <TouchableOpacity
                accessibilityLabel="Edit group name"
                onPress={openRename}
                style={styles.editNameButton}
              >
                <MaterialCommunityIcons
                  color="#CDBDFF"
                  name="pencil-outline"
                  size={18}
                />
              </TouchableOpacity>
            ) : null}
          </View>
          <Text style={styles.members}>
            {isGroup ? membersLabel(conversation.member_count) : person.handle}
          </Text>
          {conversation.description ? (
            <Text style={styles.description}>{conversation.description}</Text>
          ) : null}
        </View>
        <View style={styles.shortcuts}>
          <Shortcut
            icon={conversation.muted ? 'bell-off-outline' : 'bell-outline'}
            label={conversation.muted ? 'Unmute' : 'Mute'}
            onPress={toggleMute}
          />
          {!isGroup && conversation.peer ? (
            <Shortcut
              icon="account-outline"
              label="Profile"
              onPress={() =>
                conversation.peer &&
                navigation.navigate('UserProfile', {
                  handle: conversation.peer.handle,
                  userId: conversation.peer.id,
                })
              }
            />
          ) : null}
          {isGroup && canManage ? (
            <Shortcut
              icon="account-plus-outline"
              label="Add"
              onPress={() =>
                navigation.navigate('NewMessage', { conversationId })
              }
            />
          ) : null}
          <Shortcut
            icon="magnify"
            label="Search"
            onPress={() =>
              navigation.navigate('ChatSearch', { conversationId })
            }
          />
        </View>
        {pinned.data?.length ? (
          <>
            <Text style={styles.section}>
              PINNED MESSAGES · {pinned.data.length}
            </Text>
            {pinned.data.map(message => (
              <View key={message.id} style={styles.row}>
                <MaterialCommunityIcons color="#E5E2E1" name="pin" size={17} />
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>
                    {displayName(message.sender)}
                  </Text>
                  <Text numberOfLines={2} style={styles.rowSubtitle}>
                    {message.body || 'Attachment'}
                  </Text>
                </View>
              </View>
            ))}
          </>
        ) : null}
        {isGroup ? (
          <>
            <Text style={styles.section}>
              MEMBERS · {conversation.member_count}
            </Text>
            {conversation.members?.map(member => (
              <TouchableOpacity
                key={member.id}
                onPress={() =>
                  navigation.navigate('UserProfile', {
                    handle: member.handle,
                    userId: member.id,
                  })
                }
                style={styles.row}
              >
                <ChatAvatar person={personFromUser(member)} size={36} />
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>
                    {member.id === myUserId ? 'You' : displayName(member)}
                  </Text>
                  <Text style={styles.rowSubtitle}>@{member.handle}</Text>
                </View>
                {member.role !== 'member' ? (
                  <Text style={styles.role}>{member.role}</Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </>
        ) : null}
        {isGroup ? (
          myRole !== 'owner' ? (
            <DangerButton
              icon="exit-to-app"
              label="Leave Group"
              onPress={leaveGroup}
            />
          ) : null
        ) : (
          <DangerButton icon="block-helper" label="Block" onPress={blockPeer} />
        )}
        <DangerButton
          icon="delete-outline"
          label="Delete Conversation"
          onPress={deleteChat}
        />
      </ScrollView>
      <Modal
        animationType="fade"
        onRequestClose={() => setRenameVisible(false)}
        transparent
        visible={renameVisible}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.renameModal}>
            <Text style={styles.renameTitle}>Edit group name</Text>
            <TextInput
              autoFocus
              maxLength={120}
              onChangeText={setGroupTitle}
              onSubmitEditing={saveGroupTitle}
              placeholder="Group name"
              placeholderTextColor="#777181"
              returnKeyType="done"
              selectTextOnFocus
              selectionColor="#CDBDFF"
              style={styles.renameInput}
              value={groupTitle}
            />
            <View style={styles.renameActions}>
              <TouchableOpacity
                disabled={updateConversation.isPending}
                onPress={() => setRenameVisible(false)}
                style={styles.renameAction}
              >
                <Text style={styles.renameCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={
                  !trimmedGroupTitle ||
                  updateConversation.isPending ||
                  trimmedGroupTitle === conversation.title.trim()
                }
                onPress={saveGroupTitle}
                style={[
                  styles.renameAction,
                  styles.renameSave,
                  (!trimmedGroupTitle ||
                    updateConversation.isPending ||
                    trimmedGroupTitle === conversation.title.trim()) &&
                    styles.renameSaveDisabled,
                ]}
              >
                <Text style={styles.renameSaveText}>
                  {updateConversation.isPending ? 'Saving…' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const Shortcut = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity onPress={onPress} style={styles.shortcut}>
    <MaterialCommunityIcons color="#FCF6FF" name={icon} size={21} />
    <Text style={styles.shortcutText}>{label}</Text>
  </TouchableOpacity>
);

const DangerButton = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity onPress={onPress} style={styles.leave}>
    <MaterialCommunityIcons color="#FF625B" name={icon} size={19} />
    <Text style={styles.leaveText}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { backgroundColor: '#08080B', flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerBack: { paddingHorizontal: 20 },
  hero: { alignItems: 'center', paddingHorizontal: 38, paddingTop: 25 },
  name: {
    color: '#FCF6FF',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 14,
    textAlign: 'center',
  },
  nameRow: { alignItems: 'center', flexDirection: 'row', gap: 7 },
  editNameButton: { marginTop: 14, padding: 4 },
  members: { color: '#CAC3D8', fontSize: 12, marginTop: 4 },
  description: {
    color: '#CAC3D8',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 15,
    textAlign: 'center',
  },
  shortcuts: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    marginVertical: 28,
  },
  shortcut: {
    alignItems: 'center',
    backgroundColor: '#1C1B1B',
    borderRadius: 12,
    flex: 1,
    paddingVertical: 13,
  },
  shortcutText: {
    color: '#FCF6FF',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 7,
  },
  section: {
    color: '#948EA1',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginBottom: 6,
    marginLeft: 20,
    marginTop: 8,
  },
  row: {
    alignItems: 'center',
    backgroundColor: '#141319',
    borderBottomColor: '#24232B',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  rowCopy: { flex: 1, marginLeft: 13 },
  rowTitle: { color: '#E5E2E1', fontSize: 14, fontWeight: '700' },
  rowSubtitle: { color: '#948EA1', fontSize: 12, marginTop: 2 },
  role: {
    color: '#CDBDFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  leave: {
    alignItems: 'center',
    backgroundColor: '#32171A',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 15,
  },
  leaveText: { color: '#FF625B', fontSize: 14, fontWeight: '900' },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  renameModal: {
    backgroundColor: '#17151D',
    borderColor: '#302B3A',
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    width: '100%',
  },
  renameTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  renameInput: {
    backgroundColor: '#0C0B10',
    borderColor: '#383342',
    borderRadius: 10,
    borderWidth: 1,
    color: '#FCF6FF',
    fontSize: 16,
    marginTop: 18,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  renameActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  renameAction: { borderRadius: 9, paddingHorizontal: 15, paddingVertical: 11 },
  renameCancel: { color: '#D3CDDB', fontSize: 14, fontWeight: '700' },
  renameSave: { backgroundColor: '#7146EF' },
  renameSaveDisabled: { opacity: 0.5 },
  renameSaveText: { color: '#FCF6FF', fontSize: 14, fontWeight: '800' },
});
