import { ApiError } from '../src/shared/api/client';
import { mediaApi } from '../src/shared/api/media';
import { useSessionStore } from '../src/zustand/session';

const fetchMock = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
const ticket = {
  upload_url: 'https://storage.example/signed-upload',
  media_url: 'https://cdn.example/post-image.jpg',
  method: 'PUT',
  headers: { 'Content-Type': 'image/jpeg' },
  expires_at: '2026-10-17T01:00:00Z',
};

const response = (
  body: unknown,
  status = 200,
  contentType = 'application/json',
) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => contentType },
    json: async () => body,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
    blob: async () =>
      new Blob(['image bytes'], { type: 'image/jpeg', lastModified: 0 }),
  }) as unknown as Response;

describe('mediaApi.upload', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
    useSessionStore.getState().setSession({
      userId: 'user-1',
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    });
  });

  afterEach(() => useSessionStore.getState().clearSession());

  test('uploads bytes using the returned signed ticket and returns the media URL', async () => {
    fetchMock
      .mockResolvedValueOnce(response({}))
      .mockResolvedValueOnce(response(ticket))
      .mockResolvedValueOnce(response(''));

    await expect(
      mediaApi.upload({
        uri: 'file:///image.jpg',
        contentType: 'image/jpeg',
        purpose: 'post_media',
      }),
    ).resolves.toBe(ticket.media_url);
    expect(fetchMock).toHaveBeenLastCalledWith(
      ticket.upload_url,
      expect.objectContaining({
        method: 'PUT',
        headers: ticket.headers,
        body: expect.any(Blob),
      }),
    );
  });

  test('shows the storage response when the signed upload is rejected', async () => {
    fetchMock
      .mockResolvedValueOnce(response({}))
      .mockResolvedValueOnce(response(ticket))
      .mockResolvedValueOnce(
        response(
          '<Error><Message>Content-Type did not match</Message></Error>',
          403,
          'application/xml',
        ),
      );

    await expect(
      mediaApi.upload({
        uri: 'file:///image.jpg',
        contentType: 'image/jpeg',
        purpose: 'post_media',
      }),
    ).rejects.toMatchObject({
      status: 403,
      message:
        'Storage rejected the media upload (403): Content-Type did not match',
    } satisfies Partial<ApiError>);
  });
});
