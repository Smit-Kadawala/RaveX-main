# RaveX social authentication: backend handoff

## Scope

Implement Google, Apple, and Spotify sign-in in the existing Go API and PostgreSQL database. Reuse the existing `users`, `sessions`, JWT, response, rate-limit, and migration systems. Do not create a second user or session system, and never merge users because their email addresses match.

The RaveX React Native app has Google and Spotify sign-in flows wired to the versioned API at `/api/v1` and expects the routes and payloads below. Apple request types are defined, but Apple sign-in is not currently exposed in the mobile UI. The backend implementation and migration have not yet been added in this repository.

## Existing backend conventions to preserve

- API routes are registered in `internal/httpapi/server.go` and use `/api/v1/...`.
- The API currently returns auth success as `{ "user": ..., "tokens": ... }`; token fields are `access_token`, `refresh_token`, `token_type`, and `expires_in`.
- `internal/auth.Service` owns credential checks, user records, and session issuance. Reuse its session/token creation path (`createSession`) for social logins.
- PostgreSQL migrations are embedded and applied in filename order by `internal/database/migrations.go`.
- The current `users` table requires `email`, `password_hash`, `handle`, and `display_name`. Email login and verification must continue to work.
- User JSON uses the existing snake_case fields such as `display_name`, `handle`, and `avatar`.

## API contract

All endpoints must be rate limited, accept JSON, use generic client-safe errors, and return the same auth response shape. Add `is_new_user` to the social response:

```json
{
  "user": {
    "id": "uuid",
    "email": "person@example.com",
    "handle": "raver123",
    "display_name": "Rave Fan",
    "avatar": "https://..."
  },
  "tokens": {
    "access_token": "...",
    "refresh_token": "...",
    "token_type": "Bearer",
    "expires_in": 900
  },
  "is_new_user": true
}
```

### `POST /api/v1/auth/google`

Request:

```json
{ "id_token": "<Google ID token>", "device_info": "ios|android" }
```

Verify the token on the server: signature, issuer, expiration, and audience against the configured RaveX Google client IDs. Obtain the Google `sub` from verified claims. Never use the client-supplied email or profile as proof of identity.

### `POST /api/v1/auth/apple`

Request:

```json
{
  "identity_token": "<Apple identity JWT>",
  "nonce": "<raw nonce used by the Apple SDK>",
  "authorization_code": "<optional short-lived code>",
  "device_info": "ios|android"
}
```

Verify the JWT signature against Apple's published keys, issuer `https://appleid.apple.com`, audience against configured app identifiers, expiration, and nonce. The mobile SDK sends a SHA-256 hashed nonce to Apple; compare the JWT nonce claim with the SHA-256 digest of the submitted raw nonce. Use the verified JWT `sub` as the provider identity. Accept Apple private relay addresses. Email and name may be absent on subsequent authorizations; do not require them to find an existing Apple account.

### `POST /api/v1/auth/spotify`

Request:

```json
{
  "authorization_code": "<Spotify code>",
  "code_verifier": "<PKCE verifier>",
  "redirect_uri": "com.ravex://oauth2redirect/spotify",
  "device_info": "ios|android"
}
```

The app uses Authorization Code with PKCE and deliberately skips the client-side token exchange. Validate verifier shape and the exact redirect URI against configuration. Exchange the one-time code server-side using the verifier, Spotify client ID, and server-only client secret. Then call Spotify's current-user endpoint and use its verified Spotify user ID. The current mobile scope is `user-read-private`; add scopes only when a separate music connection feature needs them. Do not save or synchronize Spotify library data during sign-up.

### Linking and connected accounts

The current client does not yet call link-management routes. Add these authenticated routes so Settings can support connected accounts:

- `GET /api/v1/me/auth-accounts` — list only provider, provider email (if available), and connection timestamps for the authenticated RaveX user.
- `POST /api/v1/me/auth-accounts/{provider}` — accept the provider credential for a new provider authorization, verify it server-side, and attach the provider identity to the current user.
- `DELETE /api/v1/me/auth-accounts/{provider}` — disconnect only after enforcing the rule that the user retains at least one usable sign-in method.

If `(provider, provider_user_id)` belongs to another RaveX user, return HTTP 409 with a safe message such as `This Spotify account is already linked to another RaveX account.` Never transfer it, merge accounts, or change ownership based on matching email. If it is already linked to the current user, return an idempotent success.

## Identity and database

Add a migration such as `000006_auth_accounts.sql` after inspecting the current schema. Create:

```sql
CREATE TABLE auth_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('EMAIL', 'GOOGLE', 'APPLE', 'SPOTIFY')),
    provider_user_id TEXT NOT NULL,
    provider_email TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_user_id)
);
CREATE INDEX auth_accounts_user_idx ON auth_accounts(user_id);
CREATE INDEX auth_accounts_provider_idx ON auth_accounts(provider);
```

The unique constraint is the concurrency-safe identity boundary. Look up accounts by provider and provider user ID, never by email. Backfill `EMAIL` relationships for existing users in the migration using a stable internal identifier (for example, the user's UUID as `provider_user_id`) so current email accounts remain represented.

Apple does not guarantee an email on every authorization, and email is not an identity key. Prefer making `users.email` nullable for social-only users and update the API/client user type to allow `null`; preserve the existing unique lower-email index, which permits multiple null values. If changing the existing user contract is not viable, agree on a reserved, non-deliverable placeholder scheme before implementation and ensure it can never be used as an email login. Do not silently attach a social identity to a pre-existing user with the same email.

If `password_hash` remains `NOT NULL`, create a random unusable hash for social-only users; never store a provider token there. Ensure email login handles users without a password hash as invalid credentials.

User creation and `auth_accounts` insertion must occur in one transaction. Handle unique-constraint races by re-reading the winning provider identity and authenticating that account only if it belongs to the same login flow. Issue sessions using the existing session service after identity resolution. Set `is_new_user` only when this request created the RaveX user. A new user must continue into the existing mobile onboarding flow.

## Shared service and verification

Add a shared service (for example, `internal/auth/social.go`) responsible for provider verification, external identity lookup, safe user creation, account linking, and existing session issuance. Keep HTTP parsing and response writing in `internal/httpapi`; do not duplicate password auth, JWT, refresh-token, or session logic.

Provider verification must use fixed trusted provider URLs, HTTPS, bounded timeouts, response-size limits, strict issuer/audience/expiry checks, and generic outward errors. Never log raw tokens, authorization codes, nonce values, PKCE verifiers, provider response bodies, or client secrets. Spotify access tokens should be used only to retrieve identity and then discarded; do not persist them as an authentication session.

Protect against replay: Google and Apple credentials must be short-lived and validated on every request; Apple nonce must match the credential. Spotify authorization codes are one-time and must be exchanged once with the matching PKCE verifier. Do not retry token exchanges with the same authorization code after an ambiguous response.

## Backend configuration

Add optional configuration fields and placeholder-only entries to `ravexbackend/.env.example`:

```dotenv
GOOGLE_CLIENT_IDS=your-web-client-id.apps.googleusercontent.com,your-ios-client-id.apps.googleusercontent.com
APPLE_CLIENT_IDS=your-ios-bundle-id,your-apple-service-id
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=replace-with-server-secret
SPOTIFY_REDIRECT_URI=com.ravex://oauth2redirect/spotify
```

The Spotify secret belongs only in the backend deployment environment. Do not add it to the mobile `.env` files, app bundle, logs, or repository. Validate required configuration when a provider route is enabled; do not make existing email authentication fail when a provider is not configured.

## Tests required

Add unit and HTTP/integration tests following the existing Go test conventions. At minimum cover:

- Google: valid token, existing identity, new identity, bad signature, wrong issuer/audience, and expired token.
- Apple: valid token, existing/new identity, private relay email, absent email/name on repeat login, bad signature, wrong audience/issuer, expired token, and nonce mismatch.
- Spotify: successful PKCE exchange, existing/new identity, wrong redirect URI, invalid verifier, invalid/reused code, provider error, and expired access token.
- Shared account resolution: no email-based merge, duplicate provider identity, two concurrent creates, and provider identity already owned by another RaveX user.
- Linking: attach to current user, idempotent re-link, reject identity owned by another user with 409, prevent removing the last sign-in method, and leave both users unchanged after a conflict.
- Session/API behavior: same token response format, `is_new_user` true/false, onboarding result, rate limit, malformed input, and no secret/token values in captured logs.
- Regression: existing email registration, login, verification, refresh, and logout tests continue passing.

## Completion checklist

- [ ] Migration creates `auth_accounts`, indexes, uniqueness, cascade behavior, and email-account backfill.
- [ ] Google, Apple, and Spotify verification runs only on the backend.
- [ ] Social login returns the existing session response plus `is_new_user`.
- [ ] Email matches never merge or link accounts automatically.
- [ ] Account-link conflicts return a clear 409 and do not change ownership.
- [ ] New social users enter existing onboarding.
- [ ] Link/list/unlink routes enforce authenticated ownership and preserve a usable sign-in method.
- [ ] Backend env example contains placeholders only; production secrets stay in deployment configuration.
- [ ] Provider tokens and codes are not logged or persisted.
- [ ] Backend auth and HTTP test suites pass.
