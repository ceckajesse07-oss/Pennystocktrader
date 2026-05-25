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
      ...demo.watchlist.items.map((item) => item.symbol),
      ...demo.quoteSnapshots.map((snapshot) => snapshot.symbol),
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
    await tx.quoteSnapshot.deleteMany({
      where: { symbol: { in: demoSymbols } },
    });
    await tx.newsItem.deleteMany({ where: { symbol: { in: demoSymbols } } });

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

    await tx.quoteSnapshot.createMany({ data: demo.quoteSnapshots });
    await tx.newsItem.createMany({ data: demo.newsItems });

    return {
      userEmail: user.email,
      walletCashBalance: asNumber(demo.wallet.cashBalance),
      walletStartingBalance: asNumber(demo.wallet.startingBalance),
    };
  });
}
