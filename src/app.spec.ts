import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { app } from './app';

describe('app', () => {
  it('deve respoder 200 no /health', async () => {
    const response = await request(app).get('/health');

    expect(response.statusCode).toEqual(200);
  });

  it('deve começar com o banco de testes vazio', async () => {
    const response = await request(app).get('/tutores');

    expect(response.statusCode).toEqual(200);
    expect(response.body.total).toBe(0);
  });
});
