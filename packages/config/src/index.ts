import { z } from 'zod';

const sharedSchema = z.object({
  DATABASE_URL: z.string().min(1),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  REDIS_URL: z.string().url(),
});

const apiSchema = sharedSchema.extend({
  API_VERSION: z.string().default('v1'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
});

const workerSchema = sharedSchema;

export type ApiEnv = z.infer<typeof apiSchema>;
export type WorkerEnv = z.infer<typeof workerSchema>;

export function readApiEnv(source: NodeJS.ProcessEnv): ApiEnv {
  return apiSchema.parse(source);
}

export function readWorkerEnv(source: NodeJS.ProcessEnv): WorkerEnv {
  return workerSchema.parse(source);
}
