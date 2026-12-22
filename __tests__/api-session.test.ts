import { apiClient, ApiError } from '../src/shared/api/client';
import { useSessionStore } from '../src/zustand/session';

const fetchMock = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();

const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
  }) as unknown as Response;

const setSession = () =>
  useSessionStore.getState().setSession({
    userId: 'user-1',
    accessToken: 'expired-access-token',
    refreshToken: 'valid-refresh-token',
    isOnboarded: true,
  });

describe('API session handling', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
    setSession();
  });

  afterEach(() => useSessionStore.getState().clearSession());

  test('refreshes and retries a request once after an expired access token', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, { error: { message: 'invalid access token' } }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          user: { id: 'user-1' },
          tokens: {
            access_token: 'fresh-access-token',
            refresh_token: 'rotated-refresh-token',
          },
        }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { posts: [] }));

    await expect(apiClient.get('/feed?limit=30')).resolves.toEqual({
      posts: [],
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][1]?.headers).toEqual(
      expect.objectContaining({
        Authorization: 'Bearer expired-access-token',
      }),
    );
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/auth\/refresh$/);
    expect(fetchMock.mock.calls[1][1]?.body).toBe(
      JSON.stringify({ refresh_token: 'valid-refresh-token' }),
    );
    expect(fetchMock.mock.calls[1][1]?.headers).not.toHaveProperty(
      'Authorization',
    );
    expect(fetchMock.mock.calls[2][1]?.headers).toEqual(
      expect.objectContaining({
        Authorization: 'Bearer fresh-access-token',
      }),
    );
    expect(useSessionStore.getState().session).toEqual(
      expect.objectContaining({
        accessToken: 'fresh-access-token',
        refreshToken: 'rotated-refresh-token',
      }),
    );
  });

  test('replaces an ended access token before the request, once for all', async () => {
    useSessionStore.getState().setSession({
      userId: 'user-1',
      accessToken: 'ended-token',
      refreshToken: 'valid-refresh-token',
      accessExpiresAt: Date.now() - 1000,
    });
    fetchMock.mockImplementation(async input =>
      String(input).endsWith('/auth/refresh')
        ? jsonResponse(200, {
            user: { id: 'user-1' },
            tokens: {
              access_token: 'fresh-access-token',
              refresh_token: 'rotated-refresh-token',
              expires_in: 900,
            },
          })
        : jsonResponse(200, { ok: true }),
    );
    await Promise.all([apiClient.get('/feed'), apiClient.get('/me')]);
    await apiClient.get('/later');

    const sent = fetchMock.mock.calls.map(([input, init]) => [
      String(input).replace(/.*\/api\/v1/, ''),
      (init?.headers as Record<string, string>).Authorization,
    ]);
    expect(sent).toEqual([
      ['/auth/refresh', undefined],
      ['/feed', 'Bearer fresh-access-token'],
      ['/me', 'Bearer fresh-access-token'],
      ['/later', 'Bearer fresh-access-token'],
    ]);
  });

  test('redacts session tokens and sensitive safety report bodies from logs', async () => {
    const logs: string[] = [];
    const logSpy = jest.spyOn(console, 'log').mockImplementation(value => {
      logs.push(String(value));
    });
    fetchMock.mockResolvedValueOnce(
      jsonResponse(202, { report_id: 'report-1' }),
    );

    await apiClient.request('/safety-reports', {
      method: 'POST',
      body: { description: 'Sensitive safety report details' },
      sensitive: true,
    });

    expect(logs.join('\n')).not.toContain('expired-access-token');
    expect(logs.join('\n')).not.toContain('Sensitive safety report details');
    expect(logs.join('\n')).toContain('Authorization: <redacted>');
    logSpy.mockRestore();
  });

  test('shares one refresh request across concurrent unauthorized calls', async () => {
    let resolveRefresh!: (response: Response) => void;
    const refreshResponse = new Promise<Response>(resolve => {
      resolveRefresh = resolve;
    });

    fetchMock.mockImplementation((input, init) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) return refreshResponse;
      if (
        (init?.headers as Record<string, string> | undefined)?.Authorization ===
        'Bearer fresh-access-token'
      ) {
        return Promise.resolve(jsonResponse(200, { ok: true }));
      }
      return Promise.resolve(
        jsonResponse(401, { error: { message: 'invalid access token' } }),
      );
    });

    const first = apiClient.get('/feed');
    const second = apiClient.get('/profile');
    await Promise.resolve();
    await Promise.resolve();
    resolveRefresh(
      jsonResponse(200, {
        user: { id: 'user-1' },
        tokens: {
          access_token: 'fresh-access-token',
          refresh_token: 'rotated-refresh-token',
        },
      }),
    );

    await expect(Promise.all([first, second])).resolves.toEqual([
      { ok: true },
      { ok: true },
    ]);
    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).endsWith('/auth/refresh'),
      ),
    ).toHaveLength(1);
  });

  test('clears the session when the refresh token is rejected', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, { error: { message: 'invalid access token' } }),
      )
      .mockResolvedValueOnce(
        jsonResponse(401, { error: { message: 'invalid refresh token' } }),
      );

    await expect(apiClient.get('/feed')).rejects.toMatchObject({
      message: 'invalid refresh token',
      status: 401,
    } satisfies Partial<ApiError>);
    expect(useSessionStore.getState().session).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test('clears the session if the refreshed access token is also rejected', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, { error: { message: 'invalid access token' } }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          user: { id: 'user-1' },
          tokens: {
            access_token: 'fresh-access-token',
            refresh_token: 'rotated-refresh-token',
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(401, { error: { message: 'invalid access token' } }),
      );

    await expect(apiClient.get('/feed')).rejects.toMatchObject({ status: 401 });
    expect(useSessionStore.getState().session).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  test('does not recursively refresh authentication endpoints', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, { error: { message: 'invalid credentials' } }),
    );

    await expect(apiClient.post('/auth/login', {})).rejects.toMatchObject({
      status: 401,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]?.headers).not.toHaveProperty(
      'Authorization',
    );
  });
});
