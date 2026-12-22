import { ApiError, apiClient } from '$api/client';
import type {
  CheckInErrorCode,
  CheckInPayload,
  CheckInResult,
  PassportData,
} from './types';

export const passportApi = {
  /** The signed-in user's stamps (newest first) and counts. */
  me: () => apiClient.get<PassportData>('/passport/me'),

  /** Stamps the passport if the user is at the event right now. */
  checkIn: (eventId: string, payload: CheckInPayload) =>
    apiClient.post<CheckInResult>(
      `/explore/announcements/${encodeURIComponent(eventId)}/check-in`,
      payload,
    ),
};

/** The reason code of a refused check-in, if the error carries one. */
export const checkInErrorCode = (error: unknown): CheckInErrorCode | null => {
  if (!(error instanceof ApiError)) return null;
  const body = error.body as { error?: { code?: string } } | undefined;
  return (body?.error?.code as CheckInErrorCode | undefined) ?? null;
};

/** Extra numbers sent with a refused check-in, e.g. distance_m for too_far. */
export const checkInErrorDetail = (error: unknown) => {
  if (!(error instanceof ApiError)) return {};
  const body = error.body as
    | { error?: { distance_m?: number; radius_m?: number; opens_at?: string } }
    | undefined;
  return body?.error ?? {};
};

export * from './types';
