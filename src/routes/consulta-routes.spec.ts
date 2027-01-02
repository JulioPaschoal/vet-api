import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { app } from '@/app';
import { prisma } from '@/database/prisma';
import { limparBanco } from '@/tests/limpar-banco';

describe('POST /consultas', () => {
  let petId: string;
  let veterinarioId: string;

  // roda antes de cada teste
  beforeEach(async () => {
    await limparBanco();

    const tutor = await prisma.tutor.create({
      data: { nome: 'Ana', email: 'ana@teste.com', telefone: '11999999999' },
    });
    const pet = await prisma.pet.create({
      data: { nome: 'Rex', especie: 'CACHORRO', tutorId: tutor.id },
    });
    const veterinario = await prisma.veterinario.create({
      data: { nome: 'Carlos', crmv: 'SP-12345' },
    });

    petId = pet.id;
    veterinarioId = veterinario.id;
  });

  // roda uma vez, no final
  afterAll(async () => {
    await limparBanco();
  });

  it('deve marcar uma consulta', async () => {
    const response = await request(app).post('/consultas').send({
      dataHora: '2040-01-03T10:00:00-03:00',
      motivo: 'Vacina anual',
      petId,
      veterinarioId,
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe('AGENDADA');
  });
  it('deve recusar consulta no sábado', async () => {
    const response = await request(app).post('/consultas').send({
      dataHora: '2040-01-07T10:00:00-03:00',
      motivo: 'Vacina anual',
      petId,
      veterinarioId,
    });

    expect(response.statusCode).toBe(400);
  });
});
