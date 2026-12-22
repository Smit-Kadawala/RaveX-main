import { apiClient } from '$api/client';
import type { CursorPage, PaginationParams } from '$api/social';
import type {
  FollowResult,
  GridItem,
  GridTab,
  ProfileHeader,
  UpdatedProfile,
  UpdateProfilePayload,
} from './types';

const userPath = (handleOrId: string) =>
  `/users/${encodeURIComponent(handleOrId)}`;

export const profileApi = {
  /** Accepts a handle, a user id or "me". */
  get: async (handleOrId: string) =>
    (
      await apiClient.get<{ profile: ProfileHeader }>(
        `${userPath(handleOrId)}/profile?posts_limit=1`,
      )
    ).profile,
  grid: async (
    handleOrId: string,
    tab: GridTab,
    params: PaginationParams = {},
  ): Promise<CursorPage<GridItem>> => {
    const search = new URLSearchParams({
      tab,
      limit: String(params.limit ?? 24),
    });
    if (params.cursor) search.set('cursor', params.cursor);
    const response = await apiClient.get<{
      items: GridItem[] | null;
      next_cursor?: string | null;
    }>(`${userPath(handleOrId)}/posts?${search}`);
    return { items: response.items ?? [], next_cursor: response.next_cursor };
  },
  update: async (payload: UpdateProfilePayload) =>
    (
      await apiClient.patch<{ profile: UpdatedProfile }>(
        '/users/me/profile',
        payload,
      )
    ).profile,
  follow: (userId: string) =>
    apiClient.post<FollowResult>(`${userPath(userId)}/follow`),
  unfollow: (userId: string) =>
    apiClient.delete<FollowResult>(`${userPath(userId)}/follow`),
};

export * from './types';
