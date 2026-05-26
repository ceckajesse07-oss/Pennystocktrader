import type {
  DemoOverviewResponse,
  HealthResponse,
} from '@pennystocktrader/contracts';

const baseUrl = process.env.API_BASE_URL ?? 'http://127.0.0.1:3000';

async function requestJson<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  const json = await response.json();

  if (!response.ok) {
    throw new Error(
      `${path} failed: ${response.status} ${JSON.stringify(json)}`,
    );
  }

  return json as T;
}

const health = await requestJson<HealthResponse>('/api/v1/health');
if (health.status !== 'ok' || health.service !== 'api') {
  throw new Error(`Unexpected health payload: ${JSON.stringify(health)}`);
}

const overview = await requestJson<DemoOverviewResponse>(
  '/api/v1/demo/overview',
);
if (overview.wallet.startingBalance !== 1000) {
  throw new Error(
    `Expected demo wallet starting balance 1000, received ${overview.wallet.startingBalance}`,
  );
}

if (overview.marketData.supportedUniverseCount < 50) {
  throw new Error(
    `Expected at least 50 supported market symbols, received ${overview.marketData.supportedUniverseCount}`,
  );
}

if (!overview.marketData.providerSources.length) {
  throw new Error('Expected at least one market-data provider source.');
}

console.info(`E2E checks passed against ${baseUrl}`);
