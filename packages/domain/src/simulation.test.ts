import { describe, expect, it } from 'vitest';
import { simulateMarketOrder } from './simulation.js';

const liveQuote = {
  askPrice: 1.26,
  asOf: new Date('2026-05-26T15:00:00.000Z'),
  bidPrice: 1.24,
  lastPrice: 1.25,
  symbol: 'SNDL',
};

describe('simulateMarketOrder', () => {
  it('uses the ask for buys and applies positive slippage', () => {
    const result = simulateMarketOrder({
      quantity: 100,
      quote: liveQuote,
      side: 'buy',
      submittedAt: new Date('2026-05-26T15:01:00.000Z'),
    });

    expect(result).toEqual({
      executedAt: new Date('2026-05-26T15:01:00.000Z'),
      fillPrice: 1.2613,
      referencePrice: 1.26,
      slippageAmount: 0.0013,
      status: 'filled',
      usedPriceSource: 'ask',
    });
  });

  it('uses the bid for sells and applies negative slippage', () => {
    const result = simulateMarketOrder({
      quantity: 100,
      quote: liveQuote,
      side: 'sell',
      submittedAt: new Date('2026-05-26T15:01:00.000Z'),
    });

    expect(result).toEqual({
      executedAt: new Date('2026-05-26T15:01:00.000Z'),
      fillPrice: 1.2388,
      referencePrice: 1.24,
      slippageAmount: 0.0012,
      status: 'filled',
      usedPriceSource: 'bid',
    });
  });

  it('rejects stale quotes', () => {
    const result = simulateMarketOrder({
      quantity: 10,
      quote: liveQuote,
      side: 'buy',
      submittedAt: new Date('2026-05-26T15:30:01.000Z'),
    });

    expect(result).toEqual({
      reason: 'stale_quote',
      status: 'rejected',
    });
  });

  it('rejects invalid spreads', () => {
    const result = simulateMarketOrder({
      quantity: 10,
      quote: {
        ...liveQuote,
        askPrice: 1.6,
        bidPrice: 1.2,
      },
      side: 'buy',
      submittedAt: new Date('2026-05-26T15:01:00.000Z'),
    });

    expect(result).toEqual({
      reason: 'invalid_spread',
      status: 'rejected',
    });
  });

  it('queues orders submitted outside regular market hours', () => {
    const result = simulateMarketOrder({
      quantity: 10,
      quote: {
        ...liveQuote,
        asOf: new Date('2026-05-26T19:55:00.000Z'),
      },
      side: 'buy',
      submittedAt: new Date('2026-05-26T20:30:00.000Z'),
    });

    expect(result).toEqual({
      queuedForAt: new Date('2026-05-26T20:30:00.000Z'),
      queuedUntil: new Date('2026-05-27T13:30:00.000Z'),
      status: 'queued_for_open',
    });
  });
});
