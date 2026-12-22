import { apiConfig } from '$constants';
import { expiresAt, useSessionStore } from '$zustand/session';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  sensitive?: boolean;
};

const accessToken = () => useSessionStore.getState().session?.accessToken;

let refreshInFlight: Promise<string | null> | null = null;

const logTokenStatus = (event: string, token?: string) => {
  if (!__DEV__) return;

  let expiresAt = 'unknown';
  const payload = token?.split('.')[1];
  const atobFn = (globalThis as unknown as { atob?: (s: string) => string })
    .atob;
  if (payload && typeof atobFn === 'function') {
    try {
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const claims = JSON.parse(atobFn(base64)) as { exp?: number };
      if (typeof claims.exp === 'number') {
        expiresAt = new Date(claims.exp * 1000).toISOString();
      }
    } catch {
      // The expiry could not be parsed from payload
    }
  }

  console.log(
    `[auth] ${event}: access token ${token ? 'present' : 'missing'}; expires ${expiresAt}`,
  );
};

const parseResponse = async (response: Response): Promise<unknown> => {
  const contentType = response.headers.get('content-type') ?? '';
  return contentType.includes('application/json')
    ? response.json()
    : response.text();
};

const redactRequestBody = (body?: string, sensitive = false) => {
  if (!body) return body;
  if (sensitive) return '<redacted>';

  try {
    return JSON.stringify(JSON.parse(body), (key: string, value: unknown) =>
      [
        'password',
        'new_password',
        'access_token',
        'code',
        'id_token',
        'identity_token',
        'authorization_code',
        'code_verifier',
        'nonce',
        'refresh_token',
      ].includes(key.toLowerCase())
        ? '<redacted>'
        : value,
    );
  } catch {
    return '<unavailable>';
  }
};

const logCurl = (
  url: string,
  method: string,
  headers: Record<string, string>,
  body?: string,
  sensitive = false,
) => {
  if (__DEV__) {
    let curl = `curl -X ${method} '${url}'`;
    const safeHeaders = Object.fromEntries(
      Object.entries(headers).map(([key, value]) => [
        key,
        key.toLowerCase() === 'authorization' ? '<redacted>' : value,
      ]),
    );
    for (const [key, value] of Object.entries(safeHeaders)) {
      curl += ` \\\n  -H '${key}: ${value}'`;
    }
    const safeBody = redactRequestBody(body, sensitive);
    if (safeBody) {
      curl += ` \\\n  -d '${safeBody}'`;
    }
    console.log(`\n=== API REQUEST ===\n${curl}\n===================\n`);
  }
};

const responseError = (response: Response, responseBody: unknown) => {
  let message = 'Request failed';
  if (typeof responseBody === 'object' && responseBody !== null) {
    const values = responseBody as Record<string, unknown>;
    const error = values.error;
    const nestedMessage =
      typeof error === 'object' && error !== null && 'message' in error
        ? error.message
        : error;
    message = String(values.message ?? nestedMessage ?? 'Request failed');
  } else if (responseBody) {
    message = String(responseBody);
  }
  return new ApiError(message, response.status, responseBody);
};

const refreshSession = (): Promise<string | null> => {
  if (refreshInFlight) return refreshInFlight;

  const session = useSessionStore.getState().session;
  if (!session?.refreshToken) return Promise.resolve(null);
  logTokenStatus('refresh started', session.accessToken);

  refreshInFlight = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${apiConfig.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
        signal: controller.signal,
      });
      const responseBody = await parseResponse(response);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          const currentSession = useSessionStore.getState().session;
          if (currentSession?.refreshToken === session.refreshToken) {
            useSessionStore.getState().clearSession();
          }
        }
        throw responseError(response, responseBody);
      }

      const refreshed = responseBody as {
        user?: { id?: string };
        tokens?: {
          access_token?: string;
          refresh_token?: string;
          expires_in?: number;
        };
      };
      const access = refreshed.tokens?.access_token;
      const refresh = refreshed.tokens?.refresh_token;
      if (!access || !refresh) {
        throw new ApiError('Session refresh returned an invalid response.');
      }

      const currentSession = useSessionStore.getState().session;
      // A logout or a different sign-in may have happened while refresh was in flight.
      if (
        !currentSession ||
        currentSession.refreshToken !== session.refreshToken
      ) {
        return currentSession?.accessToken ?? null;
      }

      useSessionStore.getState().setSession({
        ...currentSession,
        userId: refreshed.user?.id ?? currentSession.userId,
        accessToken: access,
        refreshToken: refresh,
        accessExpiresAt: expiresAt(refreshed.tokens?.expires_in),
      });
      logTokenStatus('refresh succeeded', access);
      return access;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError('Session refresh timed out.', 408);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
};

/**
 * The access token to send. One that has ended is replaced first, instead of
 * spending a request on finding out.
 */
const freshAccessToken = async () => {
  const session = useSessionStore.getState().session;
  if (
    session?.accessExpiresAt === undefined ||
    session.accessExpiresAt - Date.now() > 10_000
  )
    return session?.accessToken;
  try {
    return (await refreshSession()) ?? undefined;
  } catch (error) {
    // Signed out meanwhile: nothing left to try. Otherwise let the request
    // itself show what is wrong, e.g. no connection.
    const current = accessToken();
    if (!current) throw error;
    return current;
  }
};

const isAuthEndpoint = (path: string) => path.startsWith('/auth/');

export const apiClient = {
  refreshSession,

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, sensitive, ...rest } = options;
    const url = `${apiConfig.baseUrl}${path}`;
    const method = rest.method || 'GET';
    const token = isAuthEndpoint(path) ? undefined : await freshAccessToken();
    const finalBody = body === undefined ? undefined : JSON.stringify(body);
    logTokenStatus(`${method} ${path}`, token);

    const send = async (requestToken?: string) => {
      const finalHeaders = {
        'Content-Type': 'application/json',
        ...(requestToken ? { Authorization: `Bearer ${requestToken}` } : {}),
        ...(headers as Record<string, string>),
      };
      logCurl(url, method, finalHeaders, finalBody, sensitive);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      try {
        const response = await fetch(url, {
          ...rest,
          method,
          headers: finalHeaders,
          body: finalBody,
          signal: controller.signal,
        });
        const responseBody = await parseResponse(response);
        return { response, responseBody };
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          throw new ApiError(
            'Request timed out after 30 seconds. The server might be unresponsive.',
            408,
          );
        }
        throw error;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    let { response, responseBody } = await send(token);

    if (response.status === 401 && token && !isAuthEndpoint(path)) {
      const currentToken = accessToken();
      const newToken =
        currentToken && currentToken !== token
          ? currentToken
          : await refreshSession();

      if (newToken) {
        ({ response, responseBody } = await send(newToken));
        if (response.status === 401 && accessToken() === newToken) {
          useSessionStore.getState().clearSession();
        }
      }
    }

    if (!response.ok) throw responseError(response, responseBody);
    return responseBody as T;
  },
  post<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'POST', body });
  },
  get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'GET' });
  },
  patch<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'PATCH', body });
  },
  put<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'PUT', body });
  },
  delete<T>(path: string) {
    return this.request<T>(path, { method: 'DELETE' });
  },
};
