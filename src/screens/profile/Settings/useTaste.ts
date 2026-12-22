import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { track } from '$analytics';
import { exploreKeys } from '$api/explore/hooks';
import {
  authApi,
  type PreferenceOption,
  type PreferencesPayload,
  type PreferencesResponse,
} from '$api/auth';

export type TasteCategory = 'genres' | 'artists';

const selectedIds = (options: PreferenceOption[]) =>
  options.filter(option => option.selected).map(option => option.id);

/**
 * The save endpoint replaces every preference, so the ones Settings does not
 * show are sent back as they were.
 */
export const tastePayload = (
  data: NonNullable<PreferencesResponse['data']>,
  category: TasteCategory,
  ids: string[],
): PreferencesPayload => ({
  experience_modes: selectedIds(data.experience_modes),
  genres: selectedIds(data.taste.genres),
  artists: selectedIds(data.taste.artists),
  festivals: selectedIds(data.taste.festivals),
  things_you_need: selectedIds(data.festival_preferences.things_you_need),
  post_event_ritual: selectedIds(data.festival_preferences.post_event_ritual),
  crew_roles: selectedIds(data.crew_roles),
  [category]: ids,
});

const PREFERENCES_KEY = ['preferences'];

/** Genres and artists, which decide the order of Explore's "For You". */
export function useTaste() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: PREFERENCES_KEY,
    queryFn: authApi.preferences,
  });
  const save = useMutation({
    mutationFn: async ({
      category,
      ids,
    }: {
      category: TasteCategory;
      ids: string[];
    }) => {
      const latest = (await authApi.preferences()).data;
      if (!latest) throw new Error('Preferences are unavailable.');
      await authApi.savePreferences(tastePayload(latest, category, ids));
    },
    onSuccess: async (_saved, { category, ids }) => {
      track('Music Preferences Saved', { category, count: ids.length });
      void client.invalidateQueries({ queryKey: exploreKeys.announcements });
      // The save reply has no preferences in it, so read them again.
      await client.invalidateQueries({ queryKey: PREFERENCES_KEY });
    },
  });
  return { query, taste: query.data?.data?.taste, save };
}
