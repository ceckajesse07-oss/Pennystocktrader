import type { DemoOverviewResponse } from '@pennystocktrader/contracts';
import { summarizeWallet } from '@pennystocktrader/domain';
import { DEMO_USER_EMAIL } from '@pennystocktrader/test-kit';
import { prisma } from './client.js';
export { buildDemoSeedInput } from './demo-seed.js';
export { prisma } from './client.js';
export * from './market-data/index.js';
export { seedDatabase } from './seedDatabase.js';

function decimalToNumber(value: { toNumber(): number } | number) {
  return typeof value === 'number' ? value : value.toNumber();
}

export async function getDemoOverview(): Promise<DemoOverviewResponse | null> {
  const user = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    include: {
      alerts: {
        where: { isActive: true },
      },
      automationRules: {
        where: { isActive: true },
      },
      wallet: {
        include: {
          holdings: true,
        },
      },
      watchlists: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!user?.wallet) {
    return null;
  }

  const symbols = user.wallet.holdings.map((holding) => holding.symbol);
  const snapshots = await prisma.instrumentQuoteSnapshot.findMany({
    where: {
      instrument: {
        symbol: { in: symbols },
      },
    },
    include: {
      instrument: {
        select: { symbol: true },
      },
    },
    orderBy: { asOf: 'desc' },
  });

  const latestBySymbol = new Map();
  for (const snapshot of snapshots) {
    if (!latestBySymbol.has(snapshot.instrument.symbol)) {
      latestBySymbol.set(snapshot.instrument.symbol, snapshot);
    }
  }

  const supportedUniverseCount = await prisma.instrument.count({
    where: { isActive: true },
  });

  const holdings = user.wallet.holdings.map((holding) => {
    const averageCost = decimalToNumber(holding.averageCost);
    const quantity = decimalToNumber(holding.quantity);
    const lastPrice = decimalToNumber(
      latestBySymbol.get(holding.symbol)?.lastPrice ?? holding.averageCost,
    );
    const marketValue = Number((quantity * lastPrice).toFixed(2));
    const unrealizedPnl = Number(
      (marketValue - quantity * averageCost).toFixed(2),
    );

    return {
      averageCost,
      lastPrice,
      marketValue,
      quantity,
      symbol: holding.symbol,
      unrealizedPnl,
    };
  });

  const walletSummary = summarizeWallet({
    cashBalance: decimalToNumber(user.wallet.cashBalance),
    holdings: holdings.map((holding) => ({
      averageCost: holding.averageCost,
      lastPrice: holding.lastPrice,
      quantity: holding.quantity,
      symbol: holding.symbol,
    })),
  });

  return {
    alertsCount: user.alerts.length,
    automationRulesCount: user.automationRules.length,
    marketData: {
      providerSources: Array.from(
        new Set(snapshots.map((snapshot) => snapshot.sourceProvider)),
      ).sort(),
      supportedUniverseCount,
    },
    user: {
      displayName: user.displayName,
      email: user.email,
    },
    wallet: {
      ...walletSummary,
      holdings,
      name: user.wallet.name,
      startingBalance: decimalToNumber(user.wallet.startingBalance),
    },
    watchlists: user.watchlists.map((watchlist) => ({
      items: watchlist.items.map((item) => item.symbol),
      name: watchlist.name,
    })),
  };
}
