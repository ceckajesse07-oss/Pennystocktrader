import {
  DEMO_STARTING_BALANCE,
  DEMO_USER_DISPLAY_NAME,
  DEMO_USER_EMAIL,
  DEMO_WALLET_NAME,
  DEMO_WATCHLIST_NAME,
  DEMO_WATCHLIST_SYMBOLS,
} from '@pennystocktrader/test-kit';
import {
  buildSeedUniverseQuotes,
  INITIAL_MARKET_UNIVERSE,
} from './market-data/index.js';

export function buildDemoSeedInput(now = new Date('2026-05-25T14:30:00.000Z')) {
  const marketDataQuotes = buildSeedUniverseQuotes(now);

  return {
    alerts: [
      {
        conditionType: 'PRICE_ABOVE' as const,
        isActive: true,
        symbol: 'SNDL',
        threshold: '5.0000',
      },
    ],
    automationRules: [
      {
        conditionType: 'PRICE_BELOW' as const,
        isActive: true,
        name: 'Scale into SNDL on pullback',
        notionalValue: '150.0000',
        side: 'BUY' as const,
        symbol: 'SNDL',
        threshold: '3.8000',
      },
    ],
    executions: [
      {
        executedAt: now,
        fee: '0.0000',
        price: '4.0000',
        quantity: '25.0000',
        symbol: 'SNDL',
      },
    ],
    holdings: [
      {
        averageCost: '4.0000',
        quantity: '25.0000',
        symbol: 'SNDL',
      },
    ],
    ledgerEntries: [
      {
        amount: `${DEMO_STARTING_BALANCE.toFixed(4)}`,
        balanceAfter: `${DEMO_STARTING_BALANCE.toFixed(4)}`,
        description: 'Initial paper trading bankroll',
        occurredAt: new Date(now.getTime() - 5 * 60 * 1000),
        orderRef: null,
        type: 'DEPOSIT' as const,
      },
      {
        amount: '-100.0000',
        balanceAfter: '900.0000',
        description: 'Demo fill: bought 25 shares of SNDL',
        occurredAt: now,
        orderRef: 'seed-filled-order',
        type: 'BUY_FILL' as const,
      },
    ],
    newsItems: [
      {
        headline: 'SNDL extends retail momentum into the close',
        publishedAt: now,
        sentiment: 'positive',
        source: 'Demo Newswire',
        summary:
          'Seeded demo headline used to exercise the news table and API shape.',
        symbol: 'SNDL',
        url: 'https://demo.pennystocktrader.local/news/sndl-momentum',
      },
    ],
    orders: [
      {
        filledAt: now,
        limitPrice: null,
        notes: 'Seeded market buy used for demo wallet history.',
        quantity: '25.0000',
        side: 'BUY' as const,
        status: 'FILLED' as const,
        submittedAt: new Date(now.getTime() - 60 * 1000),
        symbol: 'SNDL',
        totalFilledQuantity: '25.0000',
        type: 'MARKET' as const,
      },
    ],
    instrumentBars1m: marketDataQuotes.map((quote) => ({
      bucketStart: new Date(Math.floor(quote.asOf.getTime() / 60_000) * 60_000),
      closePrice: quote.lastPrice,
      highPrice: quote.lastPrice,
      lowPrice: quote.lastPrice,
      openPrice: quote.lastPrice,
      quoteCount: 1,
      sourceDelayMinutes: quote.sourceDelayMinutes,
      sourceProvider: quote.sourceProvider,
      symbol: quote.symbol,
      volume: quote.volume,
    })),
    instrumentQuoteSnapshots: marketDataQuotes,
    instruments: INITIAL_MARKET_UNIVERSE,
    user: {
      displayName: DEMO_USER_DISPLAY_NAME,
      email: DEMO_USER_EMAIL,
    },
    wallet: {
      cashBalance: '900.0000',
      name: DEMO_WALLET_NAME,
      startingBalance: `${DEMO_STARTING_BALANCE.toFixed(4)}`,
    },
    watchlist: {
      items: DEMO_WATCHLIST_SYMBOLS.map((symbol) => ({ symbol })),
      name: DEMO_WATCHLIST_NAME,
    },
  };
}
