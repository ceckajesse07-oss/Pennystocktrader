export interface HoldingPosition {
  averageCost: number;
  quantity: number;
}

export interface ExecutionInput {
  price: number;
  quantity: number;
  side: 'buy' | 'sell';
}

export interface WalletHoldingSnapshot extends HoldingPosition {
  lastPrice: number;
  symbol: string;
}

export function applyExecutionToHolding(
  current: HoldingPosition,
  execution: ExecutionInput,
) {
  if (execution.quantity <= 0 || execution.price <= 0) {
    throw new Error('Execution price and quantity must be positive.');
  }

  if (execution.side === 'buy') {
    const quantity = current.quantity + execution.quantity;
    const totalCost =
      current.quantity * current.averageCost +
      execution.quantity * execution.price;

    return {
      averageCost: Number((totalCost / quantity).toFixed(4)),
      quantity: Number(quantity.toFixed(4)),
      realizedPnl: 0,
    };
  }

  if (execution.quantity > current.quantity) {
    throw new Error('Cannot sell more shares than are held.');
  }

  const quantity = current.quantity - execution.quantity;
  const realizedPnl =
    (execution.price - current.averageCost) * execution.quantity;

  return {
    averageCost: quantity === 0 ? 0 : current.averageCost,
    quantity: Number(quantity.toFixed(4)),
    realizedPnl: Number(realizedPnl.toFixed(4)),
  };
}

export function summarizeWallet(input: {
  cashBalance: number;
  holdings: WalletHoldingSnapshot[];
}) {
  const investedCapital = input.holdings.reduce(
    (total, holding) => total + holding.quantity * holding.averageCost,
    0,
  );
  const marketValue = input.holdings.reduce(
    (total, holding) => total + holding.quantity * holding.lastPrice,
    0,
  );
  const unrealizedPnl = marketValue - investedCapital;
  const equity = input.cashBalance + marketValue;

  return {
    cashBalance: Number(input.cashBalance.toFixed(2)),
    equity: Number(equity.toFixed(2)),
    investedCapital: Number(investedCapital.toFixed(2)),
    marketValue: Number(marketValue.toFixed(2)),
    positions: input.holdings.length,
    unrealizedPnl: Number(unrealizedPnl.toFixed(2)),
  };
}
