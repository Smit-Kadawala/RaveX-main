export const storageKey = {
  authSession: 'ravex-auth-session',
  onboarding: 'ravex-onboarding',
  themePreference: 'ravex-theme-preference',
} as const;

import { env } from '../../config/env';

// Accept older environment files that used `/api`, while keeping every
// request aligned with the versioned backend contract.
const baseUrl = env.API_URL.replace(/\/$/, '').replace(/\/api$/, '/api/v1');
export const apiConfig = { baseUrl } as const;

export { radius, spacing, typography } from '../../theme/tokens';
export { COUNTRIES, countryFlag, countryName, type Country } from './countries';
