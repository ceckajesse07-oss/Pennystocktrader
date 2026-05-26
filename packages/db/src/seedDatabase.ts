import type { PrismaClient } from '@prisma/client';
import { prisma } from './client.js';
import { buildDemoSeedInput } from './demo-seed.js';

function asNumber(value: string) {
  return Number.parseFloat(value);
}

export async function seedDatabase(client: PrismaClient = prisma) {
  const demo = buildDemoSeedInput();
  const demoSymbols = Array.from(
    new Set([
      ...demo.instruments.map((instrument) => instrument.symbol),
      ...demo.instrumentQuoteSnapshots.map((snapshot) => snapshot.symbol),
      ...demo.instrumentBars1m.map((bar) => bar.symbol),
      ...demo.watchlist.items.map((item) => item.symbol),
      ...demo.newsItems.map((item) => item.symbol),
    ]),
  );

  return client.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email: demo.user.email },
      update: { displayName: demo.user.displayName },
      create: demo.user,
    });

    const wallet = await tx.wallet.upsert({
      where: { userId: user.id },
      update: {
        cashBalance: demo.wallet.cashBalance,
        name: demo.wallet.name,
        startingBalance: demo.wallet.startingBalance,
      },
      create: {
        ...demo.wallet,
        userId: user.id,
      },
    });

    await tx.tradeExecution.deleteMany({ where: { walletId: wallet.id } });
    await tx.ledgerEntry.deleteMany({ where: { walletId: wallet.id } });
    await tx.order.deleteMany({ where: { walletId: wallet.id } });
    await tx.holding.deleteMany({ where: { walletId: wallet.id } });
    await tx.alert.deleteMany({ where: { userId: user.id } });
    await tx.automationRule.deleteMany({ where: { userId: user.id } });

    const existingWatchlists = await tx.watchlist.findMany({
      where: { userId: user.id },
      select: { id: true },
    });

    if (existingWatchlists.length > 0) {
      await tx.watchlistItem.deleteMany({
        where: {
          watchlistId: {
            in: existingWatchlists.map((watchlist) => watchlist.id),
          },
        },
      });
    }

    await tx.watchlist.deleteMany({ where: { userId: user.id } });
    await tx.instrumentBar1m.deleteMany({
      where: {
        instrument: {
          symbol: { in: demoSymbols },
        },
      },
    });
    await tx.instrumentQuoteSnapshot.deleteMany({
      where: {
        instrument: {
          symbol: { in: demoSymbols },
        },
      },
    });
    await tx.newsItem.deleteMany({ where: { symbol: { in: demoSymbols } } });

    for (const instrument of demo.instruments) {
      await tx.instrument.upsert({
        where: { symbol: instrument.symbol },
        update: {
          exchange: instrument.exchange,
          isActive: true,
          name: instrument.name,
        },
        create: {
          exchange: instrument.exchange,
          isActive: true,
          name: instrument.name,
          symbol: instrument.symbol,
        },
      });
    }

    const instruments = await tx.instrument.findMany({
      where: {
        symbol: { in: demo.instruments.map((instrument) => instrument.symbol) },
      },
      select: { id: true, symbol: true },
    });
    const instrumentIds = new Map(
      instruments.map((instrument) => [instrument.symbol, instrument.id]),
    );

    const [orderSeed] = demo.orders;
    const order = await tx.order.create({
      data: {
        ...orderSeed,
        userId: user.id,
        walletId: wallet.id,
      },
    });

    await tx.tradeExecution.createMany({
      data: demo.executions.map((execution) => ({
        ...execution,
        orderId: order.id,
        walletId: wallet.id,
      })),
    });

    await tx.holding.createMany({
      data: demo.holdings.map((holding) => ({
        ...holding,
        walletId: wallet.id,
      })),
    });

    await tx.ledgerEntry.createMany({
      data: demo.ledgerEntries.map((entry) => ({
        amount: entry.amount,
        balanceAfter: entry.balanceAfter,
        description: entry.description,
        occurredAt: entry.occurredAt,
        orderId: entry.orderRef ? order.id : null,
        type: entry.type,
        walletId: wallet.id,
      })),
    });

    const watchlist = await tx.watchlist.create({
      data: {
        name: demo.watchlist.name,
        userId: user.id,
      },
    });

    await tx.watchlistItem.createMany({
      data: demo.watchlist.items.map((item) => ({
        symbol: item.symbol,
        watchlistId: watchlist.id,
      })),
    });

    await tx.alert.createMany({
      data: demo.alerts.map((alert) => ({
        ...alert,
        userId: user.id,
      })),
    });

    await tx.automationRule.createMany({
      data: demo.automationRules.map((rule) => ({
        ...rule,
        userId: user.id,
        walletId: wallet.id,
      })),
    });

    await tx.instrumentQuoteSnapshot.createMany({
      data: demo.instrumentQuoteSnapshots.map((snapshot) => ({
        askPrice: snapshot.askPrice,
        asOf: snapshot.asOf,
        bidPrice: snapshot.bidPrice,
        changeAmount: snapshot.changeAmount,
        changePercent: snapshot.changePercent,
        instrumentId: instrumentIds.get(snapshot.symbol)!,
        lastPrice: snapshot.lastPrice,
        sourceDelayMinutes: snapshot.sourceDelayMinutes,
        sourceProvider: snapshot.sourceProvider,
        volume: snapshot.volume,
      })),
    });
    await tx.instrumentBar1m.createMany({
      data: demo.instrumentBars1m.map((bar) => ({
        bucketStart: bar.bucketStart,
        closePrice: bar.closePrice,
        highPrice: bar.highPrice,
        instrumentId: instrumentIds.get(bar.symbol)!,
        lowPrice: bar.lowPrice,
        openPrice: bar.openPrice,
        quoteCount: bar.quoteCount,
        sourceDelayMinutes: bar.sourceDelayMinutes,
        sourceProvider: bar.sourceProvider,
        volume: bar.volume,
      })),
    });
    await tx.newsItem.createMany({ data: demo.newsItems });

    return {
      userEmail: user.email,
      walletCashBalance: asNumber(demo.wallet.cashBalance),
      walletStartingBalance: asNumber(demo.wallet.startingBalance),
    };
  });
}
