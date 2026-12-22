import { ApiError, apiClient } from '$api/client';
import { apiConfig } from '$constants';
import { useSessionStore } from '$zustand/session';
import EventSource from 'react-native-sse';
import type {
  BlockedUser,
  Comment,
  Connection,
  CreateCommentPayload,
  CreatePostPayload,
  CursorPage,
  NotificationActivityResponse,
  PaginationParams,
  Post,
  UpdatePostPayload,
} from './types';

export const socialApi = {
  users: async (params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      users?: Connection[] | null;
      items?: Connection[] | null;
      next_cursor?: string | null;
    }>(`/users${query(params)}`);
    return page(response.users ?? response.items ?? [], response.next_cursor);
  },
  feed: async (params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      posts: Post[];
      next_cursor?: string | null;
    }>(`/feed${query(params)}`);
    return page(response.posts, response.next_cursor);
  },
  userPosts: async (userId: string, params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      posts: Post[];
      next_cursor?: string | null;
    }>(`/users/${encodeURIComponent(userId)}/posts${query(params)}`);
    return page(response.posts, response.next_cursor);
  },
  createPost: async (payload: CreatePostPayload) =>
    (await apiClient.post<{ post: Post }>('/posts', payload)).post,
  getPost: async (id: string) =>
    (await apiClient.get<{ post: Post }>(`/posts/${encodeURIComponent(id)}`))
      .post,
  updatePost: async (id: string, payload: UpdatePostPayload) =>
    (
      await apiClient.patch<{ post: Post }>(
        `/posts/${encodeURIComponent(id)}`,
        payload,
      )
    ).post,
  deletePost: (id: string) =>
    apiClient.delete<void>(`/posts/${encodeURIComponent(id)}`),
  toggleLike: (id: string, liked: boolean) =>
    liked
      ? apiClient.delete<void>(`/posts/${encodeURIComponent(id)}/like`)
      : apiClient.post<void>(`/posts/${encodeURIComponent(id)}/like`),
  toggleSave: (id: string, saved: boolean) =>
    saved
      ? apiClient.delete<void>(`/posts/${encodeURIComponent(id)}/save`)
      : apiClient.post<void>(`/posts/${encodeURIComponent(id)}/save`),
  comments: async (postId: string, params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      comments?: Comment[] | null;
      next_cursor?: string | null;
    }>(`/posts/${encodeURIComponent(postId)}/comments${query(params)}`);
    return page(response.comments ?? [], response.next_cursor);
  },
  createComment: async (postId: string, payload: CreateCommentPayload) =>
    (
      await apiClient.post<{ comment: Comment }>(
        `/posts/${encodeURIComponent(postId)}/comments`,
        payload,
      )
    ).comment,
  deleteComment: (commentId: string) =>
    apiClient.delete<void>(`/comments/${encodeURIComponent(commentId)}`),
  toggleCommentLike: (commentId: string, liked: boolean) =>
    liked
      ? apiClient.delete<void>(
          `/comments/${encodeURIComponent(commentId)}/like`,
        )
      : apiClient.post<void>(`/comments/${encodeURIComponent(commentId)}/like`),
  toggleFollow: (userId: string, following: boolean) =>
    following
      ? apiClient.delete<void>(`/users/${encodeURIComponent(userId)}/follow`)
      : apiClient.post<void>(`/users/${encodeURIComponent(userId)}/follow`),
  toggleBlock: (userId: string, blocked: boolean) =>
    blocked
      ? apiClient.delete<void>(`/users/${encodeURIComponent(userId)}/block`)
      : apiClient.post<void>(`/users/${encodeURIComponent(userId)}/block`),
  blockedUsers: async () =>
    (await apiClient.get<{ users: BlockedUser[] }>('/me/blocks')).users,
  createReport: (payload: import('./types').CreateReportPayload) =>
    apiClient.post<void>('/reports', payload),
  createSafetyReport: async (
    payload: import('./types').CreateSafetyReportPayload,
  ) => {
    try {
      return await apiClient.request<import('./types').SafetyReportReceipt>(
        '/safety-reports',
        { method: 'POST', body: payload, sensitive: true },
      );
    } catch (error) {
      const { related_id, related_type } = payload;
      if (
        !(error instanceof ApiError) ||
        error.status !== 404 ||
        !related_id ||
        !related_type
      ) {
        throw error;
      }

      // Older deployed APIs accept contextual reports through /reports.
      // Keep the child-safety category in details until /safety-reports ships.
      const categoryAndSource = `category=${payload.category}; source=${payload.source}\n\n`;
      const maxDescriptionBytes = 2000 - utf8ByteLength(categoryAndSource);
      const details =
        categoryAndSource +
        truncateUtf8(payload.description, maxDescriptionBytes);
      await apiClient.request<void>('/reports', {
        method: 'POST',
        body: {
          target_type: related_type === 'reel' ? 'post' : related_type,
          target_id: related_id,
          reason: 'illegal',
          details,
        },
        sensitive: true,
      });
      return { status: 'received' as const };
    }
  },
  notifications: async (params: PaginationParams = {}) => {
    const response = await apiClient.get<{
      notifications: import('./types').Notification[];
      next_cursor?: string | null;
    }>(`/notifications${query(params)}`);
    return page(response.notifications, response.next_cursor);
  },
  notificationActivity: async (params: {
    tz: string;
    limit?: number;
    cursor?: string;
  }) => {
    return apiClient.get<NotificationActivityResponse>(
      `/notifications/activity${query(params)}`,
    );
  },
  connections: async (
    userId: string,
    type: import('./types').ConnectionType,
    params: PaginationParams = {},
  ) => {
    const response = await apiClient.get<{
      items: import('./types').Connection[] | null;
      next_cursor?: string | null;
    }>(
      `/users/${encodeURIComponent(userId)}/connections${query({ ...params, type })}`,
    );
    return page(response.items ?? [], response.next_cursor);
  },
  markNotificationRead: (id: string) =>
    apiClient.post<void>(`/notifications/${encodeURIComponent(id)}/read`),
  notificationEvents: () =>
    new EventSource(`${apiConfig.baseUrl}/notifications/events`, {
      headers: authHeaders(),
    }),
};

const utf8ByteLength = (value: string) =>
  Array.from(value).reduce((size, character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return (
      size +
      (codePoint <= 0x7f
        ? 1
        : codePoint <= 0x7ff
          ? 2
          : codePoint <= 0xffff
            ? 3
            : 4)
    );
  }, 0);

const truncateUtf8 = (value: string, maxBytes: number) => {
  let output = '';
  let size = 0;
  for (const character of value) {
    const characterSize = utf8ByteLength(character);
    if (size + characterSize > maxBytes) break;
    output += character;
    size += characterSize;
  }
  return output;
};

const authHeaders = () => {
  const token = useSessionStore.getState().session?.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Older API builds encode an empty list as null.
const page = <T>(
  items: T[] | null,
  next_cursor?: string | null,
): CursorPage<T> => ({
  items: items ?? [],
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
