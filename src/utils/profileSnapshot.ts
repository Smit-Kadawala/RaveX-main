import { currentUser, type UserProfile } from '../data/ravex';
import type { OnboardingData } from '../store/useAppStore';

const frequencyLabels: Record<string, string> = {
  g_techno: 'Techno',
  g_bass: 'Bass music',
  g_house: 'House',
  g_ambient: 'Ambient',
  g_trance: 'Trance',
  g_experimental: 'Experimental',
  a_skrillex: 'Skrillex',
  a_charlotte: 'Charlotte de Witte',
  a_kode9_1: 'Kode9',
  a_kode9_2: 'Kode9',
  a_rival: 'Rival Consoles',
  f_berghain: 'Berghain Nights',
  f_glastonbury: 'Glastonbury',
  f_burningman: 'Burning Man',
  f_sonar: 'Sonar Barcelona',
  f_nuits: 'Nuits Sonores',
};

const roleLabels: Record<string, string> = {
  organiser: 'The organiser',
  'hype-master': 'Hype master',
  'solo-wanderer': 'Solo wanderer',
  'the-guide': 'The guide',
  documenter: 'Documenter',
  'go-with-flow': 'Go with the flow',
};

const modeLabels: Record<string, string> = {
  'front-row': 'Front row',
  'stage-explorer': 'Stage explorer',
  'social-butterfly': 'Social butterfly',
  'vibe-seeker': 'Vibe seeker',
};

const preferenceLabels: Record<string, string> = {
  camping: 'Camping on-site',
  'silent-disco': 'Silent disco',
  art: 'Art installations',
  healing: 'Healing field',
  food: 'Good food scene',
  'late-night': 'Late-night stages',
  surprises: 'Lineup surprises',
  boutique: 'Boutique vibe',
  'share-setlist': 'Share the setlist',
  'rate-sets': 'Rate every set',
  'hunt-tracks': 'Hunt new tracks',
  'plan-next': 'Plan the next one',
};

export type ProfileSnapshot = {
  avatarSource?: UserProfile['avatar'];
  avatarUri?: string;
  bio: string;
  clearance: string;
  displayName: string;
  energy: number;
  eventMode: string;
  frequencies: string[];
  handle: string;
  isPublic: boolean;
  location: string;
  mustHaves: string[];
  role: string;
  sector: string;
  serial: string;
  tags: string[];
};

function serialFor(handle: string) {
  const checksum = Array.from(handle).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );
  return `RVX-${String(checksum % 10000).padStart(4, '0')}-01`;
}

export function createProfileSnapshot(
  onboarding: OnboardingData,
  fallback: UserProfile = currentUser,
): ProfileSnapshot {
  const profile = onboarding.profile_setup;
  const handle = (
    profile?.username || fallback.handle.replace(/^@/, '')
  ).replace(/^@/, '');
  const frequencies = (onboarding.frequencies?.selected_items || [])
    .map(item => frequencyLabels[item])
    .filter((item): item is string => Boolean(item));
  frequencies.push(
    ...(onboarding.frequencies?.custom_genres ?? []),
    ...(onboarding.frequencies?.custom_artists ?? []),
    ...(onboarding.frequencies?.custom_festivals ?? []),
  );
  const tags = profile?.vibes?.length ? profile.vibes : frequencies.slice(0, 4);
  const familiarity = onboarding.energy_dials?.scene_familiarity ?? 0.5;
  const level = Math.max(1, Math.min(9, Math.round(familiarity * 8) + 1));
  const primaryFrequency = frequencies[0] || tags[0] || 'Open signal';
  const selectedMode = onboarding.event_mode?.selected_mode || '';

  return {
    avatarSource: profile?.avatar_uri ? undefined : fallback.avatar,
    avatarUri: profile?.avatar_uri,
    bio: profile?.bio || fallback.bio,
    clearance: `LEVEL ${String(level).padStart(2, '0')}`,
    displayName: profile?.display_name || fallback.displayName,
    energy: onboarding.energy_dials?.energy_level ?? 0.5,
    eventMode:
      selectedMode === 'other'
        ? onboarding.event_mode?.custom_mode || 'Other'
        : modeLabels[selectedMode] || 'Unclassified',
    frequencies,
    handle,
    isPublic: profile?.is_public ?? true,
    location: profile?.location || fallback.location,
    mustHaves: (onboarding.must_haves?.selected_tags || [])
      .map(item => preferenceLabels[item])
      .filter((item): item is string => Boolean(item)),
    role:
      roleLabels[onboarding.crew_role?.selected_role || ''] ||
      'Independent member',
    sector: primaryFrequency.toUpperCase().replace(/\s+/g, '_').slice(0, 14),
    serial: serialFor(handle),
    tags,
  };
}
