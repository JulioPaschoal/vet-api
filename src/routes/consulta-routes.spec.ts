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

  it('deve recusar horário ocupado do veterinário', async () => {
    await prisma.consulta.create({
      data: {
        dataHora: new Date('2040-01-03T10:00:00-03:00'),
        motivo: 'Primeira consulta',
        petId,
        veterinarioId,
      },
    });

    const response = await request(app).post('/consultas').send({
      dataHora: '2040-01-03T10:15:00-03:00',
      motivo: 'Vacina anual',
      petId,
      veterinarioId,
    });

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toBe(
      'Veterinário já possui consulta neste horário',
    );
  });

  it('deve recusar a terceira consulta futura do pet', async () => {
    await prisma.consulta.create({
      data: {
        dataHora: new Date('2040-01-03T10:00:00-03:00'),
        motivo: 'Primeira consulta',
        petId,
        veterinarioId,
      },
    });
    await prisma.consulta.create({
      data: {
        dataHora: new Date('2040-01-04T10:00:00-03:00'),
        motivo: 'Segunda consulta',
        petId,
        veterinarioId,
      },
    });

    const response = await request(app).post('/consultas').send({
      dataHora: '2040-01-05T10:00:00-03:00',
      motivo: 'Vacina anual',
      petId,
      veterinarioId,
    });

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toBe('Pet já possui 2 consultas futuras');
  });
});
