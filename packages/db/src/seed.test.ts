import { describe, expect, it } from 'vitest';
import { buildDemoSeedInput } from './demo-seed.js';

describe('buildDemoSeedInput', () => {
  it('creates a repeatable demo wallet with a $1,000 starting balance', () => {
    const seed = buildDemoSeedInput(new Date('2026-05-25T14:30:00.000Z'));

    expect(seed.user.email).toBe('demo@pennystocktrader.local');
    expect(seed.wallet.startingBalance).toBe('1000.0000');
    expect(seed.wallet.cashBalance).toBe('900.0000');
    expect(seed.holdings).toEqual([
      {
        averageCost: '4.0000',
        quantity: '25.0000',
        symbol: 'SNDL',
      },
    ]);
    expect(seed.watchlist.items.map((item) => item.symbol)).toEqual([
      'SNDL',
      'CTRM',
      'GNS',
    ]);
    expect(seed.orders).toHaveLength(1);
    expect(seed.executions).toHaveLength(1);
    expect(seed.alerts).toHaveLength(1);
    expect(seed.automationRules).toHaveLength(1);
    expect(seed.instruments).toHaveLength(60);
    expect(seed.instrumentQuoteSnapshots).toHaveLength(60);
    expect(seed.instrumentBars1m).toHaveLength(60);
    expect(seed.newsItems).toHaveLength(1);
  });
});
