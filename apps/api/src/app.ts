import Fastify, { type FastifyInstance } from 'fastify';
import {
  demoOverviewResponseSchema,
  healthResponseSchema,
} from '@pennystocktrader/contracts';
import { getDemoOverview } from '@pennystocktrader/db';

export interface BuildAppOptions {
  now?: () => Date;
  version?: string;
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({ logger: false });
  const now = options.now ?? (() => new Date());
  const version = options.version ?? 'v1';

  app.get('/api/v1/health', async () =>
    healthResponseSchema.parse({
      service: 'api',
      status: 'ok',
      timestamp: now().toISOString(),
      version,
    }),
  );

  app.get('/api/v1/demo/overview', async (_request, reply) => {
    const overview = await getDemoOverview();

    if (!overview) {
      return reply.code(404).send({
        error: 'Demo seed data has not been loaded yet.',
      });
    }

    return demoOverviewResponseSchema.parse(overview);
  });

  return app;
}
