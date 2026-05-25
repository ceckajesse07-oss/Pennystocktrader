import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';

const app = buildApp({
  now: () => new Date('2026-05-25T00:00:00.000Z'),
  version: 'v1',
});

afterAll(async () => {
  await app.close();
});

describe('GET /api/v1/health', () => {
  it('returns API health metadata', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: 'api',
      status: 'ok',
      timestamp: '2026-05-25T00:00:00.000Z',
      version: 'v1',
    });
  });
});
