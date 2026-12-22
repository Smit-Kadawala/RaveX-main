# RaveX Profile API Plan

This document describes how the RaveX profile screen in `src/screens/profile/Profile/index.tsx` and its related edit, share, and connections screens should use the backend API. It incorporates the existing `/api/v1` endpoints listed in the project API guide. New routes below are proposals, not routes that are already implemented. Examples use JSON and snake_case to match the existing social API types.

## Recommendation

For the signed-in user's profile, reuse the existing `GET /api/v1/me`, `PATCH /api/v1/me`, follow/unfollow, and preferences APIs. The profile-specific additions recommended are **2 endpoints**: a profile grid endpoint and a connections list endpoint. Add **one optional upload-request endpoint** only if direct avatar/cover upload is not already provided elsewhere. This avoids duplicating APIs the backend already has.

| Status | Method and path | Purpose |
|---|---|---|
| Existing | `GET /api/v1/me` | Load signed-in user's profile. Ensure response includes avatar/cover URLs and profile counts needed by the UI. |
| Existing | `PATCH /api/v1/me` | Save profile fields. Send only changed fields. |
| Existing | `GET /api/v1/preferences` and `PUT /api/v1/preferences` | Read/save interests or preference selections when these are backed by the preference catalog. |
| Existing | `GET /api/v1/auth/handle-available?handle=…` | Validate a chosen handle before submitting a profile edit; still enforce uniqueness in `PATCH /me`. |
| Existing | `POST /api/v1/users/{id}/follow` and `DELETE /api/v1/users/{id}/follow` | Follow/unfollow, especially on another user's profile. |
| New | `GET /api/v1/users/{id}/profile-posts?tab=posts&limit=24&cursor=…` | Load profile grid tabs with cursor pagination. |
| New | `GET /api/v1/users/{id}/connections?type=followers&limit=30&cursor=…` | Load followers/following with cursor pagination. |

**Optional media upload:** `POST /api/v1/media/upload-requests` returns a signed upload URL and media URL. Upload bytes to the signed URL, then send the resulting `avatar_url` or `cover_url` in `PATCH /api/v1/me`. If the backend already has an upload endpoint, reuse it instead.

The UI also has a Passport card. Keep its details in the Passport API contract; return only a compact summary in `/me` if needed for the profile card. Do not fetch Passport detail until the user opens it.

## 1. Read profile

`GET /api/v1/me`

The current API list defines this route for the signed-in user. The profile screen should request it once when opened. For low latency, make sure its response contains all header fields, counts, and a compact Passport summary. Do not include a full posts feed in `/me`; load the grid from the paginated profile-posts route below. If the app needs to view other people's profiles, add a separate public profile read route such as `GET /api/v1/users/{id}` with privacy enforcement.

### Response

```json
{
  "user": {
    "id": "usr_01J8Y2KQ",
    "handle": "jayraves",
    "display_name": "Jay Chaudhari",
    "bio": "Chasing better weekends",
    "location": "Ahmedabad, India",
    "avatar": {
      "url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/avatar_640.jpg",
      "thumbnail_url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/avatar_160.jpg"
    },
    "cover": {
      "url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/cover_1280.jpg",
      "thumbnail_url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/cover_640.jpg"
    },
    "verified": false,
    "is_own_profile": true,
    "is_following": false,
    "counts": {
      "posts": 124,
      "events": 6,
      "followers": 2800,
      "following": 986
    },
    "passport": {
      "events": 6,
      "cities": 3,
      "countries": 1
    },
    "created_at": "2024-04-12T09:30:00Z",
    "updated_at": "2026-09-21T12:00:00Z"
  }
}
```

The supplied API guide lists `GET /api/v1/me` as the current-profile endpoint and `PATCH /api/v1/me` as its update endpoint. Align the actual response wrapper/field names with the backend's OpenAPI schema; the sample above shows the profile fields the app needs, not a claim that the current server already returns that exact JSON. Counts can be added to `/me` or returned by the existing API if available. If counts are computed from other resources, return them in this response to avoid a request per stat tile.

## 2. Load a profile grid tab / next page

`GET /api/v1/users/{id}/profile-posts?tab=posts&limit=24&cursor={opaque_cursor}` *(new)*

Allowed `tab` values: `posts`, `events`, `saved`, `tagged`. `saved` is available only to the owner; reject unauthorized requests with `403`. `events` returns event-related profile tiles, not the Passport's full event details. Saved/tagged visibility must follow the post's privacy rules.

### Response

```json
{
  "items": [
    {
      "id": "post_01J8Y4A3",
      "kind": "image",
      "thumbnail_url": "https://cdn.ravex.app/posts/post_01J8Y4A3_360.jpg",
      "media_count": 1,
      "created_at": "2026-09-18T10:00:00Z"
    }
  ],
  "next_cursor": null
}
```

Sort newest first unless product requires a different order. Cursors should be opaque and stable across pages; avoid offset pagination because new posts can shift offsets. Keep the page size capped by the server (suggested default 24, maximum 50).

## 3. Update the signed-in user's profile (existing endpoint)

`PATCH /api/v1/me`

Send only changed fields. The server validates handle uniqueness, text lengths, and media ownership. Do not send follower counts or other server-owned counters.

### Request

```json
{
  "display_name": "Jay Chaudhari",
  "handle": "jayraves",
  "bio": "Chasing better weekends",
  "location": "Ahmedabad, India",
  "avatar_url": "https://cdn.ravex.app/uploads/avatar_abc.jpg",
  "cover_url": "https://cdn.ravex.app/uploads/cover_def.jpg"
}
```

### Response

```json
{
  "profile": {
    "id": "usr_01J8Y2KQ",
    "handle": "jayraves",
    "display_name": "Jay Chaudhari",
    "bio": "Chasing better weekends",
    "location": "Ahmedabad, India",
    "avatar": {
      "url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/avatar_640.jpg",
      "thumbnail_url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/avatar_160.jpg"
    },
    "cover": {
      "url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/cover_1280.jpg",
      "thumbnail_url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/cover_640.jpg"
    },
    "updated_at": "2026-09-24T11:00:00Z"
  }
}
```

Return `409` for a handle already in use and `422` for field validation errors. Return the canonical saved profile so the app can replace its local data and update the profile query cache.

## 4–5. Follow and unfollow (existing endpoints)

`POST /api/v1/users/{id}/follow` and `DELETE /api/v1/users/{id}/follow`

Both operations should be idempotent. For example, posting follow twice leaves the viewer following once. Require authentication, reject self-follow, and enforce block/private-account rules on the server.

### Response for either operation

```json
{
  "is_following": true,
  "counts": {
    "followers": 2801,
    "following": 986
  }
}
```

Use `false` after unfollow. The client can optimistically update the button and follower count, then roll back on error and reconcile with the response.

## 6. Load followers or following (new endpoint)

`GET /api/v1/users/{id}/connections?type=followers&limit=30&cursor={opaque_cursor}`

`type` is required and must be `followers` or `following`.

### Response

```json
{
  "items": [
    {
      "id": "usr_01J8Y2KQ",
      "handle": "jayraves",
      "display_name": "Jay Chaudhari",
      "avatar_url": "https://cdn.ravex.app/users/usr_01J8Y2KQ/avatar_160.jpg",
      "verified": false,
      "is_following": true
    }
  ],
  "next_cursor": null
}
```

Include `is_following` for the current viewer so the connections screen can display the correct action without issuing one request per row (no N+1 requests).

## Optional upload request

`POST /api/v1/media/upload-requests` *(optional new endpoint, only if one does not already exist)*

Request:

```json
{ "purpose": "profile_avatar", "content_type": "image/jpeg", "file_size_bytes": 482001 }
```

Response:

```json
{
  "upload_url": "https://storage.example/signed-upload-url",
  "media_url": "https://cdn.ravex.app/uploads/avatar_abc.jpg",
  "method": "PUT",
  "headers": { "Content-Type": "image/jpeg" },
  "expires_at": "2026-09-24T11:10:00Z"
}
```

The app uploads the file bytes to `upload_url`, then saves `media_url` through `PATCH /api/v1/me`. The signed URL is short lived; never log it or persist it as profile data. Preference IDs should be sent through `PUT /api/v1/preferences`, not as a profile PATCH field, because the provided backend contract validates them against its catalog and merges them into `onboarding_data`.

## Common errors

Use the existing API client's `ApiError` handling. Keep one predictable error envelope for all endpoints:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The handle is already in use.",
    "details": { "field": "handle" },
    "request_id": "req_01J8Y5"
  }
}
```

Recommended statuses: `400` malformed query/body, `401` missing/expired auth, `403` private or forbidden resource, `404` unknown profile, `409` uniqueness/conflict, `422` validation, `429` rate limited, and `5xx` server failure. The app should show field errors for `422`, refresh auth for `401`, and a retry action for network/`5xx` failures.

## Efficient client behavior

1. Fetch `GET /api/v1/me` once on screen entry; include profile fields and counts in that response. Request the first posts page alongside it (or immediately after it) using the new profile grid endpoint.
2. Fetch another tab only after the user opens it. Cache each tab by `user_id + tab`; page it with `next_cursor`.
3. Use React Query (already installed) with keys such as `['me']`, `['profile-posts', userId, tab]`, and `['connections', userId, type]`. Keep profile data briefly fresh (for example, 60 seconds) and use stale cached data while refreshing.
4. Avoid fetching every tab, the Passport detail, or each follower row on initial render. Do not add a separate API per stat tile.
5. Use image thumbnail URLs sized for UI, CDN caching, and appropriate cache headers. Never embed image bytes in JSON.
6. Optimistically update follow state and profile edits; roll back on failure. Invalidate/update only the affected profile and connection queries.
7. Keep counts authoritative on the server. Counts in profile summary are a snapshot; update them from follow responses and refresh on later profile loads.

## Mapping to the current app

| Current UI | API data |
|---|---|
| Cover image, avatar, name, handle, location, bio | `user` from existing `GET /api/v1/me` |
| Interests | existing `GET/PUT /api/v1/preferences` (preference catalog IDs) |
| Posts / Events / Saved / Tagged grid | new profile grid endpoint, passing the selected `tab` |
| Posts, Events, Followers, Following counts | counts added to `GET /api/v1/me` response; don't fetch one endpoint per count |
| RaveX Passport card | compact summary in `/me` if available; load Passport details only when opened |
| Edit Profile, Edit Name/Username/Bio | existing `PATCH /api/v1/me`; check handle availability first when editing handle |
| Share Profile | share URL can be built as `https://ravex.app/@{handle}` or returned as a canonical `share_url` field |
| Followers / Following screens | new connections endpoint; follow action uses existing POST/DELETE follow endpoints |

The present profile screen still uses local placeholder data and its Events/Saved/Tagged tabs are visual only. Replace those local values with this contract as those tabs are connected; the profile API does not need to mirror the current placeholder counts.
