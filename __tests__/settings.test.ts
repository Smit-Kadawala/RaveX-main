/// <reference types="node" />
import { readFileSync } from 'fs';
import type { PreferenceOption } from '../src/shared/api/auth';
import { APP_VERSIONS } from '../src/screens/profile/Settings/settingsCatalog';
import { tastePayload } from '../src/screens/profile/Settings/useTaste';
import {
  NO_FILTERS,
  toEventParams,
  useExploreStore,
} from '../src/zustand/explore';

test('Settings shows the version the native projects ship', () => {
  const read = (path: string) =>
    readFileSync(`${__dirname}/../${path}`, 'utf8');
  const ios = [
    ...read('ios/RaveX.xcodeproj/project.pbxproj').matchAll(
      /MARKETING_VERSION = ([^;]+);/g,
    ),
  ].map(match => match[1]);
  expect(new Set(ios)).toEqual(new Set([APP_VERSIONS.ios]));
  expect(
    read('android/app/build.gradle').match(/versionName "([^"]+)"/)?.[1],
  ).toBe(APP_VERSIONS.android);
});

test('saving genres keeps every other preference', () => {
  const options = (...chosen: string[]): PreferenceOption[] =>
    [...chosen, 'other'].map(id => ({
      id,
      name: id,
      selected: id !== 'other',
    }));
  expect(
    tastePayload(
      {
        experience_modes: options('mode'),
        taste: {
          genres: options('house'),
          artists: options('artist'),
          festivals: options('festival'),
        },
        festival_preferences: {
          things_you_need: options('water'),
          post_event_ritual: options('sleep'),
        },
        crew_roles: options('driver'),
      },
      'genres',
      ['techno', 'trance'],
    ),
  ).toEqual({
    experience_modes: ['mode'],
    genres: ['techno', 'trance'],
    artists: ['artist'],
    festivals: ['festival'],
    things_you_need: ['water'],
    post_event_ritual: ['sleep'],
    crew_roles: ['driver'],
  });
});

test('the Near Me distance from Settings reaches the event search', () => {
  const store = useExploreStore.getState();
  store.setApplied({ location: { kind: 'near', lat: 18.5, lng: 73.9 } });
  store.setNearRadius(40);
  const { applied, nearRadius } = useExploreStore.getState();
  expect(toEventParams(applied, nearRadius)).toEqual({
    lat: 18.5,
    lng: 73.9,
    radius_km: 40,
  });
  expect(toEventParams(NO_FILTERS, nearRadius)).toEqual({});
});
