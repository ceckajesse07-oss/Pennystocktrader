import { z } from 'zod';

export const holdingSchema = z.object({
  averageCost: z.number(),
  lastPrice: z.number(),
  marketValue: z.number(),
  quantity: z.number(),
  symbol: z.string(),
  unrealizedPnl: z.number(),
});

export const demoOverviewResponseSchema = z.object({
  alertsCount: z.number().int().nonnegative(),
  automationRulesCount: z.number().int().nonnegative(),
  marketData: z.object({
    providerSources: z.array(z.string()),
    supportedUniverseCount: z.number().int().nonnegative(),
  }),
  user: z.object({
    displayName: z.string(),
    email: z.string().email(),
  }),
  wallet: z.object({
    cashBalance: z.number(),
    equity: z.number(),
    holdings: z.array(holdingSchema),
    investedCapital: z.number(),
    marketValue: z.number(),
    name: z.string(),
    positions: z.number().int().nonnegative(),
    startingBalance: z.number(),
    unrealizedPnl: z.number(),
  }),
  watchlists: z.array(
    z.object({
      items: z.array(z.string()),
      name: z.string(),
    }),
  ),
});

export type DemoOverviewResponse = z.infer<typeof demoOverviewResponseSchema>;
