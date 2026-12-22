import { apiClient } from '$api/client';
import type {
  LoginSession,
  RefreshRequest,
  PreferencesPayload,
  SocialAuthProvider,
  SocialAuthRequest,
} from './types';
import type { AuthResponse, UserProfile } from './types';

export const authApi = {
  socialLogin: ({ provider, ...payload }: SocialAuthRequest) =>
    apiClient.post<AuthResponse>(`/auth/${provider}`, payload),
  authAccounts: async () =>
    (
      await apiClient.get<{
        /** "google", "apple", "spotify" or, on older accounts, "email". */
        auth_accounts: { provider: string }[] | null;
      }>('/me/auth-accounts')
    ).auth_accounts ?? [],
  /** Devices signed in to this account, this one first. */
  sessions: async () =>
    (await apiClient.get<{ sessions: LoginSession[] }>('/me/sessions'))
      .sessions,
  signOutOtherSessions: () => apiClient.delete<void>('/me/sessions'),
  connectAuthAccount: (
    provider: SocialAuthProvider,
    payload: Record<string, unknown>,
  ) =>
    apiClient.post<unknown>(
      `/me/auth-accounts/${encodeURIComponent(provider)}`,
      payload,
    ),
  disconnectAuthAccount: (provider: SocialAuthProvider) =>
    apiClient.delete<void>(`/me/auth-accounts/${encodeURIComponent(provider)}`),
  refresh: (payload: RefreshRequest) =>
    apiClient.post<AuthResponse>('/auth/refresh', payload),
  logout: (payload: RefreshRequest) =>
    apiClient.post<void>('/auth/logout', payload),
  handleAvailable: (handle: string) =>
    apiClient.get<{ handle: string; available: boolean; reason?: string }>(
      `/auth/handle-available?handle=${encodeURIComponent(handle)}`,
    ),
  usernameAvailable: (username: string) =>
    apiClient.get<import('./types').UsernameAvailabilityResponse>(
      `/auth/username-available?username=${encodeURIComponent(username)}`,
    ),
  me: async () => (await apiClient.get<{ user: UserProfile }>('/me')).user,
  /** Soft-deletes the account: it is kept on the server but can no longer sign in. */
  deleteAccount: () => apiClient.delete<void>('/me'),
  notificationPreferences: async () =>
    (
      await apiClient.get<{ preferences: Record<string, boolean> }>(
        '/me/notification-preferences',
      )
    ).preferences,
  updateNotificationPreferences: async (patch: Record<string, boolean>) =>
    (
      await apiClient.patch<{ preferences: Record<string, boolean> }>(
        '/me/notification-preferences',
        patch,
      )
    ).preferences,
  updateMe: async (
    payload: Partial<
      Pick<UserProfile, 'display_name' | 'bio' | 'avatar' | 'is_public'>
    > & { onboarding_data?: unknown },
  ) => (await apiClient.patch<{ user: UserProfile }>('/me', payload)).user,
  preferences: () =>
    apiClient.get<import('./types').PreferencesResponse>('/preferences'),
  savePreferences: (payload: PreferencesPayload) =>
    apiClient.put<void>('/preferences', payload),
};

export * from './types';
export * from './preferences';
