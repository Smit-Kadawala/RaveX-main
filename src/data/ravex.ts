export type UserProfile = {
  id: string;
  handle: string;
  displayName: string;
  avatar: number;
  bio: string;
  location: string;
  followers: number;
  events: number;
  tribes: number;
  stamps: number;
  verified?: boolean;
};

export type Signal = {
  id: string;
  author: string;
  avatar?: number;
  avatarGrad?: string[];
  gradA?: string;
  gradB?: string;
  tag: string;
  title: string;
  body: string;
  image?: any;
  videoUrl?: string;
  likes: number;
  comments: number;
  live?: boolean;
};

export type EventItem = {
  id: string;
  title: string;
  subtitle: string;
  city: string;
  venue: string;
  date: string;
  time: string;
  image: any;
  status: 'live' | 'selling_fast' | 'sold_out' | 'upcoming';
  priceFrom: number;
  attendees: number;
  energy: number;
  ticketUrl?: string;
};

export type Tribe = {
  id: string;
  name: string;
  genre: string;
  image: number;
  members: number;
  activeScore: number;
  joined: boolean;
  icon?: string;
  color?: string;
  newPosts?: number;
  status?: 'Active' | 'Buzzing' | 'Quiet';
  pinned?: boolean;
  description?: string;
};

export type TribeActivity = {
  id: string;
  initials: string;
  name: string;
  action: string;
  tribeName: string;
  tribeColor: string;
  timeAgo: string;
  avatarBg: string;
  avatarText: string;
};

export type SuggestedTribe = {
  id: string;
  name: string;
  icon: string;
  reason: string;
  members: number;
  activityLabel: string;
};

export type PassportStamp = {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  rarity?: string;
  image: number;
  locked?: boolean;
};

export type MessageThread = {
  id: string;
  name: string;
  preview: string;
  avatar: number;
  time: string;
  unread?: number;
  active?: boolean;
  verified?: boolean;
};

export const images = {
  avatar: require('../assets/images/neon_avatar.jpg'),
  crowd: require('../assets/images/rave_crowd.jpg'),
  dj: require('../assets/images/cyberpunk_dj.jpg'),
};

export const currentUser: UserProfile = {
  id: 'u-techno-priest',
  handle: '@techno_priest',
  displayName: 'Alex Nova',
  avatar: images.avatar,
  bio: 'Architect of the void. Curating high-bpm frequencies and chasing warehouse echoes across the globe.',
  location: 'Berlin / Sector 4',
  followers: 12800,
  events: 42,
  tribes: 3,
  stamps: 18,
  verified: true,
};

const authors = ['@neon_prophet', '@synth_wave', '@night_owl', '@techno_priest', '@cyber_punk', '@acid_head', '@bass_nectar'];
const tags = ['#Industrial', '#GearPorn', '#FrontLeft', '#Acid', '#Techno', '#Bass'];
const imagesUrls = [
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
  'https://images.unsplash.com/photo-1540039155732-6761b54f223a?w=800',
  'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=800',
  'https://images.unsplash.com/photo-1493225457124-a1a2a5956093?w=800',
];
const videoUrls = [
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
];
const gradients = [
  { gradA: '#3cd7ff', gradB: '#cdbdff' },
  { gradA: '#ffcc44', gradB: '#39ff82' },
  { gradA: '#ffafd3', gradB: '#cdbdff' },
  { gradA: '#ff40b1', gradB: '#b84dff' },
];

export const signals: Signal[] = Array.from({ length: 100 }).map((_, i) => {
  const isVideo = i % 4 === 0;
  const live = isVideo;
  const gradient = gradients[i % gradients.length];
  
  return {
    id: `s-${i}`,
    author: authors[i % authors.length],
    tag: tags[i % tags.length],
    title: `Signal Broadcast ${i + 1}`,
    body: 'Transmitting raw frequencies across the network. Join the movement.',
    image: isVideo ? undefined : { uri: imagesUrls[i % imagesUrls.length] },
    videoUrl: isVideo ? videoUrls[i % videoUrls.length] : undefined,
    likes: Math.floor(Math.random() * 2000) + 100,
    comments: Math.floor(Math.random() * 300) + 10,
    live,
    avatarGrad: [gradient.gradA, gradient.gradB],
    gradA: gradient.gradA,
    gradB: gradient.gradB,
  };
});

export const events: EventItem[] = [
  {
    id: 'oblivion-004',
    title: 'OBLIVION // 004',
    subtitle: 'Infinity Bay',
    city: 'Mumbai',
    venue: 'Sector 4 Warehouse',
    date: 'OCT 28',
    time: '23:00 - 06:00',
    image: { uri: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800' },
    status: 'live',
    priceFrom: 1500,
    attendees: 1200,
    energy: 94,
    ticketUrl: 'https://tickets.ravex.partner.com/event/oblivion-004',
  },
  {
    id: 'sunburn-city',
    title: 'Sunburn City Festival',
    subtitle: 'Above & Beyond, Yellow Claw + more',
    city: 'Goa',
    venue: 'Vagator',
    date: 'OCT 5 - 7',
    time: '18:00',
    image: { uri: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800' },
    status: 'selling_fast',
    priceFrom: 3500,
    attendees: 8400,
    energy: 88,
    ticketUrl: 'https://tickets.ravex.partner.com/event/sunburn-city',
  },
  {
    id: 'neon-resonance',
    title: 'Neon Resonance',
    subtitle: 'Nationwide industrial broadcast',
    city: 'Berlin',
    venue: 'Tresor',
    date: 'DEC 20',
    time: '23:00',
    image: { uri: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800' },
    status: 'upcoming',
    priceFrom: 2200,
    attendees: 4200,
    energy: 91,
    ticketUrl: 'https://tickets.ravex.partner.com/event/neon-resonance',
  },
];

export const tribes: Tribe[] = [
  {
    id: 'berlin-techno-heads',
    name: 'Berlin Techno Heads',
    genre: 'Techno',
    image: images.crowd,
    members: 3841,
    activeScore: 98,
    joined: true,
    icon: 'lightning-bolt',
    color: '#b84dff',
    newPosts: 24,
    status: 'Active',
    pinned: true,
    description: 'Underground techno collective. 4/4 all night.',
  },
  {
    id: 'festival-camping',
    name: 'Festival Camping Crew',
    genre: 'Festival',
    image: images.crowd,
    members: 2210,
    activeScore: 85,
    joined: true,
    icon: 'tent',
    color: '#3cd7ff',
    newPosts: 5,
    status: 'Active',
  },
  {
    id: 'bass-music-uk',
    name: 'Bass Music UK',
    genre: 'Bass',
    image: images.dj,
    members: 8904,
    activeScore: 92,
    joined: true,
    icon: 'bullhorn',
    color: '#ff40b1',
    newPosts: 12,
    status: 'Buzzing',
  },
  {
    id: 'ambient-drone',
    name: 'Ambient & Drone Heads',
    genre: 'Ambient',
    image: images.crowd,
    members: 912,
    activeScore: 45,
    joined: true,
    icon: 'infinity',
    color: '#948ea1',
    newPosts: 0,
    status: 'Quiet',
  },
  {
    id: 'neon-void',
    name: 'Neon Void',
    genre: 'Industrial Techno',
    image: images.crowd,
    members: 4200,
    activeScore: 98,
    joined: false,
    icon: 'wave',
    color: '#b84dff',
  },
  {
    id: 'techno-pioneers',
    name: 'Techno Pioneers',
    genre: 'Berlin HQ',
    image: images.crowd,
    members: 34200,
    activeScore: 98,
    joined: true,
    icon: 'music',
    color: '#cdbdff',
  },
  {
    id: 'acid-house',
    name: 'Acid House',
    genre: 'Warehouse',
    image: images.dj,
    members: 2100,
    activeScore: 74,
    joined: false,
    icon: 'flask',
    color: '#22d3ee',
  },
];

export const tribeActivities: TribeActivity[] = [
  {
    id: 'a1',
    initials: 'KL',
    name: 'Kai L.',
    action: 'posted a new setlist in',
    tribeName: 'Berlin Techno Heads',
    tribeColor: '#b84dff',
    timeAgo: '2 min ago',
    avatarBg: 'rgba(184,77,255,0.25)',
    avatarText: '#e9d5ff',
  },
  {
    id: 'a2',
    initials: 'RS',
    name: 'Rosa S.',
    action: 'shared a ticket drop in',
    tribeName: 'Bass Music UK',
    tribeColor: '#ff40b1',
    timeAgo: '18 min ago',
    avatarBg: 'rgba(255,64,177,0.2)',
    avatarText: '#f9a8d4',
  },
  {
    id: 'a3',
    initials: 'DM',
    name: 'Dev M.',
    action: 'joined and introduced themselves in',
    tribeName: 'Festival Camping Crew',
    tribeColor: '#3cd7ff',
    timeAgo: '1 hr ago',
    avatarBg: 'rgba(60,215,255,0.18)',
    avatarText: '#67e8f9',
  },
  {
    id: 'a4',
    initials: 'MV',
    name: 'Marco V.',
    action: 'posted a live review in',
    tribeName: 'Berlin Techno Heads',
    tribeColor: '#b84dff',
    timeAgo: '3 hr ago',
    avatarBg: 'rgba(184,77,255,0.2)',
    avatarText: '#e9d5ff',
  },
  {
    id: 'a5',
    initials: 'SP',
    name: 'Sofia P.',
    action: 'mentioned you in',
    tribeName: 'Ambient & Drone Heads',
    tribeColor: '#948ea1',
    timeAgo: 'Yesterday',
    avatarBg: 'rgba(255,255,255,0.08)',
    avatarText: 'rgba(255,255,255,0.4)',
  },
];

export const suggestedTribes: SuggestedTribe[] = [
  {
    id: 'fabric-regulars',
    name: 'Fabric Regulars',
    icon: 'castle',
    reason: 'Matches your Techno + London vibes',
    members: 1340,
    activityLabel: 'Very active',
  },
];

export const exploreTribesList: Tribe[] = [
  {
    id: 'berghain',
    name: 'Berghain / Panorama Bar',
    genre: 'Techno',
    image: images.crowd,
    members: 11200,
    activeScore: 99,
    joined: false,
    icon: 'wave',
    color: '#b84dff',
  },
  {
    id: 'jungle-dnb',
    name: 'Jungle & Drum & Bass',
    genre: 'Bass',
    image: images.dj,
    members: 6540,
    activeScore: 88,
    joined: false,
    icon: 'music',
    color: '#ff40b1',
  },
  {
    id: 'burning-man',
    name: 'Burning Man Alumni',
    genre: 'Festivals',
    image: images.crowd,
    members: 4820,
    activeScore: 82,
    joined: false,
    icon: 'white-balance-sunny',
    color: '#3cd7ff',
  },
  {
    id: 'modular-synth',
    name: 'Modular Synthesis Heads',
    genre: 'Ambient',
    image: images.dj,
    members: 1190,
    activeScore: 60,
    joined: false,
    icon: 'orbit',
    color: '#948ea1',
  },
];

export const exploreGenres = ['All', 'Techno', 'Bass', 'Ambient', 'Festivals'];

export const stamps: PassportStamp[] = [
  {
    id: 'first-rave',
    title: 'First Rave',
    subtitle: 'Acquired',
    year: '2022',
    image: images.avatar,
  },
  {
    id: 'oblivion-004',
    title: 'Oblivion // 004',
    subtitle: 'Rare',
    year: '2023',
    image: images.dj,
    rarity: 'Rare',
  },
  {
    id: 'sunburn',
    title: 'Sunburn City',
    subtitle: 'Attend to unlock',
    year: '2023',
    image: images.crowd,
    locked: true,
  },
];

export const messages: MessageThread[] = [
  {
    id: 'm-neon-nova',
    name: '@neon_nova',
    preview: 'See you at the warehouse?',
    avatar: images.avatar,
    time: '2m ago',
    active: true,
    verified: true,
  },
  {
    id: 'm-neon-void',
    name: 'Neon Void',
    preview: 'Next drop is Friday.',
    avatar: images.dj,
    time: '3h ago',
    unread: 5,
  },
  {
    id: 'm-vector',
    name: 'Vector_Synth',
    preview: 'Sent a track link',
    avatar: images.crowd,
    time: 'Just now',
    active: true,
  },
];

export const frequencyOptions = [
  'Techno',
  'Industrial',
  'Acid',
  'Hardstyle',
  'Trance',
  'House',
  'Drum & Bass',
  'Minimal',
  'Breakbeat',
  'Electro',
  'Darkwave',
];
