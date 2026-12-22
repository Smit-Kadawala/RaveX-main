import { apiClient } from '$api/client';
import { apiConfig } from '$constants';
import { useSessionStore } from '$zustand/session';
import type { CursorPage, PaginationParams } from '$api/social';
import EventSource from 'react-native-sse';
import type {
  Conversation,
  ConversationMember,
  CreateConversationPayload,
  Message,
  SendMessagePayload,
  UnreadTotals,
} from './types';

const conversationPath = (id: string) =>
  `/conversations/${encodeURIComponent(id)}`;
const messagePath = (conversationId: string, messageId: string) =>
  `${conversationPath(conversationId)}/messages/${encodeURIComponent(messageId)}`;

type ConversationsResponse = {
  conversations: Conversation[] | null;
  next_cursor?: string | null;
};
type MessagesResponse = {
  messages: Message[] | null;
  next_cursor?: string | null;
};

export const chatApi = {
  conversations: async (
    params: PaginationParams & { archived?: boolean } = {},
  ) => {
    const { archived, ...rest } = params;
    const response = await apiClient.get<ConversationsResponse>(
      `/conversations${query({ ...rest, archived: archived ? 'true' : undefined })}`,
    );
    return page(response.conversations ?? [], response.next_cursor);
  },
  requests: async (params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      requests: Conversation[] | null;
      next_cursor?: string | null;
    }>(`/chat/requests${query(params)}`);
    return page(response.requests ?? [], response.next_cursor);
  },
  unreadCount: () => apiClient.get<UnreadTotals>('/chat/unread-count'),
  conversation: async (id: string) =>
    (await apiClient.get<{ conversation: Conversation }>(conversationPath(id)))
      .conversation,
  createConversation: async (payload: CreateConversationPayload) =>
    (
      await apiClient.post<{ conversation: Conversation }>(
        '/conversations',
        payload,
      )
    ).conversation,
  updateConversation: async (
    id: string,
    payload: { title?: string; description?: string },
  ) =>
    (
      await apiClient.patch<{ conversation: Conversation }>(
        conversationPath(id),
        payload,
      )
    ).conversation,
  /** Clears the history for the caller only ("delete chat"). */
  deleteConversation: (id: string) =>
    apiClient.delete<void>(conversationPath(id)),
  acceptRequest: (id: string) =>
    apiClient.post<void>(`/chat/requests/${encodeURIComponent(id)}/accept`),
  rejectRequest: (id: string, block = false) =>
    apiClient.post<void>(`/chat/requests/${encodeURIComponent(id)}/reject`, {
      block,
    }),
  setArchived: (id: string, archived: boolean) =>
    archived
      ? apiClient.post<void>(`${conversationPath(id)}/archive`)
      : apiClient.delete<void>(`${conversationPath(id)}/archive`),
  setPinned: (id: string, pinned: boolean) =>
    pinned
      ? apiClient.post<void>(`${conversationPath(id)}/pin`)
      : apiClient.delete<void>(`${conversationPath(id)}/pin`),
  setMuted: (id: string, muted: boolean) =>
    apiClient.put<{ settings: { muted: boolean } }>(
      `${conversationPath(id)}/settings`,
      { muted },
    ),
  markUnread: (id: string) =>
    apiClient.post<void>(`${conversationPath(id)}/mark-unread`),
  members: async (id: string, params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      members: ConversationMember[] | null;
      next_cursor?: string | null;
    }>(`${conversationPath(id)}/members${query(params)}`);
    return page(response.members ?? [], response.next_cursor);
  },
  addMember: async (conversationId: string, userId: string) =>
    (
      await apiClient.post<{ conversation: Conversation }>(
        `${conversationPath(conversationId)}/members`,
        { user_id: userId, role: 'member' },
      )
    ).conversation,
  removeMember: (conversationId: string, userId: string) =>
    apiClient.delete<void>(
      `${conversationPath(conversationId)}/members/${encodeURIComponent(userId)}`,
    ),
  messages: async (conversationId: string, params: PaginationParams = {}) => {
    const response = await apiClient.get<MessagesResponse>(
      `${conversationPath(conversationId)}/messages${query(params)}`,
    );
    return page(response.messages ?? [], response.next_cursor);
  },
  sendMessage: async (conversationId: string, payload: SendMessagePayload) =>
    (
      await apiClient.post<{ message: Message }>(
        `${conversationPath(conversationId)}/messages`,
        payload,
      )
    ).message,
  editMessage: async (
    conversationId: string,
    messageId: string,
    body: string,
  ) =>
    (
      await apiClient.patch<{ message: Message }>(
        messagePath(conversationId, messageId),
        { body },
      )
    ).message,
  deleteMessage: (conversationId: string, messageId: string) =>
    apiClient.delete<void>(messagePath(conversationId, messageId)),
  markRead: (conversationId: string, messageId: string) =>
    apiClient.post<void>(`${conversationPath(conversationId)}/read`, {
      message_id: messageId,
    }),
  addReaction: (conversationId: string, messageId: string, emoji: string) =>
    apiClient.post<void>(
      `${messagePath(conversationId, messageId)}/reactions`,
      {
        emoji,
      },
    ),
  removeReaction: (conversationId: string, messageId: string, emoji: string) =>
    apiClient.delete<void>(
      `${messagePath(conversationId, messageId)}/reactions/${encodeURIComponent(emoji)}`,
    ),
  setMessagePinned: (
    conversationId: string,
    messageId: string,
    pinned: boolean,
  ) =>
    pinned
      ? apiClient.post<void>(`${messagePath(conversationId, messageId)}/pin`)
      : apiClient.delete<void>(`${messagePath(conversationId, messageId)}/pin`),
  pinnedMessages: async (conversationId: string) =>
    (
      await apiClient.get<{ messages: Message[] | null }>(
        `${conversationPath(conversationId)}/pinned`,
      )
    ).messages ?? [],
  media: async (conversationId: string, params: PaginationParams = {}) => {
    const response = await apiClient.get<MessagesResponse>(
      `${conversationPath(conversationId)}/media${query(params)}`,
    );
    return page(response.messages ?? [], response.next_cursor);
  },
  /** Searches one conversation, or every chat when no id is given. */
  search: async (
    q: string,
    conversationId?: string,
    params: PaginationParams = {},
  ) => {
    const path = conversationId
      ? `${conversationPath(conversationId)}/search`
      : '/chat/search';
    const response = await apiClient.get<MessagesResponse>(
      `${path}${query({ ...params, q })}`,
    );
    return page(response.messages ?? [], response.next_cursor);
  },
  events: (conversationId: string) =>
    new EventSource(
      `${apiConfig.baseUrl}${conversationPath(conversationId)}/events`,
      { headers: authHeaders() },
    ),
  presence: async (conversationId: string) =>
    (
      await apiClient.get<{ user_ids: string[] | null }>(
        `${conversationPath(conversationId)}/presence`,
      )
    ).user_ids ?? [],
  refreshPresence: (conversationId: string) =>
    apiClient.post<void>(`${conversationPath(conversationId)}/presence`),
  clearPresence: (conversationId: string) =>
    apiClient.delete<void>(`${conversationPath(conversationId)}/presence`),
  refreshTyping: (conversationId: string) =>
    apiClient.post<void>(`${conversationPath(conversationId)}/typing`),
  clearTyping: (conversationId: string) =>
    apiClient.delete<void>(`${conversationPath(conversationId)}/typing`),
};

const authHeaders = () => {
  const token = useSessionStore.getState().session?.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const page = <T>(items: T[], next_cursor?: string | null): CursorPage<T> => ({
  items,
  next_cursor,
});

const query = (params: Record<string, string | number | undefined>) => {
  const values = Object.entries(params).filter(
    ([, value]) => value !== undefined,
  );
  return values.length
    ? `?${new URLSearchParams(values.map(([key, value]) => [key, String(value)]))}`
    : '';
};

export * from './types';
