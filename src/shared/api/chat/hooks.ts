import { useEffect, useRef, useState } from 'react';
import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { track } from '$analytics';
import { socialApi } from '$api/social';
import type { Connection, CursorPage } from '$api/social';
import { chatApi } from './index';
import type {
  ChatEvent,
  Conversation,
  CreateConversationPayload,
  Message,
} from './types';

export const chatKeys = {
  all: ['chat'] as const,
  inbox: (folder: 'main' | 'archived') => ['chat', 'inbox', folder] as const,
  requests: ['chat', 'requests'] as const,
  unread: ['chat', 'unread'] as const,
  conversation: (id: string) => ['chat', 'conversation', id] as const,
  messages: (id: string) => ['chat', 'messages', id] as const,
  pinned: (id: string) => ['chat', 'pinned', id] as const,
  media: (id: string) => ['chat', 'media', id] as const,
  search: (q: string, id?: string) =>
    ['chat', 'search', id ?? 'all', q] as const,
  contacts: (userId: string) => ['chat', 'contacts', userId] as const,
};

/** The inbox has no realtime stream, so it polls while it is on screen. */
const INBOX_POLL_MS = 15_000;
const PRESENCE_HEARTBEAT_MS = 60_000;
const TYPING_TTL_MS = 8_000;
const LATEST_PAGE_SIZE = 30;

type MessagePages = InfiniteData<CursorPage<Message>, string | undefined>;

export const useInbox = (folder: 'main' | 'archived', polling: boolean) =>
  useInfiniteQuery({
    queryKey: chatKeys.inbox(folder),
    queryFn: ({ pageParam }) =>
      chatApi.conversations({
        limit: 30,
        cursor: pageParam,
        archived: folder === 'archived',
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    refetchInterval: polling ? INBOX_POLL_MS : false,
    staleTime: 0,
  });

export const useChatRequests = () =>
  useInfiniteQuery({
    queryKey: chatKeys.requests,
    queryFn: ({ pageParam }) =>
      chatApi.requests({ limit: 30, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    staleTime: 0,
  });

export const useUnreadCount = (polling: boolean) =>
  useQuery({
    queryKey: chatKeys.unread,
    queryFn: chatApi.unreadCount,
    refetchInterval: polling ? INBOX_POLL_MS : false,
    staleTime: 0,
  });

export const useConversation = (id: string) => {
  const client = useQueryClient();
  return useQuery({
    queryKey: chatKeys.conversation(id),
    queryFn: () => chatApi.conversation(id),
    // Show the inbox row instantly while the full conversation loads.
    placeholderData: () => conversationFromCache(client, id),
    enabled: Boolean(id),
    staleTime: 0,
  });
};

export const useMessages = (conversationId: string) =>
  useInfiniteQuery({
    queryKey: chatKeys.messages(conversationId),
    queryFn: ({ pageParam }) =>
      chatApi.messages(conversationId, { limit: 50, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: Boolean(conversationId),
    staleTime: 0,
  });

export const usePinnedMessages = (conversationId: string) =>
  useQuery({
    queryKey: chatKeys.pinned(conversationId),
    queryFn: () => chatApi.pinnedMessages(conversationId),
    enabled: Boolean(conversationId),
  });

export const useConversationMedia = (
  conversationId: string,
  enabled: boolean,
) =>
  useInfiniteQuery({
    queryKey: chatKeys.media(conversationId),
    queryFn: ({ pageParam }) =>
      chatApi.media(conversationId, { limit: 30, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: Boolean(conversationId) && enabled,
  });

/** The backend requires 2 to 200 characters for a search query. */
export const useChatSearch = (q: string, conversationId?: string) =>
  useInfiniteQuery({
    queryKey: chatKeys.search(q, conversationId),
    queryFn: ({ pageParam }) => {
      if (!pageParam)
        track('Chat Searched', {
          query: q,
          scope: conversationId ? 'conversation' : 'inbox',
        });
      return chatApi.search(q, conversationId, {
        limit: 30,
        cursor: pageParam,
      });
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: q.length >= 2 && q.length <= 200,
  });

/**
 * People the user can start a chat with: everyone they follow or who follows
 * them. The backend has no user search, so the list is filtered on device.
 */
export const useChatContacts = (userId: string) =>
  useQuery({
    queryKey: chatKeys.contacts(userId),
    queryFn: async () => {
      const [following, followers] = await Promise.all([
        socialApi.connections(userId, 'following', { limit: 100 }),
        socialApi.connections(userId, 'followers', { limit: 100 }),
      ]);
      const byId = new Map<string, Connection>();
      [...following.items, ...followers.items].forEach(person => {
        if (person.id !== userId && !byId.has(person.id))
          byId.set(person.id, person);
      });
      return [...byId.values()];
    },
    enabled: Boolean(userId),
  });

const invalidateInbox = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: ['chat', 'inbox'] }),
    client.invalidateQueries({ queryKey: chatKeys.unread }),
    client.invalidateQueries({ queryKey: chatKeys.requests }),
  ]);

export type InboxAction =
  | 'pin'
  | 'unpin'
  | 'mute'
  | 'unmute'
  | 'archive'
  | 'unarchive'
  | 'mark-unread'
  | 'delete';

const runInboxAction = async (
  id: string,
  action: InboxAction,
): Promise<void> => {
  switch (action) {
    case 'pin':
    case 'unpin':
      return chatApi.setPinned(id, action === 'pin');
    case 'mute':
    case 'unmute':
      await chatApi.setMuted(id, action === 'mute');
      return;
    case 'archive':
    case 'unarchive':
      return chatApi.setArchived(id, action === 'archive');
    case 'mark-unread':
      return chatApi.markUnread(id);
    case 'delete':
      return chatApi.deleteConversation(id);
  }
};

export const useInboxAction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: InboxAction }) =>
      runInboxAction(id, action),
    onSuccess: (_data, { id, action }) => {
      track('Conversation Action', { conversation_id: id, action });
      if (action === 'delete')
        client.removeQueries({ queryKey: chatKeys.messages(id) });
      return Promise.all([
        invalidateInbox(client),
        client.invalidateQueries({ queryKey: chatKeys.conversation(id) }),
      ]);
    },
  });
};

export const useRespondToRequest = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      accept,
      block = false,
    }: {
      id: string;
      accept: boolean;
      block?: boolean;
    }) =>
      accept ? chatApi.acceptRequest(id) : chatApi.rejectRequest(id, block),
    onSuccess: (_data, { id, accept, block = false }) => {
      track(accept ? 'Message Request Accepted' : 'Message Request Declined', {
        conversation_id: id,
        blocked: block,
      });
      return Promise.all([
        invalidateInbox(client),
        client.invalidateQueries({ queryKey: chatKeys.conversation(id) }),
      ]);
    },
  });
};

export const useCreateConversation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateConversationPayload) =>
      chatApi.createConversation(payload),
    onSuccess: (conversation, payload) => {
      track('Conversation Started', {
        conversation_id: conversation.id,
        kind: payload.kind,
        member_count: payload.member_ids.length,
      });
      client.setQueryData(chatKeys.conversation(conversation.id), conversation);
      return invalidateInbox(client);
    },
  });
};

export const useUpdateConversation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      title,
    }: {
      conversationId: string;
      title: string;
    }) => chatApi.updateConversation(conversationId, { title }),
    onSuccess: (conversation, { conversationId }) => {
      client.setQueryData(chatKeys.conversation(conversationId), conversation);
      return Promise.all([
        invalidateInbox(client),
        client.invalidateQueries({
          queryKey: chatKeys.conversation(conversationId),
        }),
      ]);
    },
  });
};

export const useAddMembers = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      conversationId,
      userIds,
    }: {
      conversationId: string;
      userIds: string[];
    }) => {
      for (const userId of userIds)
        await chatApi.addMember(conversationId, userId);
    },
    onSuccess: (_data, { conversationId, userIds }) =>
      track('Conversation Members Added', {
        conversation_id: conversationId,
        added_count: userIds.length,
      }),
    onSettled: (_data, _error, { conversationId }) =>
      client.invalidateQueries({
        queryKey: chatKeys.conversation(conversationId),
      }),
  });
};

export const useLeaveConversation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      userId,
    }: {
      conversationId: string;
      userId: string;
    }) => chatApi.removeMember(conversationId, userId),
    onSuccess: (_data, { conversationId }) => {
      track('Conversation Left', { conversation_id: conversationId });
      client.removeQueries({ queryKey: chatKeys.messages(conversationId) });
      client.removeQueries({ queryKey: chatKeys.conversation(conversationId) });
      return invalidateInbox(client);
    },
  });
};

/** Inserts or replaces messages at the newest end of the cached history. */
export const upsertLatestMessages = (
  client: QueryClient,
  conversationId: string,
  latest: CursorPage<Message>,
) =>
  client.setQueryData<MessagePages>(chatKeys.messages(conversationId), data => {
    const known = new Set(
      data?.pages.flatMap(page => page.items.map(item => item.id)) ?? [],
    );
    const added = latest.items.filter(item => !known.has(item.id));
    // With no overlap there may be a gap between the cache and the latest
    // page, so start over from the latest page instead of stitching.
    if (!data || !known.size || added.length === latest.items.length)
      return { pages: [latest], pageParams: [undefined] };
    const fresh = new Map(latest.items.map(item => [item.id, item]));
    return {
      ...data,
      pages: data.pages.map((page, index) => ({
        ...page,
        items: [
          ...(index === 0 ? added : []),
          ...page.items.map(item => fresh.get(item.id) ?? item),
        ],
      })),
    };
  });

/** Adds a message this device just sent, replacing any synced copy. */
export const insertCachedMessage = (
  client: QueryClient,
  conversationId: string,
  message: Message,
) =>
  client.setQueryData<MessagePages>(chatKeys.messages(conversationId), data => {
    if (!data)
      return { pages: [{ items: [message] }], pageParams: [undefined] };
    const exists = data.pages.some(page =>
      page.items.some(item => item.id === message.id),
    );
    return {
      ...data,
      pages: data.pages.map((page, index) => ({
        ...page,
        items: exists
          ? page.items.map(item => (item.id === message.id ? message : item))
          : index === 0
            ? [message, ...page.items]
            : page.items,
      })),
    };
  });

export const updateCachedMessage = (
  client: QueryClient,
  conversationId: string,
  messageId: string,
  update: (message: Message) => Message,
) =>
  client.setQueryData<MessagePages>(chatKeys.messages(conversationId), data =>
    data
      ? {
          ...data,
          pages: data.pages.map(page => ({
            ...page,
            items: page.items.map(item =>
              item.id === messageId ? update(item) : item,
            ),
          })),
        }
      : data,
  );

type RealtimeState = {
  typingUserIds: string[];
  onlineUserIds: string[];
  /** Newest message another member has marked as read. */
  readByOthersMessageId?: string;
};

/**
 * Subscribes to a conversation's event stream and keeps the cached history,
 * typing, presence and read state current while the chat is open.
 */
export const useConversationRealtime = (
  conversationId: string,
  myUserId: string,
): RealtimeState => {
  const client = useQueryClient();
  const [typing, setTyping] = useState<string[]>([]);
  const [online, setOnline] = useState<string[]>([]);
  const [readId, setReadId] = useState<string>();
  const typingTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    if (!conversationId || !myUserId) return;
    let syncTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    const timers = typingTimers.current;

    // Events carry ids only, so bursts are coalesced into one refetch of the
    // newest page.
    const syncLatest = () => {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(async () => {
        try {
          const latest = await chatApi.messages(conversationId, {
            limit: LATEST_PAGE_SIZE,
          });
          if (!cancelled) upsertLatestMessages(client, conversationId, latest);
        } catch {
          // The next event or reconnect retries the sync.
        }
      }, 150);
    };

    const setUserTyping = (userId: string, active: boolean) => {
      const existing = timers.get(userId);
      if (existing) clearTimeout(existing);
      timers.delete(userId);
      if (active)
        timers.set(
          userId,
          setTimeout(() => setUserTyping(userId, false), TYPING_TTL_MS),
        );
      setTyping(current => {
        const rest = current.filter(id => id !== userId);
        return active ? [...rest, userId] : rest;
      });
    };

    const handleEvent = (event: ChatEvent) => {
      const { payload } = event;
      switch (event.type) {
        case 'message.created':
          if (payload.sender_id) setUserTyping(payload.sender_id, false);
          syncLatest();
          break;
        case 'message.updated':
        case 'message.deleted':
        case 'reaction.updated':
          syncLatest();
          break;
        case 'message.pinned':
          syncLatest();
          client.invalidateQueries({
            queryKey: chatKeys.pinned(conversationId),
          });
          break;
        case 'message.read':
          if (payload.user_id !== myUserId && payload.message_id)
            setReadId(payload.message_id);
          break;
        case 'typing.updated':
          if (payload.user_id && payload.user_id !== myUserId)
            setUserTyping(payload.user_id, Boolean(payload.active));
          break;
        case 'presence.updated':
          if (payload.user_id && payload.user_id !== myUserId) {
            const userId = payload.user_id;
            setOnline(current => {
              const rest = current.filter(id => id !== userId);
              return payload.active ? [...rest, userId] : rest;
            });
          }
          break;
      }
    };

    const source = chatApi.events(conversationId);
    // A (re)connect may have missed events, so resync on every open.
    source.addEventListener('open', syncLatest);
    source.addEventListener('message', event => {
      if (!event.data) return;
      try {
        handleEvent(JSON.parse(event.data) as ChatEvent);
      } catch {
        // Ignore malformed frames; keepalives never reach this listener.
      }
    });

    chatApi
      .presence(conversationId)
      .then(ids => {
        if (!cancelled) setOnline(ids.filter(id => id !== myUserId));
      })
      .catch(() => undefined);
    const heartbeat = () =>
      chatApi.refreshPresence(conversationId).catch(() => undefined);
    heartbeat();
    const presenceTimer = setInterval(heartbeat, PRESENCE_HEARTBEAT_MS);

    return () => {
      cancelled = true;
      if (syncTimer) clearTimeout(syncTimer);
      clearInterval(presenceTimer);
      timers.forEach(clearTimeout);
      timers.clear();
      source.removeAllEventListeners();
      source.close();
      chatApi.clearPresence(conversationId).catch(() => undefined);
    };
  }, [client, conversationId, myUserId]);

  return {
    typingUserIds: typing,
    onlineUserIds: online,
    readByOthersMessageId: readId,
  };
};

export const conversationFromCache = (
  client: QueryClient,
  id: string,
): Conversation | undefined => {
  const cached = client.getQueryData<Conversation>(chatKeys.conversation(id));
  if (cached) return cached;
  for (const key of [
    chatKeys.inbox('main'),
    chatKeys.inbox('archived'),
    chatKeys.requests,
  ]) {
    const data =
      client.getQueryData<InfiniteData<CursorPage<Conversation>>>(key);
    const match = data?.pages
      .flatMap(page => page.items)
      .find(item => item.id === id);
    if (match) return match;
  }
  return undefined;
};
