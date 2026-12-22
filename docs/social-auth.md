# Mobile social authentication setup

The mobile app uses Google's native Sign-In SDK, Apple's native Sign in with
Apple API on supported iOS devices, and AppAuth for Spotify Authorization Code
with PKCE. All three sign-in methods are available from the landing and login
screens. Apple sign-in is iOS-only; Android does not provide Apple's native
authentication API in this app. Only public client IDs are stored in mobile
configuration. Provider secrets belong in `ravexbackend`.

Copy `.env.example` to each local environment file and fill in the provider
client IDs, including `GOOGLE_IOS_URL_SCHEME` (the reversed iOS client ID).
Never add provider secrets or tokens to those files. The iOS build scheme reads
that public URL scheme from the selected `.env.development`, `.env.staging`, or
`.env.production` file and adds it to the app URL types. Register
`com.ravex://oauth2redirect/spotify` as the Spotify redirect URI for every app
environment.

The iOS target includes the Sign in with Apple entitlement; enable the capability
for its actual bundle identifier in the Apple Developer account and configure
that identifier in `APPLE_CLIENT_IDS` on the backend.

### Android Google Sign-In

The Android OAuth clients must be created in the same Google Cloud project as
`GOOGLE_WEB_CLIENT_ID`. Create an OAuth client of type **Android** for each
package name and SHA-1 signing certificate pair below. The local
`npm run android` command installs `developmentDebug`:

| Variant                | Android application ID | Local signing SHA-1                                           |
| ---------------------- | ---------------------- | ------------------------------------------------------------- |
| Development            | `com.ravex.dev`        | `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25` |
| Staging                | `com.ravex.staging`    | `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25` |
| Production local build | `com.ravex`            | `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25` |

These fingerprints come from `android/app/debug.keystore`, which signs all local
build types in this repository. For a Play Store build, also register the
**Play App Signing** SHA-1 from Play Console for `com.ravex`; Play signs the
installed app with that certificate. Keep `GOOGLE_WEB_CLIENT_ID` set to an OAuth
client of type **Web application**, not Android. The app uses that client ID to
request an ID token; the Android clients validate the installed package and
signing certificate.

If Android reports `DEVELOPER_ERROR` / code 10, check the installed variant's
application ID and signing fingerprint against its Android OAuth client in
Google Cloud Console. A successful iOS simulator sign-in does not validate this
Android package and certificate registration.

The mobile client expects versioned backend routes `POST /auth/google`,
`POST /auth/apple`, and `POST /auth/spotify` under `/api/v1`. Google and Apple
requests carry signed identity credentials for server validation. Spotify sends
the short-lived authorization code, PKCE verifier, and registered redirect URI
so the backend can exchange the code using its server-side client secret.
