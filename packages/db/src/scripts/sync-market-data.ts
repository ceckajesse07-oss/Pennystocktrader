import {
  buildSeedProviderQuotes,
  ingestProviderQuotes,
  InMemoryQuoteProvider,
  IntrinioDelayedSipQuoteProvider,
  SEED_MARKET_DATA_PROVIDER,
} from '../market-data/index.js';

const marketDataProvider =
  process.env.MARKET_DATA_PROVIDER === 'intrinio-delayed-sip'
    ? 'intrinio-delayed-sip'
    : SEED_MARKET_DATA_PROVIDER;
const intrinioApiKey = process.env.INTRINIO_API_KEY;
const asOf = new Date();

const provider =
  marketDataProvider === 'intrinio-delayed-sip'
    ? new IntrinioDelayedSipQuoteProvider({
        apiKey: intrinioApiKey ?? '',
      })
    : new InMemoryQuoteProvider(
        SEED_MARKET_DATA_PROVIDER,
        15,
        buildSeedProviderQuotes(asOf),
      );

if (marketDataProvider === 'intrinio-delayed-sip' && !intrinioApiKey) {
  throw new Error(
    'INTRINIO_API_KEY is required for intrinio-delayed-sip sync.',
  );
}

const result = await ingestProviderQuotes(provider);
console.info(
  `Synced market data via ${provider.providerId}: ${result.storedSnapshots} snapshots, ${result.storedBars} bars.`,
);
