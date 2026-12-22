import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import {
  appleAuth,
  AppleError,
} from '@invertase/react-native-apple-authentication';
import { authorize } from 'react-native-app-auth';
import { Platform } from 'react-native';

import { env } from '../../../config/env';
import type { SocialAuthRequest } from './types';

const SPOTIFY_AUTH_ENDPOINT = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
let googleConfigured = false;

export class SocialAuthCancelledError extends Error {
  constructor() {
    super('Sign in was cancelled.');
    this.name = 'SocialAuthCancelledError';
  }
}

export const getAppleAuthRequest = async (): Promise<SocialAuthRequest> => {
  if (Platform.OS !== 'ios' || !appleAuth.isSupported) {
    throw new Error('Apple sign in is available on supported Apple devices.');
  }

  let response;
  try {
    response = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
    });
  } catch (error) {
    if ((error as { code?: string } | null)?.code === AppleError.CANCELED) {
      throw new SocialAuthCancelledError();
    }
    throw error;
  }

  if (!response.identityToken || !response.nonce) {
    throw new Error(
      'Apple did not return an identity token. Please try again.',
    );
  }

  return {
    provider: 'apple',
    identity_token: response.identityToken,
    nonce: response.nonce,
    authorization_code: response.authorizationCode ?? undefined,
    device_info: Platform.OS,
  };
};

export const getGoogleAuthRequest = async (): Promise<SocialAuthRequest> => {
  if (!env.GOOGLE_WEB_CLIENT_ID) {
    throw new Error('Google sign in is not configured for this app build.');
  }

  if (!googleConfigured) {
    GoogleSignin.configure({
      webClientId: env.GOOGLE_WEB_CLIENT_ID,
      ...(Platform.OS === 'ios' && env.GOOGLE_IOS_CLIENT_ID
        ? { iosClientId: env.GOOGLE_IOS_CLIENT_ID }
        : {}),
    });
    googleConfigured = true;
  }

  if (Platform.OS === 'android') {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  }

  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) throw new SocialAuthCancelledError();
  if (!response.data.idToken) {
    throw new Error(
      'Google did not return an identity token. Please try again.',
    );
  }

  return {
    provider: 'google',
    id_token: response.data.idToken,
    device_info: Platform.OS,
  };
};

export const getSpotifyAuthRequest = async (): Promise<SocialAuthRequest> => {
  if (!env.SPOTIFY_CLIENT_ID) {
    throw new Error('Spotify sign in is not configured for this app build.');
  }

  let response;
  try {
    response = await authorize({
      clientId: env.SPOTIFY_CLIENT_ID,
      redirectUrl: env.SPOTIFY_REDIRECT_URI,
      scopes: ['user-read-private'],
      serviceConfiguration: {
        authorizationEndpoint: SPOTIFY_AUTH_ENDPOINT,
        tokenEndpoint: SPOTIFY_TOKEN_ENDPOINT,
      },
      usePKCE: true,
      skipCodeExchange: true,
    });
  } catch (error) {
    const errorCode = (error as { code?: string } | null)?.code;
    const errorMessage = (error as { message?: string } | null)?.message ?? '';
    if (
      errorCode === 'authorize_user_canceled' ||
      errorCode === 'authorize_user_cancelled' ||
      errorCode === 'user_canceled' ||
      errorCode === 'user_cancelled' ||
      /user canceled|user cancelled|authorization canceled|authorization cancelled/i.test(
        errorMessage,
      )
    ) {
      throw new SocialAuthCancelledError();
    }
    throw error;
  }

  if (!response.authorizationCode || !response.codeVerifier) {
    throw new Error(
      'Spotify authorization did not complete. Please try again.',
    );
  }

  return {
    provider: 'spotify',
    authorization_code: response.authorizationCode,
    code_verifier: response.codeVerifier,
    redirect_uri: env.SPOTIFY_REDIRECT_URI,
    device_info: Platform.OS,
  };
};
