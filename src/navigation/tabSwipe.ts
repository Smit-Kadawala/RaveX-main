import type { BottomTabParamList } from './types';

export type TabName = keyof BottomTabParamList;

/** The bottom tabs from left to right; the tab bar and swipes both use it. */
export const TAB_ORDER: readonly TabName[] = [
  'FeedTab',
  'DiscoverTab',
  'TribesTab',
  'ProfileTab',
];

export const isTab = (name: string): name is TabName =>
  (TAB_ORDER as readonly string[]).includes(name);

const neighbour = (from: TabName, dx: number): TabName | undefined =>
  TAB_ORDER[TAB_ORDER.indexOf(from) + (dx < 0 ? 1 : -1)];

/**
 * The tab a finished swipe leads to: a swipe to the left shows the next tab,
 * to the right the previous one. Slow drags, flicks back the other way and
 * swipes past either end stay on the same tab.
 */
export const tabAfterSwipe = (
  from: TabName,
  { dx, vx }: { dx: number; vx: number },
): TabName | undefined => {
  if (Math.abs(dx) < 50 || Math.abs(vx) < 0.3 || dx > 0 !== vx > 0)
    return undefined;
  return neighbour(from, dx);
};

/**
 * On Android a list takes the touch over, and ends the swipe, as soon as the
 * finger also drifts a little up or down. The swipe still counts when it was
 * quick and clearly sideways until then.
 */
export const tabAfterCutSwipe = (
  from: TabName,
  { dx, dy, vx }: { dx: number; dy: number; vx: number },
): TabName | undefined => {
  if (
    Math.abs(dx) < 15 ||
    Math.abs(dx) < 2 * Math.abs(dy) ||
    Math.abs(vx) < 0.5 ||
    dx > 0 !== vx > 0
  )
    return undefined;
  return neighbour(from, dx);
};
