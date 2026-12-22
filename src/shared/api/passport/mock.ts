/** Replace these async mock functions with the passport API client when the backend is ready. */
export type PassportEvent = {
  id: string;
  title: string;
  subtitle: string;
  city: string;
  date: string;
  year: string;
  image: number;
  attended: boolean;
  description: string;
  days: number;
  attendees: string;
  stages: number;
};

const artwork = {
  sunburn: require('../../../assets/profile/sunburn-goa-2024.png'),
  lolla: require('../../../assets/profile/lollapalooza-2025.png'),
  tomorrowland: require('../../../assets/profile/tomorrowland-2023.png'),
  untold: require('../../../assets/profile/untold-2024.png'),
};

export const mockPassportResponse = {
  success: true,
  data: {
    user: {
      id: 'user-001',
      displayName: 'Jay Chaudhari',
      handle: 'jayraves',
      shareUrl: 'https://ravex.app/passport/jayraves',
    },
    stats: { events: 6, stamps: 12, cities: 1, countries: 1 },
    nextEvent: {
      id: 'sunburn-goa-2025',
      title: 'Sunburn Goa 2025',
      date: '27 – 29 Dec 2025',
      city: 'Goa, India',
      image: artwork.sunburn,
    },
    events: [
      {
        id: 'sunburn-goa-2024',
        title: 'Sunburn Goa 2024',
        subtitle: 'Music Festival',
        city: 'Goa, India',
        date: '27 – 29 Dec 2024',
        year: '2024',
        image: artwork.sunburn,
        attended: true,
        description:
          'Asia’s biggest electronic music festival, bringing the best artists from around the world for an unforgettable beachside experience.',
        days: 3,
        attendees: '100K+',
        stages: 5,
      },
      {
        id: 'lollapalooza-2025',
        title: 'Lollapalooza 2025',
        subtitle: 'Music Festival',
        city: 'Mumbai, India',
        date: '21 – 23 Mar 2025',
        year: '2025',
        image: artwork.lolla,
        attended: true,
        description:
          'A global celebration of music, art and culture. Bigger, bolder and more magical.',
        days: 3,
        attendees: '80K+',
        stages: 4,
      },
      {
        id: 'untold-2024',
        title: 'Untold 2024',
        subtitle: 'Music Festival',
        city: 'Cluj-Napoca, Romania',
        date: '8 – 11 Aug 2024',
        year: '2024',
        image: artwork.untold,
        attended: true,
        description: 'A world of music, magic and unforgettable nights.',
        days: 4,
        attendees: '100K+',
        stages: 8,
      },
      {
        id: 'tomorrowland-2023',
        title: 'Tomorrowland 2023',
        subtitle: 'Music Festival',
        city: 'Boom, Belgium',
        date: '21 – 23 Jul 2023',
        year: '2023',
        image: artwork.tomorrowland,
        attended: true,
        description:
          'The People of Tomorrow. A global gathering of music lovers, dreams and unity.',
        days: 3,
        attendees: '400K+',
        stages: 16,
      },
    ] as PassportEvent[],
    stamps: [
      {
        id: 'awakening-2023',
        title: 'Awakenings',
        year: '2023',
        image: artwork.untold,
        attended: true,
      },
      {
        id: 'sunburn-stamp-2024',
        title: 'Sunburn',
        year: '2024',
        image: artwork.sunburn,
        attended: true,
      },
      {
        id: 'ultra-2024',
        title: 'Ultra',
        year: '2024',
        image: artwork.lolla,
        attended: true,
      },
      {
        id: 'tomorrowland-stamp',
        title: 'Tomorrowland',
        year: '2023',
        image: artwork.tomorrowland,
        attended: true,
      },
      {
        id: 'lollapalooza-stamp',
        title: 'Lollapalooza',
        year: '2024',
        image: artwork.lolla,
        attended: true,
      },
      {
        id: 'creamfields',
        title: 'Creamfields',
        year: '2024',
        image: artwork.untold,
        attended: true,
      },
      {
        id: 'locked-stamp',
        title: 'New memories',
        year: '2025',
        image: artwork.sunburn,
        attended: false,
      },
    ],
  },
};

export type PassportResponse = typeof mockPassportResponse;
export async function getPassport(): Promise<PassportResponse> {
  await new Promise<void>(resolve => setTimeout(resolve, 250));
  return mockPassportResponse;
}
