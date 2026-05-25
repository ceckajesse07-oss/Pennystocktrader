import { readWorkerEnv } from '@pennystocktrader/config';

const env = readWorkerEnv(process.env);

console.info('Worker scaffold booted.');
console.info(`Redis target: ${env.REDIS_URL}`);

setInterval(() => {
  console.info(`Worker heartbeat ${new Date().toISOString()}`);
}, 60_000);
