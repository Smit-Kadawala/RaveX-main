// ---------- Personalization Onboarding Data ----------
// Used by the 4-step onboarding personalization flow

export type EventModeOption = {
  id: string;
  icon: string;
  label: string;
  subtitle: string;
};

export type SliderConfig = {
  id: string;
  label: string;
  leftLabel: string;
  rightLabel: string;
  defaultValue: number;
};

export type MustHaveTag = {
  id: string;
  label: string;
};

export type CrewRoleOption = {
  id: string;
  icon: string;
  label: string;
  subtitle: string;
};

// ---- Step 1: Event Mode ----
export const eventModeOptions: EventModeOption[] = [
  {
    id: 'front-row',
    icon: 'waves',
    label: 'Front row',
    subtitle: 'In the bass, always',
  },
  {
    id: 'stage-explorer',
    icon: 'compass-outline',
    label: 'Stage explorer',
    subtitle: 'Hunt the hidden gems',
  },
  {
    id: 'social-butterfly',
    icon: 'account-group',
    label: 'Social butterfly',
    subtitle: 'Crew over setlist',
  },
  {
    id: 'vibe-seeker',
    icon: 'weather-night',
    label: 'Vibe seeker',
    subtitle: 'Atmosphere first',
  },
];

// ---- Step 2: Energy Dial ----
export const energySliders: SliderConfig[] = [
  {
    id: 'energy',
    label: 'Energy level',
    leftLabel: 'Meditative',
    rightLabel: 'Peak hour only',
    defaultValue: 0.5,
  },
  {
    id: 'familiarity',
    label: 'Scene familiarity',
    leftLabel: 'Fresh explorer',
    rightLabel: 'Scene veteran',
    defaultValue: 0.5,
  },
  {
    id: 'crowd',
    label: 'Crowd size',
    leftLabel: 'Intimate venues',
    rightLabel: 'Mainstage tens of thousands',
    defaultValue: 0.5,
  },
];

// ---- Step 3: Must-Haves ----
export const mustHaveTags: MustHaveTag[] = [
  { id: 'camping', label: 'Camping on-site' },
  { id: 'silent-disco', label: 'Silent disco' },
  { id: 'art', label: 'Art installations' },
  { id: 'healing', label: 'Healing field' },
  { id: 'food', label: 'Good food scene' },
  { id: 'late-night', label: 'Late-night stages' },
  { id: 'surprises', label: 'Lineup surprises' },
  { id: 'boutique', label: 'Boutique vibe' },
];

export const postEventTags: MustHaveTag[] = [
  { id: 'share-setlist', label: 'Share the setlist' },
  { id: 'rate-sets', label: 'Rate every set' },
  { id: 'hunt-tracks', label: 'Hunt new tracks' },
  { id: 'plan-next', label: 'Plan the next one' },
];

// ---- Step 4: Crew Role ----
export const crewRoleOptions: CrewRoleOption[] = [
  {
    id: 'organiser',
    icon: 'clipboard-text-outline',
    label: 'The organiser',
    subtitle: 'You plan everything',
  },
  {
    id: 'hype-master',
    icon: 'bullhorn-outline',
    label: 'Hype master',
    subtitle: 'Energy in the group',
  },
  {
    id: 'solo-wanderer',
    icon: 'headphones',
    label: 'Solo wanderer',
    subtitle: 'Meet people there',
  },
  {
    id: 'the-guide',
    icon: 'map-marker',
    label: 'The guide',
    subtitle: 'Always knows the spot',
  },
  {
    id: 'documenter',
    icon: 'camera-outline',
    label: 'Documenter',
    subtitle: 'You capture the memories',
  },
  {
    id: 'go-with-flow',
    icon: 'leaf',
    label: 'Go with the flow',
    subtitle: 'No plans, just presence',
  },
];
