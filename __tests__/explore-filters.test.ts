import {
  dateRange,
  hiddenFilterCount,
  NO_FILTERS,
  toEventParams,
} from '../src/zustand/explore';
import {
  durationLabel,
  eventDateLabel,
  priceLabel,
} from '../src/components/explore/format';

const at = (y: number, m: number, d: number, h = 0) => new Date(y, m - 1, d, h);

test('date filters cover the expected days', () => {
  const wednesday = at(2026, 12, 30, 15);
  expect(dateRange({ preset: 'any' }, wednesday)).toEqual({});
  expect(dateRange({ preset: 'today' }, wednesday)).toEqual({
    from: at(2026, 12, 30),
    to: at(2026, 12, 31),
  });
  expect(dateRange({ preset: 'weekend' }, wednesday)).toEqual({
    from: at(2027, 1, 2),
    to: at(2027, 1, 4),
  });
  expect(dateRange({ preset: 'month' }, wednesday)).toEqual({
    from: at(2026, 12, 30),
    to: at(2027, 1, 1),
  });
  // Saturday keeps both days; Sunday keeps what is left.
  expect(dateRange({ preset: 'weekend' }, at(2027, 1, 2, 9))).toEqual({
    from: at(2027, 1, 2),
    to: at(2027, 1, 4),
  });
  expect(dateRange({ preset: 'weekend' }, at(2027, 1, 3, 9))).toEqual({
    from: at(2027, 1, 3),
    to: at(2027, 1, 4),
  });
  // Both chosen days are included, and either end may be open.
  expect(
    dateRange({
      preset: 'custom',
      first: at(2027, 1, 5, 18).getTime(),
      last: at(2027, 1, 6, 1).getTime(),
    }),
  ).toEqual({ from: at(2027, 1, 5), to: at(2027, 1, 7) });
  expect(dateRange({ preset: 'custom' })).toEqual({});
});

test('filters become request parameters', () => {
  expect(toEventParams(NO_FILTERS)).toEqual({});
  expect(
    toEventParams({
      ...NO_FILTERS,
      location: { kind: 'place', country: 'IN', city: 'Goa' },
      type: 'festival',
      genres: ['techno', 'house'],
      price: { kind: 'range', max: 2000, currency: 'INR' },
    }),
  ).toEqual({
    country: 'IN',
    city: 'Goa',
    type: 'festival',
    genre: 'techno,house',
    price_min: undefined,
    price_max: 2000,
    currency: 'INR',
  });
  // An empty range is no filter at all.
  expect(
    toEventParams({ ...NO_FILTERS, price: { kind: 'range', currency: 'INR' } }),
  ).toEqual({});
  expect(
    toEventParams({
      ...NO_FILTERS,
      location: { kind: 'near', lat: 0, lng: 72.88 },
    }),
  ).toEqual({ lat: 0, lng: 72.88 });
  expect(
    hiddenFilterCount({
      ...NO_FILTERS,
      type: 'concert',
      genres: ['edm'],
      price: { kind: 'free' },
    }),
  ).toBe(2);
});

test('event details are shown only when known', () => {
  const now = at(2026, 12, 20);
  // The day at the event, whatever timezone the phone is in.
  expect(eventDateLabel('2026-12-26T00:30:00+13:00', null, now)).toContain(
    '26',
  );
  // Ending the next morning is one date; a three-day festival is a range.
  expect(
    eventDateLabel(
      '2026-12-26T22:00:00+05:30',
      '2026-12-27T06:00:00+05:30',
      now,
    ),
  ).not.toContain('–');
  expect(
    eventDateLabel(
      '2026-12-26T12:00:00+05:30',
      '2026-12-28T23:00:00+05:30',
      now,
    ),
  ).toContain('–');
  expect(eventDateLabel(null, null, now)).toBe('Date TBA');
  expect(priceLabel(null, '')).toBe('');
  expect(priceLabel(0, '')).toBe('Free');
  expect(priceLabel(1750, 'INR')).toContain('1,750');
  expect(
    durationLabel('2026-12-26T18:00:00+05:30', '2026-12-27T00:00:00+05:30'),
  ).toBe('6 hours');
  expect(durationLabel('2026-12-26T18:00:00+05:30', null)).toBe('');
  // 23:59 stands for "closing time not announced".
  expect(
    durationLabel('2026-12-26T12:00:00+05:30', '2026-12-26T23:59:00+05:30'),
  ).toBe('');
});
