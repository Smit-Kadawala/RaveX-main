import { apiClient } from '$api/client';
import type {
  AnnouncementDetail,
  CreateAnnouncementPayload,
  ExploreLocationCountry,
  ExploreAnnouncement,
  ArtistResult,
  ExploreEvent,
  ExploreEventPage,
  ExploreEventParams,
  ExploreFilterOptions,
  PlaceResult,
} from './types';

const query = (params: Record<string, string | number | undefined> = {}) => {
  const values = Object.entries(params).filter(
    ([, value]) => value !== undefined,
  );
  return values.length
    ? `?${new URLSearchParams(values.map(([key, value]) => [key, String(value)]))}`
    : '';
};

export const exploreApi = {
  /** Events that have not ended. */
  events: async (
    params: ExploreEventParams & { limit?: number; cursor?: string } = {},
  ): Promise<ExploreEventPage> => {
    const response = await apiClient.get<{
      events: ExploreEvent[];
      next_cursor?: string | null;
      total: number;
      personalized: boolean;
    }>(`/explore/events${query(params)}`);
    return {
      items: response.events ?? [],
      next_cursor: response.next_cursor,
      total: response.total ?? 0,
      personalized: Boolean(response.personalized),
    };
  },

  filters: () => apiClient.get<ExploreFilterOptions>('/explore/filters'),

  search: (q: string) =>
    apiClient.get<{ artists: ArtistResult[]; places: PlaceResult[] }>(
      `/explore/search${query({ q })}`,
    ),

  locations: async () =>
    (
      await apiClient.get<{ countries: ExploreLocationCountry[] }>(
        '/explore/locations?upcoming=true',
      )
    ).countries ?? [],

  announcement: (id: string) =>
    apiClient.get<AnnouncementDetail>(
      `/explore/announcements/${encodeURIComponent(id)}`,
    ),

  /** Admins and moderators only. */
  deleteAnnouncement: (id: string) =>
    apiClient.delete<void>(`/explore/announcements/${encodeURIComponent(id)}`),

  createAnnouncement: async (payload: CreateAnnouncementPayload) =>
    (
      await apiClient.post<{ announcement: ExploreAnnouncement }>(
        '/explore/announcements',
        payload,
      )
    ).announcement,
};

export * from './types';
