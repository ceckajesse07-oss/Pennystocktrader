import { describe, expect, it } from 'vitest';
import { applyExecutionToHolding, summarizeWallet } from './trading.js';

describe('applyExecutionToHolding', () => {
  it('recomputes average cost after a buy', () => {
    const next = applyExecutionToHolding(
      { averageCost: 2, quantity: 10 },
      { price: 4, quantity: 5, side: 'buy' },
    );

    expect(next).toEqual({
      averageCost: 2.6667,
      quantity: 15,
      realizedPnl: 0,
    });
  });

  it('computes realized pnl after a sell', () => {
    const next = applyExecutionToHolding(
      { averageCost: 4, quantity: 25 },
      { price: 5.5, quantity: 10, side: 'sell' },
    );

    expect(next).toEqual({
      averageCost: 4,
      quantity: 15,
      realizedPnl: 15,
    });
  });
});

describe('summarizeWallet', () => {
  it('aggregates wallet values from holdings and cash', () => {
    const summary = summarizeWallet({
      cashBalance: 900,
      holdings: [
        { averageCost: 4, lastPrice: 4.25, quantity: 25, symbol: 'SNDL' },
        { averageCost: 1.5, lastPrice: 1.25, quantity: 50, symbol: 'CTRM' },
      ],
    });

    expect(summary).toEqual({
      cashBalance: 900,
      equity: 1068.75,
      investedCapital: 175,
      marketValue: 168.75,
      positions: 2,
      unrealizedPnl: -6.25,
    });
  });
});
