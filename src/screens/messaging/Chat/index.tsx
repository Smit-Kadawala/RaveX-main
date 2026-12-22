import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  useIsFocused,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChatAvatar,
  ChatBottomSheet,
  ChatListState,
  MessageBubble,
  MessageComposer,
  MessageThreadSkeleton,
  ReactionPicker,
  SheetAction,
} from '$components/chat';
import { RaveXAlert } from '$components/RaveXAlert';
import type { ChatMessage, ComposerContext } from '$components/chat';
import { track } from '$analytics';
import { chatApi } from '$api/chat';
import type { Message, MessageReaction } from '$api/chat';
import {
  chatKeys,
  type InboxAction,
  insertCachedMessage,
  updateCachedMessage,
  useConversation,
  useConversationRealtime,
  useInboxAction,
  useMessages,
  useRespondToRequest,
} from '$api/chat/hooks';
import { useSessionStore } from '$zustand/session';
import { useKeyboardInset } from '../../../hooks/useKeyboardInset';
import { messageTime } from '../../../utils/format';
import {
  conversationPerson,
  displayName,
  membersLabel,
  toChatMessage,
} from '../mappers';
import type { MainStackParamList } from '../../../navigation/types';
import { clearChatNotifications } from '../../../shared/notifications/clear';

const attachmentOptions = [
  { icon: 'image-outline', label: 'Photo / Video', tone: '#2399E9' },
  { icon: 'camera-outline', label: 'Camera', tone: '#41C58C' },
  { icon: 'file-document-outline', label: 'File', tone: '#8890A4' },
  { icon: 'microphone-outline', label: 'Voice Message', tone: '#8C77D8' },
  { icon: 'map-marker', label: 'Location', tone: '#DE59DD' },
  { icon: 'chart-bar', label: 'Poll', tone: '#40B7B0' },
];

/** The backend expires a typing flag after 8s, so refresh it well before. */
const TYPING_REFRESH_MS = 4_000;

type PendingMessage = {
  clientId: string;
  body: string;
  replyTo?: Message;
  createdAt: string;
  failed?: boolean;
};

type ComposerState =
  { kind: 'reply'; message: Message } | { kind: 'edit'; message: Message };

const newClientId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const toggleReaction = (
  reactions: MessageReaction[],
  emoji: string,
  add: boolean,
) => {
  const existing = reactions.find(reaction => reaction.emoji === emoji);
  if (add)
    return existing
      ? reactions.map(reaction =>
          reaction.emoji === emoji
            ? { ...reaction, count: reaction.count + 1, mine: true }
            : reaction,
        )
      : [...reactions, { emoji, count: 1, mine: true }];
  return reactions
    .map(reaction =>
      reaction.emoji === emoji
        ? { ...reaction, count: reaction.count - 1, mine: false }
        : reaction,
    )
    .filter(reaction => reaction.count > 0);
};

export const ChatScreen = () => {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardInset({ safeAreaPadded: true });
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProp<MainStackParamList, 'Chat'>>();
  const conversationId = route.params?.conversationId ?? '';
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  const isFocused = useIsFocused();
  const client = useQueryClient();

  const conversationQuery = useConversation(conversationId);
  const messagesQuery = useMessages(conversationId);
  const realtime = useConversationRealtime(conversationId, myUserId);
  const inboxAction = useInboxAction();
  const respond = useRespondToRequest();

  const [pending, setPending] = useState<PendingMessage[]>([]);
  const [selected, setSelected] = useState<Message | null>(null);
  const [sheet, setSheet] = useState<'attachments' | 'actions' | null>(null);
  const [composer, setComposer] = useState<ComposerState | null>(null);
  const typingSentAt = useRef(0);
  const lastMarkedRead = useRef<string | undefined>(undefined);

  const conversation = conversationQuery.data;
  const person = conversation
    ? conversationPerson(conversation, myUserId)
    : undefined;
  const isRequest = conversation?.request_status === 'pending';

  const serverMessages = useMemo(
    () => messagesQuery.data?.pages.flatMap(page => page.items) ?? [],
    [messagesQuery.data],
  );
  const messagesById = useMemo(
    () => new Map(serverMessages.map(message => [message.id, message])),
    [serverMessages],
  );

  const displayMessages = useMemo(() => {
    const synced = new Set(
      serverMessages.map(message => message.client_message_id),
    );
    // A message can arrive through the event stream before its send request
    // resolves; the server copy then replaces the local one.
    const local = pending
      .filter(item => !synced.has(item.clientId))
      .reverse()
      .map((item): ChatMessage => ({
        id: item.clientId,
        author: { id: myUserId, name: 'You' },
        body: item.body,
        createdAt: messageTime(item.createdAt),
        isMine: true,
        status: item.failed ? 'failed' : 'sending',
        replyTo: item.replyTo
          ? {
              author: displayName(item.replyTo.sender),
              body: item.replyTo.body || 'Attachment',
            }
          : undefined,
      }));
    const readIndex = realtime.readByOthersMessageId
      ? serverMessages.findIndex(
          message => message.id === realtime.readByOthersMessageId,
        )
      : -1;
    const remote = serverMessages.map((message, index) =>
      toChatMessage(
        message,
        myUserId,
        messagesById,
        readIndex !== -1 && index >= readIndex ? 'read' : 'sent',
      ),
    );
    return [...local, ...remote];
  }, [
    messagesById,
    myUserId,
    pending,
    realtime.readByOthersMessageId,
    serverMessages,
  ]);

  useEffect(() => {
    // Looking at the chat makes its notifications stale.
    if (isFocused && conversationId) clearChatNotifications(conversationId);
  }, [conversationId, isFocused]);

  const newestId = serverMessages[0]?.id;
  useEffect(() => {
    // Marking read tells the sender, so a pending request stays unread.
    if (!isFocused || !newestId || isRequest || !conversation) return;
    if (lastMarkedRead.current === newestId) return;
    lastMarkedRead.current = newestId;
    chatApi
      .markRead(conversationId, newestId)
      .then(() =>
        Promise.all([
          client.invalidateQueries({ queryKey: chatKeys.unread }),
          client.invalidateQueries({ queryKey: ['chat', 'inbox'] }),
        ]),
      )
      .catch(() => {
        lastMarkedRead.current = undefined;
      });
  }, [client, conversation, conversationId, isFocused, isRequest, newestId]);

  const setTyping = useCallback(
    (active: boolean) => {
      if (!conversationId) return;
      if (active) {
        if (Date.now() - typingSentAt.current < TYPING_REFRESH_MS) return;
        typingSentAt.current = Date.now();
        chatApi.refreshTyping(conversationId).catch(() => undefined);
      } else if (typingSentAt.current) {
        typingSentAt.current = 0;
        chatApi.clearTyping(conversationId).catch(() => undefined);
      }
    },
    [conversationId],
  );
  useEffect(() => () => setTyping(false), [setTyping]);

  const deliver = useCallback(
    async (item: PendingMessage) => {
      setPending(current =>
        current.map(entry =>
          entry.clientId === item.clientId
            ? { ...entry, failed: false }
            : entry,
        ),
      );
      try {
        // Retrying with the same client id is idempotent on the server.
        const message = await chatApi.sendMessage(conversationId, {
          body: item.body,
          client_message_id: item.clientId,
          reply_to_message_id: item.replyTo?.id,
        });
        insertCachedMessage(client, conversationId, message);
        track('Message Sent', {
          conversation_id: conversationId,
          is_reply: Boolean(item.replyTo),
        });
        setPending(current =>
          current.filter(entry => entry.clientId !== item.clientId),
        );
      } catch {
        track('Message Send Failed', { conversation_id: conversationId });
        setPending(current =>
          current.map(entry =>
            entry.clientId === item.clientId
              ? { ...entry, failed: true }
              : entry,
          ),
        );
      }
    },
    [client, conversationId],
  );

  const send = (body: string) => {
    if (composer?.kind === 'edit') {
      const { message } = composer;
      setComposer(null);
      if (body === message.body) return;
      chatApi
        .editMessage(conversationId, message.id, body)
        .then(updated => {
          track('Message Edited', { conversation_id: conversationId });
          insertCachedMessage(client, conversationId, updated);
        })
        .catch(error =>
          RaveXAlert.alert('Couldn’t edit message', error.message),
        );
      return;
    }
    const item: PendingMessage = {
      clientId: newClientId(),
      body,
      replyTo: composer?.kind === 'reply' ? composer.message : undefined,
      createdAt: new Date().toISOString(),
    };
    setComposer(null);
    setPending(current => [...current, item]);
    deliver(item);
  };

  const react = (message: Message, emoji: string) => {
    const add = !message.reactions.some(
      reaction => reaction.emoji === emoji && reaction.mine,
    );
    updateCachedMessage(client, conversationId, message.id, current => ({
      ...current,
      reactions: toggleReaction(current.reactions, emoji, add),
    }));
    (add ? chatApi.addReaction : chatApi.removeReaction)(
      conversationId,
      message.id,
      emoji,
    )
      .then(() =>
        track(add ? 'Message Reaction Added' : 'Message Reaction Removed', {
          conversation_id: conversationId,
          emoji,
        }),
      )
      .catch(() => {
        updateCachedMessage(client, conversationId, message.id, current => ({
          ...current,
          reactions: toggleReaction(current.reactions, emoji, !add),
        }));
      });
  };

  const pinMessage = (message: Message) => {
    const pinned = !message.pinned_at;
    chatApi
      .setMessagePinned(conversationId, message.id, pinned)
      .then(() => {
        track(pinned ? 'Message Pinned' : 'Message Unpinned', {
          conversation_id: conversationId,
        });
        updateCachedMessage(client, conversationId, message.id, current => ({
          ...current,
          pinned_at: pinned ? new Date().toISOString() : undefined,
        }));
        client.invalidateQueries({ queryKey: chatKeys.pinned(conversationId) });
      })
      .catch(error => RaveXAlert.alert('Couldn’t update pin', error.message));
  };

  const deleteMessage = (message: Message) =>
    RaveXAlert.alert('Delete message?', 'It will be removed for everyone.', [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Delete',
        onPress: () =>
          chatApi
            .deleteMessage(conversationId, message.id)
            .then(() => {
              track('Message Deleted', { conversation_id: conversationId });
              updateCachedMessage(
                client,
                conversationId,
                message.id,
                current => ({
                  ...current,
                  body: '',
                  deleted_at: new Date().toISOString(),
                }),
              );
            })
            .catch(error =>
              RaveXAlert.alert('Couldn’t delete message', error.message),
            ),
      },
    ]);

  const runConversationAction = (action: InboxAction) => {
    setSheet(null);
    const perform = () =>
      inboxAction.mutate(
        { id: conversationId, action },
        {
          onSuccess: () => {
            if (action === 'delete' || action === 'archive')
              navigation.goBack();
          },
          onError: error =>
            RaveXAlert.alert('Something went wrong', error.message),
        },
      );
    if (action === 'delete')
      RaveXAlert.alert(
        'Delete conversation?',
        'This clears the chat history for you only.',
        [
          { style: 'cancel', text: 'Cancel' },
          { onPress: perform, style: 'destructive', text: 'Delete' },
        ],
      );
    else perform();
  };

  const answerRequest = (accept: boolean, block = false) =>
    respond.mutate(
      { id: conversationId, accept, block },
      {
        onSuccess: () => {
          if (!accept) navigation.goBack();
        },
        onError: error =>
          RaveXAlert.alert('Something went wrong', error.message),
      },
    );

  const composerContext = useMemo<ComposerContext | null>(() => {
    if (!composer) return null;
    return composer.kind === 'edit'
      ? { kind: 'edit', body: composer.message.body }
      : {
          kind: 'reply',
          author: displayName(composer.message.sender),
          body: composer.message.body || 'Attachment',
        };
  }, [composer]);

  const typingNames = realtime.typingUserIds.map(id => {
    const member = conversation?.members?.find(item => item.id === id);
    return member ? displayName(member) : 'Someone';
  });
  const typingLabel =
    typingNames.length === 0
      ? ''
      : typingNames.length === 1
        ? `${typingNames[0]} is typing...`
        : `${typingNames.length} people are typing...`;

  const subtitle = !conversation
    ? ''
    : conversation.kind === 'direct'
      ? conversation.peer &&
        realtime.onlineUserIds.includes(conversation.peer.id)
        ? 'Active now'
        : (person?.handle ?? '')
      : `${membersLabel(conversation.member_count)}${
          realtime.onlineUserIds.length
            ? ` · ${realtime.onlineUserIds.length} online`
            : ''
        }`;

  const retryOrSelect = (item: ChatMessage) => {
    const failed = pending.find(entry => entry.clientId === item.id);
    if (failed?.failed) deliver(failed);
  };

  const messagesLoading =
    messagesQuery.isPending || conversationQuery.isPending;
  const showList = displayMessages.length > 0;

  return (
    <View
      onLayout={keyboard.onLayout}
      style={[styles.container, { paddingBottom: keyboard.inset }]}
    >
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => {
            if (navigation.canGoBack()) navigation.goBack();
            else navigation.popTo('Tabs', { screen: 'TribesTab' });
          }}
          style={styles.headerButton}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="chevron-left"
            size={28}
          />
        </TouchableOpacity>
        <TouchableOpacity
          disabled={!conversation}
          onPress={() =>
            navigation.navigate('ConversationDetails', { conversationId })
          }
          style={styles.headerIdentity}
        >
          {person ? <ChatAvatar person={person} size={34} /> : null}
          <View style={styles.headerText}>
            <Text numberOfLines={1} style={styles.headerTitle}>
              {person?.name ?? ''}
            </Text>
            {subtitle ? (
              <Text numberOfLines={1} style={styles.headerSubtitle}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel="Start a voice call"
          style={styles.headerButton}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="phone-outline"
            size={21}
          />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel="Start a video call"
          style={styles.headerButton}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="video-outline"
            size={21}
          />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel="Conversation actions"
          disabled={!conversation}
          onPress={() => setSheet('actions')}
          style={styles.headerButton}
        >
          <MaterialCommunityIcons
            color="#FCF6FF"
            name="information-outline"
            size={22}
          />
        </TouchableOpacity>
      </View>
      {showList ? (
        <FlatList
          inverted
          contentContainerStyle={styles.messages}
          data={displayMessages}
          keyExtractor={item => item.id}
          keyboardDismissMode={
            Platform.OS === 'ios' ? 'interactive' : 'on-drag'
          }
          keyboardShouldPersistTaps="handled"
          onEndReached={() => {
            if (messagesQuery.hasNextPage && !messagesQuery.isFetchingNextPage)
              messagesQuery.fetchNextPage();
          }}
          onEndReachedThreshold={0.3}
          renderItem={({ item, index }) => (
            <MessageBubble
              message={item}
              onPressSharedPost={() => {
                if (item.sharedPostId)
                  navigation.navigate('PostDetails', {
                    postId: item.sharedPostId,
                    returnToConversationId: conversationId,
                  });
              }}
              onLongPress={() => {
                const message = messagesById.get(item.id);
                if (message && !message.deleted_at) setSelected(message);
              }}
              onPress={() => retryOrSelect(item)}
              onPressReaction={emoji => {
                const message = messagesById.get(item.id);
                if (message) react(message, emoji);
              }}
              showAuthor={
                index === displayMessages.length - 1 ||
                displayMessages[index + 1].author.id !== item.author.id
              }
            />
          )}
          ListHeaderComponent={
            typingLabel ? (
              <Text style={styles.typing}>{typingLabel}</Text>
            ) : null
          }
          ListFooterComponent={
            messagesQuery.isFetchingNextPage ? (
              <MessageThreadSkeleton compact count={2} />
            ) : null
          }
        />
      ) : (
        <View style={styles.emptyWrap}>
          <ChatListState
            copy={isRequest ? undefined : 'Say hi 👋'}
            error={messagesQuery.isError}
            icon="message-text-outline"
            loading={messagesLoading}
            loadingVariant="messages"
            onRetry={() => {
              conversationQuery.refetch();
              messagesQuery.refetch();
            }}
            title="No messages yet"
          />
        </View>
      )}
      {isRequest ? (
        <View style={styles.request}>
          <Text style={styles.requestTitle}>
            {person?.name} wants to send you a message
          </Text>
          <Text style={styles.requestCopy}>
            They won’t know you’ve seen it until you accept.
          </Text>
          <View style={styles.requestActions}>
            <TouchableOpacity
              disabled={respond.isPending}
              onPress={() => answerRequest(false, true)}
              style={styles.requestButton}
            >
              <Text style={styles.requestDanger}>Block</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={respond.isPending}
              onPress={() => answerRequest(false)}
              style={styles.requestButton}
            >
              <Text style={styles.requestDanger}>Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={respond.isPending}
              onPress={() => answerRequest(true)}
              style={[styles.requestButton, styles.requestAccept]}
            >
              <Text style={styles.requestAcceptText}>Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <MessageComposer
          context={composerContext}
          onAttach={() => setSheet('attachments')}
          onCancelContext={() => setComposer(null)}
          onSend={send}
          onTyping={setTyping}
        />
      )}
      <View style={{ height: Math.max(insets.bottom, 8) }} />
      <ChatBottomSheet
        onDismiss={() => setSelected(null)}
        visible={Boolean(selected)}
      >
        <ReactionPicker
          onSelectReaction={emoji => {
            if (selected) react(selected, emoji);
            setSelected(null);
          }}
        />
        <SheetAction
          icon="reply-outline"
          label="Reply"
          onPress={() => {
            if (selected) setComposer({ kind: 'reply', message: selected });
            setSelected(null);
          }}
          visible={!isRequest}
        />
        <SheetAction
          icon={selected?.pinned_at ? 'pin-off-outline' : 'pin-outline'}
          label={selected?.pinned_at ? 'Unpin' : 'Pin'}
          onPress={() => {
            if (selected) pinMessage(selected);
            setSelected(null);
          }}
        />
        <SheetAction
          icon="pencil-outline"
          label="Edit"
          onPress={() => {
            if (selected) setComposer({ kind: 'edit', message: selected });
            setSelected(null);
          }}
          visible={selected?.sender.id === myUserId && Boolean(selected?.body)}
        />
        <SheetAction
          danger
          icon="flag-outline"
          label="Report message"
          onPress={() => {
            if (selected)
              navigation.navigate('SafetyReport', {
                relatedType: 'message',
                relatedId: selected.id,
                source: 'message',
              });
            setSelected(null);
          }}
          visible={selected?.sender.id !== myUserId}
        />
        <SheetAction
          danger
          icon="delete-outline"
          label="Delete"
          onPress={() => {
            if (selected) deleteMessage(selected);
            setSelected(null);
          }}
          visible={selected?.sender.id === myUserId}
        />
      </ChatBottomSheet>
      <ChatBottomSheet
        onDismiss={() => setSheet(null)}
        visible={sheet === 'attachments'}
      >
        <View style={styles.attachmentGrid}>
          {attachmentOptions.map(option => (
            <TouchableOpacity
              key={option.label}
              onPress={() => setSheet(null)}
              style={styles.attachmentOption}
            >
              <View
                style={[
                  styles.attachmentIcon,
                  { backgroundColor: `${option.tone}33` },
                ]}
              >
                <MaterialCommunityIcons
                  color={option.tone}
                  name={option.icon}
                  size={26}
                />
              </View>
              <Text style={styles.attachmentLabel}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ChatBottomSheet>
      <ChatBottomSheet
        onDismiss={() => setSheet(null)}
        visible={sheet === 'actions'}
      >
        <SheetAction
          icon="email-mark-as-unread"
          label="Mark as unread"
          onPress={() => {
            runConversationAction('mark-unread');
            navigation.goBack();
          }}
          visible={!isRequest}
        />
        <SheetAction
          icon={conversation?.pinned_at ? 'pin-off-outline' : 'pin-outline'}
          label={
            conversation?.pinned_at ? 'Unpin conversation' : 'Pin conversation'
          }
          onPress={() =>
            runConversationAction(conversation?.pinned_at ? 'unpin' : 'pin')
          }
          visible={!isRequest}
        />
        <SheetAction
          icon={conversation?.muted ? 'bell-outline' : 'bell-off-outline'}
          label={
            conversation?.muted ? 'Unmute notifications' : 'Mute notifications'
          }
          onPress={() =>
            runConversationAction(conversation?.muted ? 'unmute' : 'mute')
          }
        />
        <SheetAction
          icon={
            conversation?.archived_at
              ? 'archive-arrow-up-outline'
              : 'archive-outline'
          }
          label={conversation?.archived_at ? 'Unarchive' : 'Archive'}
          onPress={() =>
            runConversationAction(
              conversation?.archived_at ? 'unarchive' : 'archive',
            )
          }
          visible={!isRequest}
        />
        <SheetAction
          danger
          icon="delete-outline"
          label="Delete conversation"
          onPress={() => runConversationAction('delete')}
        />
      </ChatBottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#08080B', flex: 1 },
  header: {
    alignItems: 'center',
    borderBottomColor: '#1C1B1B',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingBottom: 10,
    paddingHorizontal: 7,
  },
  headerButton: { padding: 7 },
  headerIdentity: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginLeft: 2,
  },
  headerText: { flex: 1, marginLeft: 8 },
  headerTitle: { color: '#FCF6FF', fontSize: 14, fontWeight: '900' },
  headerSubtitle: { color: '#948EA1', fontSize: 11, marginTop: 2 },
  messages: { paddingHorizontal: 14, paddingTop: 18 },
  emptyWrap: { flex: 1 },
  typing: { color: '#948EA1', fontSize: 12, marginBottom: 13, marginLeft: 40 },
  request: {
    backgroundColor: '#141319',
    borderTopColor: '#24232B',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  requestTitle: {
    color: '#FCF6FF',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  requestCopy: {
    color: '#948EA1',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  requestActions: { flexDirection: 'row', gap: 9, marginTop: 12 },
  requestButton: {
    alignItems: 'center',
    backgroundColor: '#202027',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 10,
  },
  requestAccept: { backgroundColor: '#7146EF' },
  requestDanger: { color: '#FF625B', fontSize: 13, fontWeight: '800' },
  requestAcceptText: { color: '#FCF6FF', fontSize: 13, fontWeight: '900' },
  attachmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 4,
  },
  attachmentOption: {
    alignItems: 'center',
    backgroundColor: '#24232B',
    borderRadius: 15,
    height: 105,
    justifyContent: 'center',
    width: '31.5%',
  },
  attachmentIcon: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginBottom: 9,
    width: 40,
  },
  attachmentLabel: {
    color: '#FCF6FF',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
});
