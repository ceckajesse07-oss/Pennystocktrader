CREATE TYPE "LedgerEntryType" AS ENUM ('DEPOSIT', 'BUY_FILL', 'SELL_FILL', 'ADJUSTMENT', 'FEE');
CREATE TYPE "OrderSide" AS ENUM ('BUY', 'SELL');
CREATE TYPE "OrderType" AS ENUM ('MARKET', 'LIMIT');
CREATE TYPE "OrderStatus" AS ENUM ('OPEN', 'FILLED', 'CANCELLED');
CREATE TYPE "AlertConditionType" AS ENUM ('PRICE_ABOVE', 'PRICE_BELOW', 'VOLUME_ABOVE', 'NEWS_KEYWORD');
CREATE TYPE "AutomationConditionType" AS ENUM ('PRICE_ABOVE', 'PRICE_BELOW', 'PERCENT_CHANGE_ABOVE', 'PERCENT_CHANGE_BELOW');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Wallet" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "startingBalance" NUMERIC(18,4) NOT NULL,
  "cashBalance" NUMERIC(18,4) NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Wallet_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LedgerEntry" (
  "id" TEXT NOT NULL,
  "walletId" TEXT NOT NULL,
  "orderId" TEXT,
  "type" "LedgerEntryType" NOT NULL,
  "amount" NUMERIC(18,4) NOT NULL,
  "balanceAfter" NUMERIC(18,4) NOT NULL,
  "description" TEXT,
  "occurredAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LedgerEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Holding" (
  "id" TEXT NOT NULL,
  "walletId" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "quantity" NUMERIC(18,4) NOT NULL,
  "averageCost" NUMERIC(18,4) NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Holding_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Watchlist" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Watchlist_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WatchlistItem" (
  "id" TEXT NOT NULL,
  "watchlistId" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "notes" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WatchlistItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Order" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "walletId" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "side" "OrderSide" NOT NULL,
  "type" "OrderType" NOT NULL,
  "status" "OrderStatus" NOT NULL,
  "quantity" NUMERIC(18,4) NOT NULL,
  "limitPrice" NUMERIC(18,4),
  "totalFilledQuantity" NUMERIC(18,4) NOT NULL DEFAULT 0,
  "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "filledAt" TIMESTAMPTZ,
  "notes" TEXT,
  CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TradeExecution" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "walletId" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "quantity" NUMERIC(18,4) NOT NULL,
  "price" NUMERIC(18,4) NOT NULL,
  "fee" NUMERIC(18,4) NOT NULL DEFAULT 0,
  "executedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TradeExecution_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Alert" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "conditionType" "AlertConditionType" NOT NULL,
  "threshold" NUMERIC(18,4),
  "keyword" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "triggeredAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Alert_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AutomationRule" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "walletId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "symbol" TEXT,
  "side" "OrderSide",
  "conditionType" "AutomationConditionType" NOT NULL,
  "threshold" NUMERIC(18,4) NOT NULL,
  "notionalValue" NUMERIC(18,4),
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "lastEvaluatedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AutomationRule_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "QuoteSnapshot" (
  "id" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "lastPrice" NUMERIC(18,4) NOT NULL,
  "changeAmount" NUMERIC(18,4) NOT NULL,
  "changePercent" NUMERIC(18,4) NOT NULL,
  "volume" INTEGER NOT NULL,
  "source" TEXT NOT NULL,
  "asOf" TIMESTAMPTZ NOT NULL,
  CONSTRAINT "QuoteSnapshot_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "NewsItem" (
  "id" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "headline" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "sentiment" TEXT,
  "publishedAt" TIMESTAMPTZ NOT NULL,
  CONSTRAINT "NewsItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Wallet_userId_key" ON "Wallet"("userId");
CREATE INDEX "LedgerEntry_walletId_occurredAt_idx" ON "LedgerEntry"("walletId", "occurredAt");
CREATE UNIQUE INDEX "Holding_walletId_symbol_key" ON "Holding"("walletId", "symbol");
CREATE UNIQUE INDEX "Watchlist_userId_name_key" ON "Watchlist"("userId", "name");
CREATE UNIQUE INDEX "WatchlistItem_watchlistId_symbol_key" ON "WatchlistItem"("watchlistId", "symbol");
CREATE INDEX "Order_walletId_status_idx" ON "Order"("walletId", "status");
CREATE INDEX "TradeExecution_walletId_executedAt_idx" ON "TradeExecution"("walletId", "executedAt");
CREATE INDEX "Alert_userId_isActive_idx" ON "Alert"("userId", "isActive");
CREATE INDEX "AutomationRule_walletId_isActive_idx" ON "AutomationRule"("walletId", "isActive");
CREATE UNIQUE INDEX "QuoteSnapshot_symbol_asOf_key" ON "QuoteSnapshot"("symbol", "asOf");
CREATE UNIQUE INDEX "NewsItem_url_key" ON "NewsItem"("url");

ALTER TABLE "Wallet" ADD CONSTRAINT "Wallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LedgerEntry" ADD CONSTRAINT "LedgerEntry_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LedgerEntry" ADD CONSTRAINT "LedgerEntry_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Holding" ADD CONSTRAINT "Holding_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Watchlist" ADD CONSTRAINT "Watchlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WatchlistItem" ADD CONSTRAINT "WatchlistItem_watchlistId_fkey" FOREIGN KEY ("watchlistId") REFERENCES "Watchlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TradeExecution" ADD CONSTRAINT "TradeExecution_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TradeExecution" ADD CONSTRAINT "TradeExecution_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AutomationRule" ADD CONSTRAINT "AutomationRule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AutomationRule" ADD CONSTRAINT "AutomationRule_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
