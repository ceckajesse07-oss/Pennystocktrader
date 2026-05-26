export interface ProviderQuoteSnapshot {
  askPrice: number | null;
  asOf: Date;
  bidPrice: number | null;
  changeAmount: number;
  changePercent: number;
  isHalted?: boolean;
  lastPrice: number;
  sourceDelayMinutes: number;
  sourceProvider: string;
  symbol: string;
  volume: number;
}

export interface QuoteProvider {
  readonly delayMinutes: number;
  readonly providerId: string;

  getLatestQuotes(symbols: string[]): Promise<ProviderQuoteSnapshot[]>;
}
