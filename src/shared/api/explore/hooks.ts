import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { exploreApi } from './index';
import type { CreateAnnouncementPayload, ExploreEventParams } from './types';

// Everything lives under one prefix, so posting or deleting an event
// refreshes every list, count and filter choice.
export const exploreKeys = {
  announcements: ['explore', 'announcements'] as const,
  events: (params: ExploreEventParams) =>
    ['explore', 'announcements', 'events', params] as const,
  count: (params: ExploreEventParams) =>
    ['explore', 'announcements', 'count', params] as const,
  filters: ['explore', 'announcements', 'filters'] as const,
  search: (q: string) => ['explore', 'announcements', 'search', q] as const,
  locations: ['explore', 'announcements', 'locations'] as const,
};

export const useExploreEvents = (
  params: ExploreEventParams = {},
  { limit = 20, enabled = true }: { limit?: number; enabled?: boolean } = {},
) =>
  useInfiniteQuery({
    queryKey: [...exploreKeys.events(params), limit],
    queryFn: ({ pageParam }) =>
      exploreApi.events({ ...params, limit, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: page => page.next_cursor ?? undefined,
    enabled,
  });

/** How many events match, for the "Show 12 events" button. */
export const useExploreEventCount = (params: ExploreEventParams) =>
  useQuery({
    queryKey: exploreKeys.count(params),
    queryFn: async () =>
      (await exploreApi.events({ ...params, limit: 1 })).total,
    placeholderData: keepPreviousData,
  });

/** Event types and genres that have events. */
export const useExploreFilterOptions = () =>
  useQuery({
    queryKey: exploreKeys.filters,
    queryFn: exploreApi.filters,
    staleTime: 5 * 60 * 1000,
  });

/** Artists, cities and venues matching the text. */
export const useExploreSearch = (q: string) =>
  useQuery({
    queryKey: exploreKeys.search(q),
    queryFn: () => exploreApi.search(q),
    enabled: q.length > 0,
  });

/** Countries and cities that have events, for the Explore filter. */
export const useExploreLocations = (enabled = true) =>
  useQuery({
    queryKey: exploreKeys.locations,
    queryFn: () => exploreApi.locations(),
    enabled,
    staleTime: 5 * 60 * 1000,
  });

export const useAnnouncement = (id: string) =>
  useQuery({
    queryKey: [...exploreKeys.announcements, 'detail', id],
    queryFn: () => exploreApi.announcement(id),
    enabled: Boolean(id),
  });

export const useDeleteAnnouncement = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => exploreApi.deleteAnnouncement(id),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: exploreKeys.announcements }),
  });
};

export const useCreateAnnouncement = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAnnouncementPayload) =>
      exploreApi.createAnnouncement(payload),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: exploreKeys.announcements }),
  });
};
