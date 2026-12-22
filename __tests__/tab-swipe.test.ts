import {
  TAB_ORDER,
  tabAfterCutSwipe,
  tabAfterSwipe,
} from '../src/navigation/tabSwipe';

const left = { dx: -120, vx: -0.8 };
const right = { dx: 120, vx: 0.8 };

test('swiping left walks through every tab and swiping right walks back', () => {
  expect(TAB_ORDER.map(tab => tabAfterSwipe(tab, left))).toEqual([
    'DiscoverTab',
    'TribesTab',
    'ProfileTab',
    undefined,
  ]);
  expect(TAB_ORDER.map(tab => tabAfterSwipe(tab, right))).toEqual([
    undefined,
    'FeedTab',
    'DiscoverTab',
    'TribesTab',
  ]);
});

test('short, slow and changed-my-mind swipes stay on the tab', () => {
  expect(tabAfterSwipe('DiscoverTab', { dx: -30, vx: -1 })).toBeUndefined();
  expect(tabAfterSwipe('DiscoverTab', { dx: -200, vx: -0.1 })).toBeUndefined();
  expect(tabAfterSwipe('DiscoverTab', { dx: -80, vx: 0.9 })).toBeUndefined();
});

test('a swipe cut short by scrolling counts only when quick and sideways', () => {
  const cut = (dx: number, dy: number, vx: number) =>
    tabAfterCutSwipe('DiscoverTab', { dx, dy, vx });
  expect(cut(-25, 6, -0.9)).toBe('TribesTab');
  expect(cut(25, -6, 0.9)).toBe('FeedTab');
  // Scrolling at a slant, a slow drag, a nudge and a turn back.
  expect(cut(-20, 18, -0.9)).toBeUndefined();
  expect(cut(-25, 6, -0.2)).toBeUndefined();
  expect(cut(-11, 2, -0.9)).toBeUndefined();
  expect(cut(-25, 6, 0.9)).toBeUndefined();
});
