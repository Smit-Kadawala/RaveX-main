import { QueryClient } from '@tanstack/react-query';
import {
  forgetQueries,
  isSavedQuery,
  restoreSavedQueries,
  saveQueriesOnChange,
} from '../src/shared/api/query-client/saved';
import { useSessionStore } from '../src/zustand/session';

const signIn = (userId: string) =>
  useSessionStore
    .getState()
    .setSession({ userId, accessToken: 'a', refreshToken: 'r' });
const events = (params: object) => [
  'explore',
  'announcements',
  'events',
  params,
  20,
];
const reopened = (now?: number) => {
  const client = new QueryClient();
  restoreSavedQueries(client, now);
  return client;
};

beforeEach(() => {
  jest.useFakeTimers();
  signIn('user-1');
});
afterEach(() => {
  forgetQueries(new QueryClient());
  useSessionStore.getState().clearSession();
  jest.useRealTimers();
});

const fill = () => {
  const client = new QueryClient();
  const stop = saveQueriesOnChange(client);
  client.setQueryData(['feed'], {
    pages: [{ items: ['new'] }, { items: ['older'] }],
    pageParams: [undefined, 'cursor'],
  });
  client.setQueryData(['chat', 'inbox', 'main'], ['private message']);
  client.setQueryData(events({ lat: 18.5, lng: 73.9 }), ['near me']);
  for (let index = 0; index < 9; index += 1) {
    jest.setSystemTime(Date.now() + 1);
    client.setQueryData(events({ type: `t${index}` }), [index]);
  }
  jest.advanceTimersByTime(1000);
  stop();
  client.clear();
};

test('the app reopens with the last answers, but no messages or positions', () => {
  fill();
  const client = reopened();
  expect(client.getQueryData(['feed'])).toMatchObject({
    pages: [{ items: ['new'] }],
  });
  expect(client.getQueryData(['chat', 'inbox', 'main'])).toBeUndefined();
  expect(client.getQueryData(events({ lat: 18.5, lng: 73.9 }))).toBeUndefined();
  // Only the newest few filters are kept.
  expect(client.getQueryData(events({ type: 't8' }))).toEqual([8]);
  expect(client.getQueryData(events({ type: 't0' }))).toBeUndefined();
  client.clear();
});

test('another account, signing out and old age all drop the saved answers', () => {
  fill();
  const late = reopened(Date.now() + 4 * 24 * 60 * 60 * 1000);
  expect(late.getQueryData(['feed'])).toBeUndefined();
  signIn('user-2');
  expect(reopened().getQueryData(['feed'])).toBeUndefined();
  signIn('user-1');
  expect(reopened().getQueryData(['feed'])).toBeUndefined();

  fill();
  forgetQueries(new QueryClient());
  expect(reopened().getQueryData(['feed'])).toBeUndefined();
});

test('only the chosen screens are saved', () => {
  const saved = (...queryKey: unknown[]) => isSavedQuery({ queryKey });
  expect(saved('profile', 'detail', 'me')).toBe(true);
  expect(saved('profile', 'detail', 'someone')).toBe(false);
  expect(saved('notifications')).toBe(false);
  expect(saved('explore', 'announcements', 'search', 'goa')).toBe(false);
});
