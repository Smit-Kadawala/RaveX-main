import {
  useMutation,
  useQuery,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { track } from '$analytics';
import { socialApi } from './index';
import type { CreateCommentPayload } from './types';

export const socialKeys = {
  feed: ['feed'] as const,
  post: (id: string) => ['post', id] as const,
  comments: (id: string) => ['post', id, 'comments'] as const,
};
export const notificationKeys = { list: ['notifications'] as const };
export const useNotificationActivity = (limit = 30) => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  return useInfiniteQuery({
    // Version the key because the earlier activity query cached a plain response,
    // while this hook stores InfiniteData with `pages` and `pageParams`.
    queryKey: [...notificationKeys.list, 'activity', 'grouped-v1', limit, tz],
    queryFn: ({ pageParam }) =>
      socialApi.notificationActivity({
        tz,
        limit,
        cursor: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    refetchInterval: 60_000,
  });
};

export const useFeed = (limit = 30) =>
  useInfiniteQuery({
    queryKey: socialKeys.feed,
    queryFn: ({ pageParam }) => socialApi.feed({ limit, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
  });
export const useUserPosts = (userId: string, limit = 30) =>
  useInfiniteQuery({
    queryKey: ['user-posts', userId],
    queryFn: ({ pageParam }) =>
      socialApi.userPosts(userId, { limit, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: Boolean(userId),
  });
export const usePost = (id: string) =>
  useQuery({
    queryKey: socialKeys.post(id),
    queryFn: () => socialApi.getPost(id),
    enabled: Boolean(id),
  });
export const usePostComments = (id: string, enabled = true) =>
  useInfiniteQuery({
    queryKey: socialKeys.comments(id),
    queryFn: ({ pageParam }) =>
      socialApi.comments(id, { limit: 50, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: Boolean(id) && enabled,
  });
export const useCreatePost = () =>
  useMutation({
    mutationFn: socialApi.createPost,
    onSuccess: (post, { visibility, media, body }) =>
      track('Post Created', {
        post_id: post.id,
        visibility,
        media_count: media?.length ?? 0,
        has_caption: Boolean(body?.trim()),
      }),
    onError: error => track('Post Create Failed', { error: error.message }),
  });
export const useCreateComment = () =>
  useMutation({
    mutationFn: ({
      postId,
      ...payload
    }: CreateCommentPayload & { postId: string }) =>
      socialApi.createComment(postId, payload),
    onSuccess: (_data, { postId, parent_id }) =>
      track('Comment Added', { post_id: postId, is_reply: Boolean(parent_id) }),
  });
export const useTogglePostLike = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, liked }: { id: string; liked: boolean }) =>
      socialApi.toggleLike(id, liked),
    onSuccess: (_data, { id, liked }) =>
      track(liked ? 'Post Unliked' : 'Post Liked', { post_id: id }),
    onSettled: (_data, _error, variables) =>
      client.invalidateQueries({ queryKey: socialKeys.post(variables.id) }),
  });
};
export const useTogglePostSave = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      socialApi.toggleSave(id, saved),
    onSuccess: (_data, { id, saved }) =>
      track(saved ? 'Post Unsaved' : 'Post Saved', { post_id: id }),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: socialKeys.feed }),
        client.invalidateQueries({ queryKey: ['profile', 'grid'] }),
      ]),
  });
};
export const useDeletePost = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: socialApi.deletePost,
    onSuccess: async (_data, id) => {
      track('Post Deleted', { post_id: id });
      client.removeQueries({ queryKey: socialKeys.post(id), exact: true });
      await Promise.all([
        client.invalidateQueries({ queryKey: socialKeys.feed }),
        client.invalidateQueries({ queryKey: ['user-posts'] }),
        client.invalidateQueries({ queryKey: ['profile', 'grid'] }),
      ]);
    },
    onError: error => track('Post Delete Failed', { error: error.message }),
  });
};
export const useNotifications = (limit = 30) =>
  useInfiniteQuery({
    queryKey: notificationKeys.list,
    queryFn: ({ pageParam }) =>
      socialApi.notifications({ limit, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    refetchInterval: 60_000,
  });
export const useMarkNotificationRead = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: socialApi.markNotificationRead,
    onSuccess: async (_result, id) => {
      track('Notification Opened', { notification_id: id });
      await client.invalidateQueries({ queryKey: notificationKeys.list });
    },
  });
};
export const useCreateReport = () =>
  useMutation({
    mutationFn: socialApi.createReport,
    onSuccess: (_data, { target_type, target_id, reason }) =>
      track('Content Reported', { target_type, target_id, reason }),
  });

export const useCreateSafetyReport = () =>
  useMutation({
    mutationFn: socialApi.createSafetyReport,
    onSuccess: (_data, { category, source }) =>
      track('Safety Report Submitted', { category, source }),
  });
