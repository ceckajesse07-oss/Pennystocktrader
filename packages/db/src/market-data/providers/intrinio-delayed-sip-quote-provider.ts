import type { ProviderQuoteSnapshot, QuoteProvider } from '../provider.js';

interface FetchResponse {
  ask_price?: number | null;
  bid_price?: number | null;
  eod_close_price?: number | null;
  last_price?: number | null;
  market_volume?: number | null;
  normal_market_hours_last_price?: number | null;
  source?: string | null;
  updated_on?: string | null;
}

interface IntrinioDelayedSipQuoteProviderOptions {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class IntrinioDelayedSipQuoteProvider implements QuoteProvider {
  readonly delayMinutes = 15;
  readonly providerId = 'intrinio-delayed-sip';
  readonly #apiKey: string;
  readonly #baseUrl: string;
  readonly #fetchImpl: typeof fetch;

  constructor(options: IntrinioDelayedSipQuoteProviderOptions) {
    this.#apiKey = options.apiKey;
    this.#baseUrl = options.baseUrl ?? 'https://api-v2.intrinio.com';
    this.#fetchImpl = options.fetchImpl ?? fetch;
  }

  async getLatestQuotes(symbols: string[]) {
    const results = await Promise.all(
      symbols.map(async (symbol) => {
        const url = new URL(
          `/securities/${encodeURIComponent(symbol)}/prices/realtime`,
          this.#baseUrl,
        );
        url.searchParams.set('api_key', this.#apiKey);
        url.searchParams.set('source', 'delayed_sip');

        const response = await this.#fetchImpl(url, {
          headers: {
            accept: 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(
            `Intrinio delayed SIP quote request failed for ${symbol}: ${response.status}`,
          );
        }

        const payload = (await response.json()) as FetchResponse;
        const lastPrice =
          payload.normal_market_hours_last_price ?? payload.last_price;

        if (
          lastPrice === null ||
          lastPrice === undefined ||
          !payload.updated_on
        ) {
          throw new Error(
            `Intrinio response missing required fields for ${symbol}.`,
          );
        }

        const previousClose = payload.eod_close_price ?? lastPrice;
        const changeAmount = Number((lastPrice - previousClose).toFixed(4));
        const changePercent = Number(
          (((lastPrice - previousClose) / previousClose) * 100).toFixed(4),
        );

        return {
          askPrice: payload.ask_price ?? null,
          asOf: new Date(payload.updated_on),
          bidPrice: payload.bid_price ?? null,
          changeAmount,
          changePercent,
          lastPrice,
          sourceDelayMinutes: this.delayMinutes,
          sourceProvider: payload.source ?? this.providerId,
          symbol,
          volume: payload.market_volume ?? 0,
        } satisfies ProviderQuoteSnapshot;
      }),
    );

    return results;
  }
}
