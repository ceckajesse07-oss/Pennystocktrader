import type { PrismaClient } from '@prisma/client';
import { prisma } from '../client.js';
import { buildSeedProviderQuotes, INITIAL_MARKET_UNIVERSE } from './catalog.js';
import type { ProviderQuoteSnapshot, QuoteProvider } from './provider.js';

function floorToMinute(date: Date) {
  return new Date(Math.floor(date.getTime() / 60_000) * 60_000);
}

function formatDecimal(value: number) {
  return value.toFixed(4);
}

export async function seedInstrumentUniverse(client: PrismaClient = prisma) {
  for (const instrument of INITIAL_MARKET_UNIVERSE) {
    await client.instrument.upsert({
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

  return INITIAL_MARKET_UNIVERSE.length;
}

export async function storeQuoteSnapshots(
  quotes: ProviderQuoteSnapshot[],
  client: PrismaClient = prisma,
) {
  if (quotes.length === 0) {
    return { storedBars: 0, storedSnapshots: 0 };
  }

  const symbols = Array.from(new Set(quotes.map((quote) => quote.symbol)));
  const instruments = await client.instrument.findMany({
    where: { symbol: { in: symbols } },
    select: { id: true, symbol: true },
  });
  const instrumentIds = new Map(
    instruments.map((instrument) => [instrument.symbol, instrument.id]),
  );

  return client.$transaction(async (tx) => {
    for (const quote of quotes) {
      const instrumentId = instrumentIds.get(quote.symbol);

      if (!instrumentId) {
        throw new Error(
          `Cannot persist quote snapshot for unknown symbol ${quote.symbol}.`,
        );
      }

      await tx.instrumentQuoteSnapshot.upsert({
        where: {
          instrumentId_asOf: {
            asOf: quote.asOf,
            instrumentId,
          },
        },
        update: {
          askPrice:
            quote.askPrice === null ? null : formatDecimal(quote.askPrice),
          bidPrice:
            quote.bidPrice === null ? null : formatDecimal(quote.bidPrice),
          changeAmount: formatDecimal(quote.changeAmount),
          changePercent: formatDecimal(quote.changePercent),
          isHalted: quote.isHalted ?? false,
          lastPrice: formatDecimal(quote.lastPrice),
          sourceDelayMinutes: quote.sourceDelayMinutes,
          sourceProvider: quote.sourceProvider,
          volume: quote.volume,
        },
        create: {
          askPrice:
            quote.askPrice === null ? null : formatDecimal(quote.askPrice),
          asOf: quote.asOf,
          bidPrice:
            quote.bidPrice === null ? null : formatDecimal(quote.bidPrice),
          changeAmount: formatDecimal(quote.changeAmount),
          changePercent: formatDecimal(quote.changePercent),
          instrumentId,
          isHalted: quote.isHalted ?? false,
          lastPrice: formatDecimal(quote.lastPrice),
          sourceDelayMinutes: quote.sourceDelayMinutes,
          sourceProvider: quote.sourceProvider,
          volume: quote.volume,
        },
      });

      const bucketStart = floorToMinute(quote.asOf);
      const existingBar = await tx.instrumentBar1m.findUnique({
        where: {
          instrumentId_bucketStart: {
            bucketStart,
            instrumentId,
          },
        },
      });

      if (!existingBar) {
        await tx.instrumentBar1m.create({
          data: {
            bucketStart,
            closePrice: formatDecimal(quote.lastPrice),
            highPrice: formatDecimal(quote.lastPrice),
            instrumentId,
            lowPrice: formatDecimal(quote.lastPrice),
            openPrice: formatDecimal(quote.lastPrice),
            quoteCount: 1,
            sourceDelayMinutes: quote.sourceDelayMinutes,
            sourceProvider: quote.sourceProvider,
            volume: quote.volume,
          },
        });
        continue;
      }

      await tx.instrumentBar1m.update({
        where: {
          instrumentId_bucketStart: {
            bucketStart,
            instrumentId,
          },
        },
        data: {
          closePrice: formatDecimal(quote.lastPrice),
          highPrice: formatDecimal(
            Math.max(existingBar.highPrice.toNumber(), quote.lastPrice),
          ),
          lowPrice: formatDecimal(
            Math.min(existingBar.lowPrice.toNumber(), quote.lastPrice),
          ),
          quoteCount: existingBar.quoteCount + 1,
          sourceDelayMinutes: quote.sourceDelayMinutes,
          sourceProvider: quote.sourceProvider,
          volume: Math.max(existingBar.volume, quote.volume),
        },
      });
    }

    return {
      storedBars: quotes.length,
      storedSnapshots: quotes.length,
    };
  });
}

export async function seedDelayedMarketData(
  asOf = new Date('2026-05-25T14:30:00.000Z'),
  client: PrismaClient = prisma,
) {
  await seedInstrumentUniverse(client);
  return storeQuoteSnapshots(buildSeedProviderQuotes(asOf), client);
}

export async function ingestProviderQuotes(
  provider: QuoteProvider,
  symbols = INITIAL_MARKET_UNIVERSE.map((instrument) => instrument.symbol),
  client: PrismaClient = prisma,
) {
  await seedInstrumentUniverse(client);
  const quotes = await provider.getLatestQuotes(symbols);

  return storeQuoteSnapshots(quotes, client);
}

export async function getMarketUniverse(client: PrismaClient = prisma) {
  const instruments = await client.instrument.findMany({
    orderBy: { symbol: 'asc' },
    include: {
      quoteSnapshots: {
        orderBy: { asOf: 'desc' },
        take: 1,
      },
    },
  });

  return instruments.map((instrument) => ({
    exchange: instrument.exchange,
    latestQuote: instrument.quoteSnapshots[0]
      ? {
          askPrice: instrument.quoteSnapshots[0].askPrice?.toNumber() ?? null,
          asOf: instrument.quoteSnapshots[0].asOf,
          bidPrice: instrument.quoteSnapshots[0].bidPrice?.toNumber() ?? null,
          changeAmount: instrument.quoteSnapshots[0].changeAmount.toNumber(),
          changePercent: instrument.quoteSnapshots[0].changePercent.toNumber(),
          isHalted: instrument.quoteSnapshots[0].isHalted,
          lastPrice: instrument.quoteSnapshots[0].lastPrice.toNumber(),
          sourceDelayMinutes: instrument.quoteSnapshots[0].sourceDelayMinutes,
          sourceProvider: instrument.quoteSnapshots[0].sourceProvider,
          volume: instrument.quoteSnapshots[0].volume,
        }
      : null,
    name: instrument.name,
    symbol: instrument.symbol,
  }));
}
