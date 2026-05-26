export type InstrumentExchange = 'AMEX' | 'NASDAQ' | 'NYSE';

export interface InitialUniverseInstrument {
  exchange: InstrumentExchange;
  name: string;
  symbol: string;
}

export interface SeedQuoteInput {
  askPrice: string;
  asOf: Date;
  bidPrice: string;
  changeAmount: string;
  changePercent: string;
  lastPrice: string;
  sourceDelayMinutes: number;
  sourceProvider: string;
  symbol: string;
  volume: number;
}

export interface SeedProviderQuoteInput {
  askPrice: number;
  asOf: Date;
  bidPrice: number;
  changeAmount: number;
  changePercent: number;
  lastPrice: number;
  sourceDelayMinutes: number;
  sourceProvider: string;
  symbol: string;
  volume: number;
}

export const INITIAL_UNIVERSE_DELAY_MINUTES = 15;
export const SEED_MARKET_DATA_PROVIDER = 'seed-delayed-sip';

export const INITIAL_MARKET_UNIVERSE: InitialUniverseInstrument[] = [
  { exchange: 'NASDAQ', name: 'Sundial Growers', symbol: 'SNDL' },
  { exchange: 'NASDAQ', name: 'Castor Maritime', symbol: 'CTRM' },
  { exchange: 'AMEX', name: 'Genius Group', symbol: 'GNS' },
  { exchange: 'NASDAQ', name: 'Aterian', symbol: 'ATER' },
  { exchange: 'NASDAQ', name: 'Canoo', symbol: 'GOEV' },
  { exchange: 'NASDAQ', name: 'Nikola', symbol: 'NKLA' },
  { exchange: 'NASDAQ', name: 'Opendoor Technologies', symbol: 'OPEN' },
  { exchange: 'NYSE', name: 'BigBear.ai', symbol: 'BBAI' },
  { exchange: 'NASDAQ', name: 'TeraWulf', symbol: 'WULF' },
  { exchange: 'NYSE', name: 'Transocean', symbol: 'RIG' },
  { exchange: 'NASDAQ', name: 'Velo3D', symbol: 'VLD' },
  { exchange: 'NASDAQ', name: 'Maxeon Solar', symbol: 'MAXN' },
  { exchange: 'NASDAQ', name: 'American Battery Technology', symbol: 'ABAT' },
  { exchange: 'NASDAQ', name: 'Clene', symbol: 'CLNN' },
  { exchange: 'NASDAQ', name: 'OncoCyte', symbol: 'OCX' },
  { exchange: 'NYSE', name: 'SES AI', symbol: 'SES' },
  { exchange: 'AMEX', name: 'Denison Mines', symbol: 'DNN' },
  { exchange: 'AMEX', name: 'Uranium Energy', symbol: 'UEC' },
  { exchange: 'NASDAQ', name: 'Cybin', symbol: 'CYBN' },
  { exchange: 'NASDAQ', name: 'Tilray Brands', symbol: 'TLRY' },
  { exchange: 'NASDAQ', name: 'Plug Power', symbol: 'PLUG' },
  { exchange: 'AMEX', name: 'Senseonics', symbol: 'SENS' },
  { exchange: 'NASDAQ', name: 'Aethlon Medical', symbol: 'AEMD' },
  { exchange: 'NASDAQ', name: 'Aqua Metals', symbol: 'AQMS' },
  { exchange: 'NASDAQ', name: 'Electra Battery Materials', symbol: 'ELBM' },
  { exchange: 'NASDAQ', name: 'Globalstar', symbol: 'GSAT' },
  { exchange: 'NYSE', name: 'Joby Aviation', symbol: 'JOBY' },
  { exchange: 'NASDAQ', name: 'Kaival Brands', symbol: 'KAVL' },
  { exchange: 'NASDAQ', name: 'Lantern Pharma', symbol: 'LTRN' },
  { exchange: 'NASDAQ', name: 'Momentus', symbol: 'MNTS' },
  { exchange: 'NASDAQ', name: 'Ocugen', symbol: 'OCGN' },
  { exchange: 'NYSE', name: 'Ocean Power Technologies', symbol: 'OPTT' },
  { exchange: 'NASDAQ', name: 'Rani Therapeutics', symbol: 'RANI' },
  { exchange: 'NASDAQ', name: 'Redwire', symbol: 'RDW' },
  { exchange: 'NASDAQ', name: 'Rekor Systems', symbol: 'REKR' },
  { exchange: 'NASDAQ', name: 'Rigel Pharmaceuticals', symbol: 'RIGL' },
  { exchange: 'NASDAQ', name: 'SAB Biotherapeutics', symbol: 'SABS' },
  { exchange: 'NASDAQ', name: 'SoundHound AI', symbol: 'SOUN' },
  { exchange: 'NYSE', name: 'Spire Global', symbol: 'SPIR' },
  { exchange: 'NASDAQ', name: 'Talkspace', symbol: 'TALK' },
  { exchange: 'AMEX', name: 'Tellurian', symbol: 'TELL' },
  { exchange: 'NASDAQ', name: 'VYNE Therapeutics', symbol: 'VYNE' },
  { exchange: 'NASDAQ', name: 'Xeris Biopharma', symbol: 'XERS' },
  { exchange: 'NASDAQ', name: 'ZyVersa Therapeutics', symbol: 'ZVSA' },
  { exchange: 'NASDAQ', name: 'Bitcoin Depot', symbol: 'BTM' },
  { exchange: 'NYSE', name: 'Bragg Gaming', symbol: 'BRAG' },
  { exchange: 'NASDAQ', name: 'Beamr Imaging', symbol: 'BMR' },
  { exchange: 'NASDAQ', name: 'Bakkt Holdings', symbol: 'BKKT' },
  { exchange: 'NASDAQ', name: 'Aurora Cannabis', symbol: 'ACB' },
  { exchange: 'NASDAQ', name: 'Context Therapeutics', symbol: 'CNTX' },
  { exchange: 'NASDAQ', name: 'Compass Therapeutics', symbol: 'CMPX' },
  { exchange: 'AMEX', name: 'Coeptis Therapeutics', symbol: 'COEP' },
  { exchange: 'NASDAQ', name: 'Exela Technologies', symbol: 'XELA' },
  { exchange: 'NYSE', name: 'Faraday Future', symbol: 'FFAI' },
  { exchange: 'NASDAQ', name: 'Guardforce AI', symbol: 'GFAI' },
  { exchange: 'NASDAQ', name: 'High Tide', symbol: 'HITI' },
  { exchange: 'NASDAQ', name: 'LiveOne', symbol: 'LVO' },
  { exchange: 'NASDAQ', name: 'Marpai', symbol: 'MRAI' },
  { exchange: 'NASDAQ', name: 'Nuvve Holding', symbol: 'NVVE' },
  { exchange: 'NASDAQ', name: 'P3 Health Partners', symbol: 'PIII' },
];

const seedQuoteOverrides = new Map([
  [
    'SNDL',
    {
      askPrice: '4.2700',
      bidPrice: '4.2300',
      changeAmount: '0.2500',
      changePercent: '6.2500',
      lastPrice: '4.2500',
      volume: 8_200_000,
    },
  ],
  [
    'CTRM',
    {
      askPrice: '1.2700',
      bidPrice: '1.2300',
      changeAmount: '-0.0500',
      changePercent: '-3.8462',
      lastPrice: '1.2500',
      volume: 1_950_000,
    },
  ],
  [
    'GNS',
    {
      askPrice: '2.1800',
      bidPrice: '2.1200',
      changeAmount: '0.0800',
      changePercent: '3.7736',
      lastPrice: '2.1500',
      volume: 1_480_000,
    },
  ],
]);

function formatDecimal(value: number) {
  return value.toFixed(4);
}

function buildSeedQuote(
  symbol: string,
  index: number,
  asOf: Date,
): SeedQuoteInput {
  const override = seedQuoteOverrides.get(symbol);

  if (override) {
    return {
      ...override,
      asOf,
      sourceDelayMinutes: INITIAL_UNIVERSE_DELAY_MINUTES,
      sourceProvider: SEED_MARKET_DATA_PROVIDER,
      symbol,
    };
  }

  const lastPrice = Number((0.62 + index * 0.071).toFixed(4));
  const spread = 0.02 + (index % 4) * 0.005;
  const bidPrice = Number((lastPrice - spread / 2).toFixed(4));
  const askPrice = Number((lastPrice + spread / 2).toFixed(4));
  const changeAmount = Number((((index % 7) - 3) * 0.018).toFixed(4));
  const previousClose = lastPrice - changeAmount;
  const changePercent = Number(
    ((changeAmount / previousClose) * 100).toFixed(4),
  );

  return {
    askPrice: formatDecimal(askPrice),
    asOf,
    bidPrice: formatDecimal(bidPrice),
    changeAmount: formatDecimal(changeAmount),
    changePercent: formatDecimal(changePercent),
    lastPrice: formatDecimal(lastPrice),
    sourceDelayMinutes: INITIAL_UNIVERSE_DELAY_MINUTES,
    sourceProvider: SEED_MARKET_DATA_PROVIDER,
    symbol,
    volume: 350_000 + index * 42_500,
  };
}

export function buildSeedUniverseQuotes(asOf: Date) {
  return INITIAL_MARKET_UNIVERSE.map((instrument, index) =>
    buildSeedQuote(instrument.symbol, index, asOf),
  );
}

export function buildSeedProviderQuotes(asOf: Date): SeedProviderQuoteInput[] {
  return buildSeedUniverseQuotes(asOf).map((quote) => ({
    askPrice: Number.parseFloat(quote.askPrice),
    asOf: quote.asOf,
    bidPrice: Number.parseFloat(quote.bidPrice),
    changeAmount: Number.parseFloat(quote.changeAmount),
    changePercent: Number.parseFloat(quote.changePercent),
    lastPrice: Number.parseFloat(quote.lastPrice),
    sourceDelayMinutes: quote.sourceDelayMinutes,
    sourceProvider: quote.sourceProvider,
    symbol: quote.symbol,
    volume: quote.volume,
  }));
}
