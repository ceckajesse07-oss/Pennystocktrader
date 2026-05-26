import { describe, expect, it } from 'vitest';
import {
  buildSeedUniverseQuotes,
  INITIAL_MARKET_UNIVERSE,
  INITIAL_UNIVERSE_DELAY_MINUTES,
} from './market-data/index.js';
import { InMemoryQuoteProvider } from './market-data/providers/in-memory-quote-provider.js';

describe('market-data catalog', () => {
  it('ships an initial exchange-listed universe between 50 and 100 symbols', () => {
    expect(INITIAL_MARKET_UNIVERSE).toHaveLength(60);
    expect(
      new Set(INITIAL_MARKET_UNIVERSE.map((instrument) => instrument.symbol))
        .size,
    ).toBe(60);
  });

  it('builds delayed seed quotes for the supported universe', () => {
    const quotes = buildSeedUniverseQuotes(
      new Date('2026-05-25T14:30:00.000Z'),
    );

    expect(quotes).toHaveLength(INITIAL_MARKET_UNIVERSE.length);
    expect(
      quotes.every(
        (quote) => quote.sourceDelayMinutes === INITIAL_UNIVERSE_DELAY_MINUTES,
      ),
    ).toBe(true);
    expect(
      quotes.every((quote) => Number.parseFloat(quote.lastPrice) < 5),
    ).toBe(true);
  });
});

describe('InMemoryQuoteProvider', () => {
  it('returns only requested symbols', async () => {
    const provider = new InMemoryQuoteProvider('memory', 15, [
      {
        askPrice: 1.01,
        asOf: new Date('2026-05-25T14:30:00.000Z'),
        bidPrice: 0.99,
        changeAmount: 0.01,
        changePercent: 1,
        lastPrice: 1,
        sourceDelayMinutes: 15,
        sourceProvider: 'memory',
        symbol: 'SNDL',
        volume: 1000,
      },
    ]);

    await expect(
      provider.getLatestQuotes(['SNDL', 'MISSING']),
    ).resolves.toEqual([
      {
        askPrice: 1.01,
        asOf: new Date('2026-05-25T14:30:00.000Z'),
        bidPrice: 0.99,
        changeAmount: 0.01,
        changePercent: 1,
        lastPrice: 1,
        sourceDelayMinutes: 15,
        sourceProvider: 'memory',
        symbol: 'SNDL',
        volume: 1000,
      },
    ]);
  });
});
