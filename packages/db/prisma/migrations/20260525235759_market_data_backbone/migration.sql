-- CreateEnum
CREATE TYPE "InstrumentExchange" AS ENUM ('AMEX', 'NASDAQ', 'NYSE');

-- AlterTable
ALTER TABLE "Alert" ALTER COLUMN "triggeredAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "AutomationRule" ALTER COLUMN "lastEvaluatedAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Holding" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "LedgerEntry" ALTER COLUMN "occurredAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "NewsItem" ALTER COLUMN "publishedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "submittedAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "filledAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "QuoteSnapshot" ALTER COLUMN "asOf" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "TradeExecution" ALTER COLUMN "executedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Wallet" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Watchlist" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WatchlistItem" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3);

-- CreateTable
CREATE TABLE "instruments" (
    "id" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "exchange" "InstrumentExchange" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "instruments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instrument_quote_snapshots" (
    "id" TEXT NOT NULL,
    "instrumentId" TEXT NOT NULL,
    "bidPrice" DECIMAL(18,4),
    "askPrice" DECIMAL(18,4),
    "lastPrice" DECIMAL(18,4) NOT NULL,
    "changeAmount" DECIMAL(18,4) NOT NULL,
    "changePercent" DECIMAL(18,4) NOT NULL,
    "volume" INTEGER NOT NULL,
    "sourceProvider" TEXT NOT NULL,
    "sourceDelayMinutes" INTEGER NOT NULL,
    "isHalted" BOOLEAN NOT NULL DEFAULT false,
    "asOf" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "instrument_quote_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instrument_bars_1m" (
    "id" TEXT NOT NULL,
    "instrumentId" TEXT NOT NULL,
    "bucketStart" TIMESTAMP(3) NOT NULL,
    "openPrice" DECIMAL(18,4) NOT NULL,
    "highPrice" DECIMAL(18,4) NOT NULL,
    "lowPrice" DECIMAL(18,4) NOT NULL,
    "closePrice" DECIMAL(18,4) NOT NULL,
    "volume" INTEGER NOT NULL,
    "quoteCount" INTEGER NOT NULL DEFAULT 1,
    "sourceProvider" TEXT NOT NULL,
    "sourceDelayMinutes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "instrument_bars_1m_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "instruments_symbol_key" ON "instruments"("symbol");

-- CreateIndex
CREATE INDEX "instrument_quote_snapshots_instrumentId_asOf_idx" ON "instrument_quote_snapshots"("instrumentId", "asOf");

-- CreateIndex
CREATE UNIQUE INDEX "instrument_quote_snapshots_instrumentId_asOf_key" ON "instrument_quote_snapshots"("instrumentId", "asOf");

-- CreateIndex
CREATE INDEX "instrument_bars_1m_instrumentId_bucketStart_idx" ON "instrument_bars_1m"("instrumentId", "bucketStart");

-- CreateIndex
CREATE UNIQUE INDEX "instrument_bars_1m_instrumentId_bucketStart_key" ON "instrument_bars_1m"("instrumentId", "bucketStart");

-- AddForeignKey
ALTER TABLE "instrument_quote_snapshots" ADD CONSTRAINT "instrument_quote_snapshots_instrumentId_fkey" FOREIGN KEY ("instrumentId") REFERENCES "instruments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "instrument_bars_1m" ADD CONSTRAINT "instrument_bars_1m_instrumentId_fkey" FOREIGN KEY ("instrumentId") REFERENCES "instruments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
