import {
  dehydrate,
  hydrate,
  type DehydratedState,
  type Query,
  type QueryClient,
} from '@tanstack/react-query';
import { getItem, removeItem, setItem } from '$storage';
import { useSessionStore } from '$zustand/session';

/**
 * Keeps the last answers of the main screens on the phone, so the app opens
 * with them instead of empty pages. Old answers are shown first and then
 * replaced, because react-query reloads what is older than its staleTime.
 * Messages and positions are never saved.
 */
const KEY = 'query-cache.v1';
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const SAVE_DELAY_MS = 1000;
/** Explore keeps one answer per filter; the newest few are enough. */
const MAX_EVENT_LISTS = 6;

type Saved = { userId: string; state: DehydratedState };

const startsWith = (key: readonly unknown[], ...parts: string[]) =>
  parts.every((part, index) => key[index] === part);

const isEventList = ({ queryKey }: Pick<Query, 'queryKey'>) =>
  startsWith(queryKey, 'explore', 'announcements', 'events');

export const isSavedQuery = ({ queryKey }: Pick<Query, 'queryKey'>) =>
  startsWith(queryKey, 'feed') ||
  startsWith(queryKey, 'me') ||
  startsWith(queryKey, 'preferences') ||
  startsWith(queryKey, 'profile', 'detail', 'me') ||
  startsWith(queryKey, 'explore', 'announcements', 'filters') ||
  startsWith(queryKey, 'explore', 'announcements', 'locations') ||
  (isEventList({ queryKey }) &&
    (queryKey[3] as { lat?: number } | undefined)?.lat === undefined);

type Pages = { pages: unknown[]; pageParams: unknown[] };
const isPages = (data: unknown): data is Pages =>
  Array.isArray((data as Pages | undefined)?.pages);

/** Only the first page of a list: the rest loads again while scrolling. */
const firstPage = (data: unknown) =>
  isPages(data)
    ? { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) }
    : data;

const save = (client: QueryClient) => {
  const userId = useSessionStore.getState().session?.userId;
  if (!userId) return;
  const { queries } = dehydrate(client, {
    shouldDehydrateMutation: () => false,
    shouldDehydrateQuery: query =>
      query.state.status === 'success' && isSavedQuery(query),
  });
  const lists = queries
    .filter(isEventList)
    .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt)
    .slice(0, MAX_EVENT_LISTS);
  setItem<Saved>(KEY, {
    userId,
    state: {
      mutations: [],
      queries: [...queries.filter(query => !isEventList(query)), ...lists].map(
        query => ({
          ...query,
          state: { ...query.state, data: firstPage(query.state.data) },
        }),
      ),
    },
  });
};

/** Puts the saved answers of the signed-in user back, before the first draw. */
export const restoreSavedQueries = (client: QueryClient, now = Date.now()) => {
  const saved = getItem<Saved>(KEY);
  if (!saved) return;
  if (saved.userId !== useSessionStore.getState().session?.userId) {
    removeItem(KEY);
    return;
  }
  hydrate(client, {
    mutations: [],
    queries: saved.state.queries.filter(
      ({ state }) => now - state.dataUpdatedAt < MAX_AGE_MS,
    ),
  });
};

/** Saves shortly after new answers arrive. Returns a function that stops it. */
export const saveQueriesOnChange = (client: QueryClient) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = client.getQueryCache().subscribe(event => {
    if (event.type !== 'updated' || event.action.type !== 'success') return;
    if (timer || !isSavedQuery(event.query)) return;
    timer = setTimeout(() => {
      timer = undefined;
      save(client);
    }, SAVE_DELAY_MS);
  });
  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
};

/** Forgets one account's data, in memory and on the phone. */
export const forgetQueries = (client: QueryClient) => {
  client.clear();
  removeItem(KEY);
};
