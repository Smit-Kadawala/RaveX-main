import type { OnboardingData } from '$zustand/app';
import type { PreferencesPayload } from './types';

const genreIds: Record<string, string> = {
  g_techno: 'techno',
  g_bass: 'bass_music',
  g_house: 'house',
  g_ambient: 'ambient',
  g_trance: 'trance',
  g_experimental: 'experimental',
};
const artistIds: Record<string, string> = {
  a_skrillex: 'skrillex',
  a_charlotte: 'charlotte_de_witte',
  a_kode9_1: 'kode9_dubstep',
  a_rival: 'rival_consoles',
  a_kode9_2: 'kode9_psytrance',
};
const festivalIds: Record<string, string> = {
  f_berghain: 'berghain_nights',
  f_glastonbury: 'glastonbury',
  f_burningman: 'burning_man',
  f_sonar: 'sonar_barcelona',
  f_nuits: 'nuits_sonores',
};
const needIds: Record<string, string> = {
  camping: 'camping_on_site',
  'silent-disco': 'silent_disco',
  art: 'art_installations',
  healing: 'healing_field',
  food: 'good_food_scene',
  'late-night': 'late_night_stages',
  surprises: 'lineup_surprises',
  boutique: 'boutique_vibe',
};
const ritualIds: Record<string, string> = {
  'share-setlist': 'share_setlist',
  'rate-sets': 'rate_every_set',
  'hunt-tracks': 'hunt_new_tracks',
  'plan-next': 'plan_next_one',
};

const mapKnown = (ids: string[], dictionary: Record<string, string>) =>
  ids.flatMap(id => (dictionary[id] ? [dictionary[id]] : []));

/** Translate the current onboarding form IDs into the backend preference catalog IDs. */
export const onboardingToPreferences = (
  onboarding: OnboardingData,
): PreferencesPayload => {
  const selected = onboarding.frequencies?.selected_items ?? [];
  const customGenres = onboarding.frequencies?.custom_genres ?? [];
  const customArtists = onboarding.frequencies?.custom_artists ?? [];
  const customFestivals = onboarding.frequencies?.custom_festivals ?? [];
  const mustHaves = onboarding.must_haves?.selected_tags ?? [];
  const mode = onboarding.event_mode?.selected_mode;
  const customMode = onboarding.event_mode?.custom_mode?.trim();
  const role = onboarding.crew_role?.selected_role;

  return {
    experience_modes: mode
      ? [
          mode === 'other'
            ? (customMode || 'other').toLowerCase().replace(/\s+/g, '_')
            : mode.replace(/-/g, '_'),
        ]
      : [],
    genres: [...mapKnown(selected, genreIds), ...customGenres],
    artists: [...mapKnown(selected, artistIds), ...customArtists],
    festivals: [...mapKnown(selected, festivalIds), ...customFestivals],
    things_you_need: mapKnown(mustHaves, needIds),
    post_event_ritual: mapKnown(mustHaves, ritualIds),
    crew_roles: role ? [role.replace(/-/g, '_')] : [],
  };
};
