import { describe, expect, it } from 'vitest';
import { getRegularMarketSession } from './market-hours.js';

describe('getRegularMarketSession', () => {
  it('marks a weekday morning session as open during regular hours', () => {
    const session = getRegularMarketSession(
      new Date('2026-05-26T15:00:00.000Z'),
    );

    expect(session).toMatchObject({
      isOpen: true,
      status: 'regular_open',
    });
    expect(session.opensAt.toISOString()).toBe('2026-05-26T13:30:00.000Z');
    expect(session.closesAt.toISOString()).toBe('2026-05-26T20:00:00.000Z');
  });

  it('returns the next open for a pre-market order', () => {
    const session = getRegularMarketSession(
      new Date('2026-05-26T12:45:00.000Z'),
    );

    expect(session).toMatchObject({
      isOpen: false,
      status: 'pre_open',
    });
    expect(session.nextOpenAt.toISOString()).toBe('2026-05-26T13:30:00.000Z');
  });

  it('skips to monday for weekend requests', () => {
    const session = getRegularMarketSession(
      new Date('2026-05-30T16:00:00.000Z'),
    );

    expect(session).toMatchObject({
      isOpen: false,
      status: 'weekend',
    });
    expect(session.nextOpenAt.toISOString()).toBe('2026-06-01T13:30:00.000Z');
  });
});
