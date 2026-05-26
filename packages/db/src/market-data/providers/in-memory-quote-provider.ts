import type { ProviderQuoteSnapshot, QuoteProvider } from '../provider.js';

export class InMemoryQuoteProvider implements QuoteProvider {
  readonly delayMinutes: number;
  readonly providerId: string;
  readonly #quotesBySymbol: Map<string, ProviderQuoteSnapshot>;

  constructor(
    providerId: string,
    delayMinutes: number,
    quotes: ProviderQuoteSnapshot[],
  ) {
    this.providerId = providerId;
    this.delayMinutes = delayMinutes;
    this.#quotesBySymbol = new Map(
      quotes.map((quote) => [quote.symbol, quote]),
    );
  }

  async getLatestQuotes(symbols: string[]) {
    return symbols.flatMap((symbol) => {
      const quote = this.#quotesBySymbol.get(symbol);
      return quote ? [quote] : [];
    });
  }
}
