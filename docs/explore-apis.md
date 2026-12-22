# Explore API contract

This contract covers event discovery, event details, and announcements with optional image media in Explore. API paths below are relative to `https://api.ravex.live/api/v1`.

## Authentication and permissions

- All endpoints require `Authorization: Bearer <access_token>`.
- Any authenticated user may list announcements.
- Only users with the `admin` or `moderator` role may publish an announcement. Enforce this on the server; hiding a composer in the app is not authorization.
- Return `401 Unauthorized` when the token is missing or invalid and `403 Forbidden` when the user lacks a publishing role.

## List and search events

`GET /explore/events`

All query parameters are optional. Combine filters as needed; omit location filters when the user has not granted location permission. Return matching events ordered by the requested sort and use cursor pagination.

| Query                     | Type                | Meaning                                             |
| ------------------------- | ------------------- | --------------------------------------------------- |
| `q`                       | string              | Search title, artists, venue, or city.              |
| `city`                    | string              | Filter by city.                                     |
| `genre`                   | string              | Filter by genre.                                    |
| `start_date`, `end_date`  | date (`YYYY-MM-DD`) | Filter the event date range.                        |
| `price_min`, `price_max`  | number              | Filter by starting ticket price.                    |
| `status`                  | string              | `upcoming`, `live`, `selling_fast`, or `sold_out`.  |
| `lat`, `lng`, `radius_km` | number              | Nearby search. Require `lat` and `lng` together.    |
| `sort`                    | string              | `soonest` (default), `nearby`, or `popular`.        |
| `limit`, `cursor`         | number, string      | Page size (default 20) and opaque next-page cursor. |

`200 OK` response:

```json
{
  "events": [
    {
      "id": "evt_123",
      "title": "OBLIVION // 004",
      "subtitle": "Sara Landry + special guests",
      "city": "Mumbai",
      "venue": "Sector 4 Warehouse",
      "venue_address": "Sector 4, Mumbai",
      "location": { "lat": 19.076, "lng": 72.8777 },
      "starts_at": "2026-10-28T23:00:00+05:30",
      "ends_at": "2026-10-29T06:00:00+05:30",
      "timezone": "Asia/Kolkata",
      "image_url": "https://cdn.ravex.app/events/evt_123.jpg",
      "genres": ["Techno", "Industrial"],
      "status": "selling_fast",
      "ticket_availability": "limited",
      "price_from": { "amount": 1500, "currency": "INR" },
      "attendee_count": 1200,
      "ticket_url": "https://tickets.example.com/evt_123"
    }
  ],
  "next_cursor": null
}
```

Use ISO 8601 timestamps with an explicit timezone offset. Return an empty array when there are no matches. `image_url`, location, ticket URL, and price may be `null` when unavailable.

## Get event details

`GET /explore/events/{event_id}`

Return one event, including fields from the list plus full description, lineup, and any available event media.

```json
{
  "event": {
    "id": "evt_123",
    "title": "OBLIVION // 004",
    "description": "A night of underground techno and industrial sounds.",
    "city": "Mumbai",
    "venue": "Sector 4 Warehouse",
    "venue_address": "Sector 4, Mumbai",
    "location": { "lat": 19.076, "lng": 72.8777 },
    "starts_at": "2026-10-28T23:00:00+05:30",
    "ends_at": "2026-10-29T06:00:00+05:30",
    "timezone": "Asia/Kolkata",
    "image_url": "https://cdn.ravex.app/events/evt_123.jpg",
    "genres": ["Techno", "Industrial"],
    "lineup": [
      { "name": "Sara Landry", "role": "Headliner", "image_url": null }
    ],
    "status": "selling_fast",
    "ticket_availability": "limited",
    "price_from": { "amount": 1500, "currency": "INR" },
    "attendee_count": 1200,
    "ticket_url": "https://tickets.example.com/evt_123"
  }
}
```

Return `404 Not Found` when the event does not exist or is not visible to the caller. Ticket checkout remains with the ticket partner; the API returns the destination URL.

## List announcements

`GET /explore/announcements`

Returns newest announcements first. Use the cursor from one response to retrieve the next page.

| Query    | Type    | Required | Meaning                                  |
| -------- | ------- | -------- | ---------------------------------------- |
| `limit`  | integer | No       | Page size; defaults to 20.               |
| `cursor` | string  | No       | Opaque cursor returned as `next_cursor`. |

`200 OK` response:

```json
{
  "announcements": [
    {
      "id": "ann_12345",
      "title": "OBLIVION // 004",
      "subtitle": "Sara Landry + special guests",
      "city": "Mumbai",
      "starts_at": "2026-10-31T17:30:00Z",
      "ends_at": "2026-11-01T00:30:00Z",
      "image_url": "https://cdn.ravex.app/events/oblivion-004.jpg",
      "card_label": "TICKETS",
      "posted_at": "2026-10-30T12:00:00Z"
    }
  ],
  "next_cursor": "opaque-cursor-or-null"
}
```

Return `next_cursor: null` when there are no more pages.

## Upload announcement image

Images use the existing signed-upload flow. Do not send raw file bytes to the announcement endpoint.

### 1. Request a signed upload URL

`POST /media/upload-requests`

```json
{
  "purpose": "announcement_media",
  "content_type": "image/jpeg",
  "file_size_bytes": 482001
}
```

The backend should allow `announcement_media`, validate supported image types and size, and authorize this purpose for admins/moderators. Return a short-lived upload ticket:

```json
{
  "upload_url": "https://storage.example/signed-upload-url",
  "media_url": "https://cdn.ravex.app/uploads/announcement_abc.jpg",
  "method": "PUT",
  "headers": { "Content-Type": "image/jpeg" },
  "expires_at": "2026-10-20T11:10:00Z"
}
```

### 2. Upload the bytes

The client sends the selected file bytes using the ticket's `method` and `headers` to `upload_url`. The signed URL is temporary; do not store it as announcement media or log it. Use the ticket's `media_url` as the `image_url` in the create request.

## Publish announcement

`POST /explore/announcements`

`201 Created` response wraps the created resource in `announcement`.

Request (title, city, venue, start/end time, timezone, and card label are required):

```json
{
  "title": "OBLIVION // 004",
  "subtitle": "Sara Landry + special guests",
  "description": "High-fidelity sound meets brutalist architecture.",
  "city": "Mumbai",
  "venue": "Sector 4 Warehouse",
  "venue_address": "Sector 4, Mumbai, Maharashtra, India",
  "starts_at": "2026-10-28T17:30:00Z",
  "ends_at": "2026-10-28T23:30:00Z",
  "timezone": "Asia/Kolkata",
  "image_url": "https://cdn.ravex.app/uploads/oblivion-004.jpg",
  "genres": ["Techno", "Industrial", "Rave"],
  "lineup": [
    { "name": "Sara Landry", "role": "Headline Debut" },
    { "name": "David Guetta", "role": "The Monolith Set" },
    { "name": "Axwell", "role": "Special Guest" }
  ],
  "ticket_url": "https://tickets.example.com/event/oblivion-004",
  "card_label": "EVENT"
}
```

Optional values can be omitted. Omit `image_url` for a text-only announcement.

Response:

```json
{
  "announcement": {
    "id": "ann_12346",
    "title": "OBLIVION // 004",
    "subtitle": "Sara Landry + special guests",
    "city": "Mumbai",
    "starts_at": "2026-10-31T17:30:00Z",
    "ends_at": "2026-11-01T00:30:00Z",
    "image_url": "https://cdn.ravex.app/uploads/oblivion-004.jpg",
    "card_label": "EVENT",
    "posted_at": "2026-10-30T12:00:00Z"
  }
}
```

The server should validate required fields, length limits, date ordering, image URL ownership (the uploaded URL must belong to the caller and be an `announcement_media` upload), and role authorization. Reject invalid fields with `400` or `422`; reject non-admin/moderator users with:

```json
{
  "error": "Forbidden",
  "message": "Only admins and moderators can post announcements."
}
```

## Client flow

1. Enter the event details and select a cover image (optional).
2. Upload it with `mediaApi.upload({ uri, contentType, purpose: 'announcement_media' })`.
3. Set `image_url` to the returned `media_url` or omit it when no image was selected.
4. Call `exploreApi.createAnnouncement(payload)`.
5. Refresh the announcement list; the `useCreateAnnouncement` mutation invalidates it after success.

The app client now has typed list/create methods and React Query hooks. The backend must also accept `announcement_media` on `/media/upload-requests` and implement the role and media-ownership checks above.
