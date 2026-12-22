import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

import type { CheckInPayload } from '$api';

/** Why the phone's position could not be read. */
export type PositionProblem = 'denied' | 'unavailable' | 'timeout';

export class PositionError extends Error {
  constructor(public readonly problem: PositionProblem) {
    super(problem);
    this.name = 'PositionError';
  }
}

Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: 'whenInUse',
  locationProvider: 'auto',
});

export type PositionPurpose = 'check-in' | 'near-me';

const RATIONALE: Record<PositionPurpose, { title: string; message: string }> = {
  'check-in': {
    title: 'Check in with your location',
    message:
      'RaveX checks that you are at the event before adding its stamp to your passport.',
  },
  'near-me': {
    title: 'Find events near you',
    message: 'RaveX uses your location to show events around you.',
  },
};

const askPermission = async (purpose: PositionPurpose): Promise<boolean> => {
  if (Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        ...RATIONALE[purpose],
        buttonPositive: 'Allow',
        buttonNegative: 'Not now',
      },
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return new Promise(resolve =>
    Geolocation.requestAuthorization(
      () => resolve(true),
      () => resolve(false),
    ),
  );
};

/**
 * Asks for location access if needed and reads where the phone is now, in
 * the shape the check-in endpoint expects.
 */
export const currentPosition = async (
  purpose: PositionPurpose = 'check-in',
): Promise<CheckInPayload> => {
  if (!(await askPermission(purpose))) throw new PositionError('denied');
  return new Promise((resolve, reject) =>
    Geolocation.getCurrentPosition(
      position =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: Math.max(0, position.coords.accuracy ?? 0),
          // Android sets this when a fake-GPS app supplies the position.
          mocked: Boolean((position as { mocked?: boolean }).mocked),
        }),
      error =>
        reject(
          new PositionError(
            error.code === error.PERMISSION_DENIED
              ? 'denied'
              : error.code === error.TIMEOUT
                ? 'timeout'
                : 'unavailable',
          ),
        ),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 15000 },
    ),
  );
};
