import { ApiError, apiClient } from '$api/client';

export type UploadPurpose =
  | 'profile_avatar'
  | 'profile_cover'
  | 'post_media'
  | 'chat_attachment'
  | 'announcement_media';

type UploadTicket = {
  upload_url: string;
  media_url: string;
  method: string;
  headers: Record<string, string>;
  expires_at: string;
};

const extractErrorMessage = (value: unknown): string | undefined => {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const message = extractErrorMessage(item);
      if (message) return message;
    }
    return undefined;
  }
  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    for (const key of [
      'message',
      'detail',
      'error',
      'msg',
      'Message',
      'Code',
    ]) {
      const message = extractErrorMessage(record[key]);
      if (message) return message;
    }
  }
  return undefined;
};

const uploadFailureMessage = (status: number, body: string) => {
  let message: string | undefined;
  try {
    message = extractErrorMessage(JSON.parse(body));
  } catch {
    message =
      body.match(/<Message>([^<]+)<\/Message>/i)?.[1] ??
      body.match(/<Code>([^<]+)<\/Code>/i)?.[1];
  }

  // Some storage gateways return plain text or a validation document instead
  // of the usual JSON/XML error envelope. Preserve a short detail for the UI.
  if (!message && body.trim()) {
    message = body
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const detail = message?.slice(0, 180);
  return detail
    ? `Storage rejected the media upload (${status}): ${detail}`
    : `Storage rejected the media upload (${status}) without an error detail.`;
};

export const mediaApi = {
  /**
   * Uploads a local file (e.g. an image picker uri) and returns the public
   * media_url to save on the resource that uses it.
   */
  upload: async ({
    uri,
    contentType,
    purpose,
  }: {
    uri: string;
    contentType: string;
    purpose: UploadPurpose;
  }) => {
    const localFile = await fetch(uri);
    if (!localFile.ok) {
      throw new ApiError(
        'Could not read the selected media file.',
        localFile.status,
      );
    }
    const file = await localFile.blob();
    if (file.size === 0) {
      throw new ApiError('The selected media file is empty.');
    }
    const ticket = await apiClient.post<UploadTicket>(
      '/media/upload-requests',
      {
        purpose,
        content_type: contentType,
        file_size_bytes: file.size,
      },
    );
    // The signed URL is the credential and takes raw bytes, so this bypasses
    // apiClient, which adds the bearer token and JSON-encodes bodies.
    const response = await fetch(ticket.upload_url, {
      method: ticket.method,
      headers: ticket.headers,
      body: file,
    });
    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw new ApiError(
        uploadFailureMessage(response.status, errorBody),
        response.status,
        errorBody,
      );
    }
    return ticket.media_url;
  },
};
