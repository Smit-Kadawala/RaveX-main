import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { track } from '$analytics';
import { authApi } from '$api/auth';
import { socialApi } from '$api/social';
import type { Connection, ConnectionType, CursorPage } from '$api/social';
import { mediaApi } from '$api/media';
import { useSessionStore } from '$zustand/session';
import { profileApi } from './index';
import type {
  GridTab,
  ProfileHeader,
  UpdateProfilePayload,
  UpdatedProfile,
} from './types';

export const profileKeys = {
  all: ['profile'] as const,
  detail: (handleOrId: string) => ['profile', 'detail', handleOrId] as const,
  grid: (userId: string, tab: GridTab) =>
    ['profile', 'grid', userId, tab] as const,
  connections: (userId: string, type: ConnectionType) =>
    ['profile', 'connections', userId, type] as const,
  users: (userId: string) => ['profile', 'users', userId] as const,
};

/** The signed-in user's own profile is always cached under "me". */
export const ME = 'me';

export const useProfile = (handleOrId: string) =>
  useQuery({
    queryKey: profileKeys.detail(handleOrId),
    queryFn: async () => {
      const myId = useSessionStore.getState().session?.userId;
      if (handleOrId !== ME || !myId) return profileApi.get(handleOrId);
      // The profile endpoint also answers signed-out callers, with the public
      // view. Asking for the account at the same time renews an ended session,
      // so then the profile is simply read again as its owner.
      const [profile] = await Promise.all([
        profileApi.get(myId).catch((error: unknown) => error),
        authApi.me(),
      ]);
      return (profile as ProfileHeader).is_own_profile
        ? (profile as ProfileHeader)
        : profileApi.get(myId);
    },
    enabled: Boolean(handleOrId),
    staleTime: 60_000,
    // A private or blocked profile answers 403 and will not change on retry.
    retry: (count, error) =>
      count < 2 && !('status' in error && error.status === 403),
  });

export const useProfileGrid = (userId: string, tab: GridTab, enabled = true) =>
  useInfiniteQuery({
    queryKey: profileKeys.grid(userId, tab),
    queryFn: ({ pageParam }) =>
      profileApi.grid(userId, tab, { limit: 24, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: Boolean(userId) && enabled,
    staleTime: 60_000,
  });

export const useConnections = (userId: string, type: ConnectionType) =>
  useInfiniteQuery({
    queryKey: profileKeys.connections(userId, type),
    queryFn: ({ pageParam }) =>
      socialApi.connections(userId, type, { limit: 30, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: Boolean(userId),
  });

/** A short directory page used by the Find Friends screen. */
export const useUsers = (userId: string) =>
  useQuery({
    queryKey: profileKeys.users(userId),
    queryFn: async () => (await socialApi.users({ limit: 30 })).items,
    enabled: Boolean(userId),
    staleTime: 60_000,
  });

/** Applies a change to every cached copy of one user's profile header. */
const updateCachedProfiles = (
  client: QueryClient,
  userId: string,
  update: (profile: ProfileHeader) => ProfileHeader,
) =>
  client.setQueriesData<ProfileHeader>(
    { queryKey: ['profile', 'detail'] },
    profile => (profile && profile.id === userId ? update(profile) : profile),
  );

export const useUpdateProfile = () => {
  const client = useQueryClient();
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => profileApi.update(payload),
    onSuccess: (updated: UpdatedProfile, payload) => {
      track('Profile Updated', { fields: Object.keys(payload) });
      updateCachedProfiles(client, myUserId, profile => ({
        ...profile,
        ...updated,
      }));
      return client.invalidateQueries({ queryKey: profileKeys.detail(ME) });
    },
  });
};

export const useUploadProfilePhoto = () => {
  const update = useUpdateProfile();
  return useMutation({
    mutationFn: async ({
      kind,
      uri,
      contentType,
    }: {
      kind: 'avatar' | 'cover';
      uri: string;
      contentType: string;
    }) => {
      const url = await mediaApi.upload({
        uri,
        contentType,
        purpose: kind === 'avatar' ? 'profile_avatar' : 'profile_cover',
      });
      return update.mutateAsync(
        kind === 'avatar' ? { avatar_url: url } : { cover_url: url },
      );
    },
    onSuccess: (_data, { kind }) => track('Profile Photo Uploaded', { kind }),
    onError: (error, { kind }) =>
      track('Profile Photo Upload Failed', { kind, error: error.message }),
  });
};

type ConnectionPages = InfiniteData<CursorPage<Connection>>;

export const useToggleFollow = () => {
  const client = useQueryClient();
  const myUserId = useSessionStore(state => state.session?.userId ?? '');

  const setFollowing = (userId: string, following: boolean) =>
    client.setQueriesData<ConnectionPages>(
      { queryKey: ['profile', 'connections'] },
      data =>
        data && {
          ...data,
          pages: data.pages.map(page => ({
            ...page,
            items: page.items.map(item =>
              item.id === userId ? { ...item, is_following: following } : item,
            ),
          })),
        },
    );

  const setContactFollowing = (userId: string, following: boolean) =>
    client.setQueryData<Connection[]>(['chat', 'contacts', myUserId], data =>
      data?.map(person =>
        person.id === userId ? { ...person, is_following: following } : person,
      ),
    );

  const setDirectoryFollowing = (userId: string, following: boolean) =>
    client.setQueryData<Connection[]>(profileKeys.users(myUserId), data =>
      data?.map(person =>
        person.id === userId ? { ...person, is_following: following } : person,
      ),
    );

  return useMutation({
    mutationFn: ({
      userId,
      following,
    }: {
      userId: string;
      following: boolean;
    }) => (following ? profileApi.unfollow(userId) : profileApi.follow(userId)),
    onMutate: ({ userId, following }) => {
      setFollowing(userId, !following);
      setContactFollowing(userId, !following);
      setDirectoryFollowing(userId, !following);
      updateCachedProfiles(client, userId, profile => ({
        ...profile,
        is_following: !following,
        counts: {
          ...profile.counts,
          followers: Math.max(
            0,
            profile.counts.followers + (following ? -1 : 1),
          ),
        },
      }));
    },
    onSuccess: (result, { userId, following }) => {
      track(following ? 'User Unfollowed' : 'User Followed', {
        target_user_id: userId,
      });
      updateCachedProfiles(client, userId, profile => ({
        ...profile,
        is_following: result.is_following,
        counts: { ...profile.counts, followers: result.counts.followers },
      }));
    },
    onError: (_error, { userId, following }) => {
      setFollowing(userId, following);
      setContactFollowing(userId, following);
      setDirectoryFollowing(userId, following);
      updateCachedProfiles(client, userId, profile => ({
        ...profile,
        is_following: following,
        counts: {
          ...profile.counts,
          followers: Math.max(
            0,
            profile.counts.followers + (following ? 1 : -1),
          ),
        },
      }));
    },
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: profileKeys.detail(ME) }),
        client.invalidateQueries({ queryKey: profileKeys.users(myUserId) }),
        client.invalidateQueries({
          queryKey: profileKeys.connections(myUserId, 'following'),
        }),
        // Following changes who lands in message requests and contacts.
        client.invalidateQueries({ queryKey: ['chat', 'contacts'] }),
      ]),
  });
};
