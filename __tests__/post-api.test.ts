jest.mock('react-native-sse', () => jest.fn());

import { socialApi } from '../src/shared/api/social';
import { useSessionStore } from '../src/zustand/session';
import type { CreatePostPayload } from '../src/shared/api/social/types';

const fetchMock = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();

describe('socialApi.createPost', () => {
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

  test('sends the media post payload to the authenticated posts endpoint', async () => {
    const payload: CreatePostPayload = {
      body: 'Rave night recap',
      visibility: 'public',
      metadata: { tags: ['Industrial'] },
      media: [
        {
          kind: 'image',
          url: 'https://cdn.example/post.jpg',
          thumbnail_url: 'https://cdn.example/post-thumb.jpg',
          width: 1200,
          height: 800,
          metadata: { alt: 'Main stage' },
        },
      ],
    };
    const post = {
      id: 'post-1',
      ...payload,
      media: payload.media ?? [],
      created_at: '2026-10-17T00:00:00Z',
    };
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: { get: () => 'application/json' },
      json: async () => ({ post }),
    } as unknown as Response);

    await expect(socialApi.createPost(payload)).resolves.toEqual(post);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/posts$/),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-access-token',
        }),
        body: JSON.stringify(payload),
      }),
    );
  });
});
