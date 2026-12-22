# Explore announcements API

Base URL: `https://api.ravex.live/api/v1`

All endpoints require an access token:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

## 1. Get announcements

`GET /explore/announcements`

Returns announcements newest first. Both query parameters are optional.

| Query parameter | Type    | Default | Description                                              |
| --------------- | ------- | ------- | -------------------------------------------------------- |
| `limit`         | integer | `20`    | Maximum number of announcements to return.               |
| `cursor`        | string  | —       | Opaque cursor from `next_cursor` to fetch the next page. |

Example:

```http
GET /api/v1/explore/announcements?limit=20
```

Successful response (`200 OK`):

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

Return `"next_cursor": null` when there are no more pages. Explore renders the title, subtitle, city, event date, cover image, card label, and posted time.

## 2. Add an announcement

`POST /explore/announcements`

Only users with the `admin` or `moderator` role may publish. The server must enforce this permission.

### Request body

The event title, city, venue, start/end date, timezone, and card label are required. The remaining fields are optional.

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
  "image_url": "https://cdn.ravex.app/events/oblivion-004.jpg",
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

Cover images can be uploaded using the signed-upload flow below or supplied as an existing URL. Without an image, omit `image_url`. Do not send raw image bytes to this endpoint. Upload image bytes using the signed-upload flow first, then pass its `media_url` as `image_url`. The upload request uses `POST /media/upload-requests` with `purpose: "announcement_media"`, `content_type`, and `file_size_bytes`.

### Successful response

Returns `201 Created` with the created announcement. The server generates the announcement `id` and `posted_at`; the client does not send those fields.

```json
{
  "announcement": {
    "id": "ann_12346",
    "title": "OBLIVION // 004",
    "subtitle": "Sara Landry + special guests",
    "city": "Mumbai",
    "starts_at": "2026-10-31T17:30:00Z",
    "ends_at": "2026-11-01T00:30:00Z",
    "image_url": "https://cdn.ravex.app/events/oblivion-004.jpg",
    "card_label": "EVENT",
    "posted_at": "2026-10-30T12:00:00Z"
  }
}
```

### Errors

- `401 Unauthorized`: access token is missing or invalid.
- `403 Forbidden`: caller is not an admin or moderator.
- `400 Bad Request` or `422 Unprocessable Entity`: required fields or media are invalid.

Example `403` response:

```json
{
  "error": "Forbidden",
  "message": "Only admins and moderators can post announcements."
}
```

The server should validate title, subtitle, and description lengths, event dates, and that an uploaded image URL belongs to the caller and was uploaded for the `announcement_media` purpose.
