import { socialApi } from '../src/shared/api/social';
import { useSessionStore } from '../src/zustand/session';

const fetchMock = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
  }) as unknown as Response;

describe('safety report submission', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
    useSessionStore.getState().setSession({
      userId: 'reporter-1',
      accessToken: 'reporter-token',
      refreshToken: 'refresh-token',
    });
  });

  afterEach(() => useSessionStore.getState().clearSession());

  test('falls back to the existing contextual report endpoint if the new route is absent', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(404, { message: 'not found' }))
      .mockResolvedValueOnce(jsonResponse(202, {}));

    await expect(
      socialApi.createSafetyReport({
        category: 'grooming_or_inappropriate_contact',
        description: 'A person is contacting a minor inappropriately.',
        related_type: 'reel',
        related_id: 'post-123',
        source: 'reel',
      }),
    ).resolves.toEqual({ status: 'received' });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/safety-reports$/);
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/reports$/);
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual(
      expect.objectContaining({
        target_type: 'post',
        target_id: 'post-123',
        reason: 'illegal',
        details: expect.stringContaining(
          'category=grooming_or_inappropriate_contact',
        ),
      }),
    );
  });

  test('does not fall back for an unlinked safety report', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(404, { message: 'not found' }),
    );

    await expect(
      socialApi.createSafetyReport({
        category: 'other_safety_concern',
        description: 'A safety concern without a linked item.',
        source: 'safety_support',
      }),
    ).rejects.toThrow('not found');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
