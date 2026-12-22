import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { track } from '$analytics';
import { authApi } from './index';
import { expiresAt, useSessionStore } from '$zustand/session';

const saveSession = (response: {
  tokens?: {
    access_token: string;
    refresh_token: string;
    expires_in?: number;
  };
  user?: { id: string };
}) => {
  if (!response.tokens || !response.user?.id) return;

  useSessionStore.getState().setSession({
    userId: response.user.id,
    accessToken: response.tokens.access_token,
    refreshToken: response.tokens.refresh_token,
    accessExpiresAt: expiresAt(response.tokens.expires_in),
  });
};

export const useSocialLogin = () =>
  useMutation({
    mutationFn: authApi.socialLogin,
    onSuccess: (response, { provider }) => {
      track('Social Auth Succeeded', { provider });
      saveSession(response);
    },
    onError: (error, { provider }) =>
      track('Social Auth Failed', { provider, error: error.message }),
  });
export const useAuthAccounts = () =>
  useQuery({ queryKey: ['auth-accounts'], queryFn: authApi.authAccounts });
export const useConnectAuthAccount = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      provider,
      payload,
    }: {
      provider: Parameters<typeof authApi.connectAuthAccount>[0];
      payload: Record<string, unknown>;
    }) => authApi.connectAuthAccount(provider, payload),
    onSuccess: (_data, { provider }) => {
      track('Account Connected', { provider });
      return client.invalidateQueries({ queryKey: ['auth-accounts'] });
    },
  });
};
export const useDisconnectAuthAccount = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: authApi.disconnectAuthAccount,
    onSuccess: (_data, provider) => {
      track('Account Disconnected', { provider });
      return client.invalidateQueries({ queryKey: ['auth-accounts'] });
    },
  });
};
export const useRefresh = () =>
  useMutation({ mutationFn: authApi.refresh, onSuccess: saveSession });
export const useLogout = () =>
  useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => useSessionStore.getState().clearSession(),
  });
export const useSavePreferences = () =>
  useMutation({
    mutationFn: authApi.savePreferences,
    onSuccess: () => track('Preferences Saved'),
  });
export const usePreferences = () =>
  useQuery({ queryKey: ['preferences'], queryFn: authApi.preferences });
