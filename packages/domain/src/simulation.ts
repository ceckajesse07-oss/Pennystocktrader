import { getRegularMarketSession } from './market-hours.js';

export type SimulatedOrderSide = 'buy' | 'sell';

export interface SimulationQuoteSnapshot {
  askPrice?: number | null;
  asOf: Date;
  bidPrice?: number | null;
  isHalted?: boolean;
  lastPrice: number;
  symbol: string;
}

export interface MarketOrderSimulationConfig {
  allowQueueForOpen: boolean;
  maxQuoteAgeMs: number;
  maxSpreadPercent: number;
  slippageBps: number;
}

export interface SimulateMarketOrderInput {
  config?: Partial<MarketOrderSimulationConfig>;
  quantity: number;
  quote: SimulationQuoteSnapshot;
  side: SimulatedOrderSide;
  submittedAt?: Date;
}

export type MarketOrderSimulationResult =
  | {
      executedAt: Date;
      fillPrice: number;
      referencePrice: number;
      slippageAmount: number;
      status: 'filled';
      usedPriceSource: 'ask' | 'bid' | 'last';
    }
  | {
      queuedForAt: Date;
      queuedUntil: Date;
      status: 'queued_for_open';
    }
  | {
      reason:
        | 'halted'
        | 'invalid_spread'
        | 'market_closed'
        | 'missing_price'
        | 'stale_quote';
      status: 'rejected';
    };

export const DEFAULT_MARKET_ORDER_SIMULATION_CONFIG: MarketOrderSimulationConfig =
  {
    allowQueueForOpen: true,
    maxQuoteAgeMs: 20 * 60 * 1000,
    maxSpreadPercent: 5,
    slippageBps: 10,
  };

function roundPrice(value: number) {
  return Number(value.toFixed(4));
}

export function simulateMarketOrder(
  input: SimulateMarketOrderInput,
): MarketOrderSimulationResult {
  if (input.quantity <= 0) {
    throw new Error('Market order quantity must be positive.');
  }

  const submittedAt = input.submittedAt ?? new Date();
  const config = {
    ...DEFAULT_MARKET_ORDER_SIMULATION_CONFIG,
    ...input.config,
  };
  const marketSession = getRegularMarketSession(submittedAt);

  if (!marketSession.isOpen) {
    if (config.allowQueueForOpen) {
      return {
        queuedForAt: submittedAt,
        queuedUntil: marketSession.nextOpenAt,
        status: 'queued_for_open',
      };
    }

    return {
      reason: 'market_closed',
      status: 'rejected',
    };
  }

  if (input.quote.isHalted) {
    return {
      reason: 'halted',
      status: 'rejected',
    };
  }

  if (
    submittedAt.getTime() - input.quote.asOf.getTime() >
    config.maxQuoteAgeMs
  ) {
    return {
      reason: 'stale_quote',
      status: 'rejected',
    };
  }

  if (
    input.quote.bidPrice !== null &&
    input.quote.bidPrice !== undefined &&
    input.quote.askPrice !== null &&
    input.quote.askPrice !== undefined
  ) {
    if (input.quote.askPrice < input.quote.bidPrice) {
      return {
        reason: 'invalid_spread',
        status: 'rejected',
      };
    }

    const spreadPercent =
      ((input.quote.askPrice - input.quote.bidPrice) / input.quote.bidPrice) *
      100;

    if (spreadPercent > config.maxSpreadPercent) {
      return {
        reason: 'invalid_spread',
        status: 'rejected',
      };
    }
  }

  const referencePrice =
    input.side === 'buy'
      ? (input.quote.askPrice ?? input.quote.lastPrice)
      : (input.quote.bidPrice ?? input.quote.lastPrice);
  const usedPriceSource =
    input.side === 'buy'
      ? input.quote.askPrice !== null && input.quote.askPrice !== undefined
        ? 'ask'
        : 'last'
      : input.quote.bidPrice !== null && input.quote.bidPrice !== undefined
        ? 'bid'
        : 'last';

  if (referencePrice <= 0) {
    return {
      reason: 'missing_price',
      status: 'rejected',
    };
  }

  const slippageMultiplier = config.slippageBps / 10_000;
  const fillPrice =
    input.side === 'buy'
      ? referencePrice * (1 + slippageMultiplier)
      : referencePrice * (1 - slippageMultiplier);

  return {
    executedAt: submittedAt,
    fillPrice: roundPrice(fillPrice),
    referencePrice: roundPrice(referencePrice),
    slippageAmount: roundPrice(Math.abs(fillPrice - referencePrice)),
    status: 'filled',
    usedPriceSource,
  };
}
