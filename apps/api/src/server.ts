import { readApiEnv } from '@pennystocktrader/config';
import { buildApp } from './app.js';

const env = readApiEnv(process.env);
const app = buildApp({ version: env.API_VERSION });

try {
  await app.listen({ host: env.HOST, port: env.PORT });
  console.info(`API listening on http://${env.HOST}:${env.PORT}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
