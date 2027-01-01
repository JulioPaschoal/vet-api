import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';
import { dentroDoHorario } from '@/utils/horario-atendimento';
import { paginationSchema } from '@/utils/pagination';

const bodySchema = z.object({
  dataHora: z.coerce
    .date()
    .refine((data) => data > new Date(), 'Consulta deve ser no futuro'),
  motivo: z.string().min(3, 'Motivo deve ter no mínimo 3 caracteres'),
  petId: z.uuid('Pet inválido'),
  veterinarioId: z.uuid('Veterinário inválido'),
});

const filtrosSchema = z.object({
  status: z.enum(['AGENDADA', 'CANCELADA', 'CONCLUIDA']).optional(),
  veterinarioId: z.uuid('Veterinário inválido').optional(),
  petId: z.uuid('Pet inválido').optional(),
});

class ConsultaController {
  async index(req: Request, res: Response) {
    const { page, perPage } = paginationSchema.parse(req.query);
    const { status, veterinarioId, petId } = filtrosSchema.parse(req.query);

    const where = {
      ...(status && { status }),
      ...(veterinarioId && { veterinarioId }),
      ...(petId && { petId }),
    };

    const consultas = await prisma.consulta.findMany({
      where,
      include: { pet: true, veterinario: true },
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: [{ dataHora: 'asc' }, { id: 'asc' }],
    });
    const total = await prisma.consulta.count({ where });

    return res.json({ data: consultas, page, perPage, total });
  }

  async create(req: Request, res: Response) {
    const { dataHora, motivo, petId, veterinarioId } = bodySchema.parse(
      req.body ?? {},
    );

    if (!dentroDoHorario(dataHora)) {
      throw new AppError('Atendimento de segunda a sexta, das 8h às 18h', 400);
    }

    const pet = await prisma.pet.findUnique({
      where: { id: petId },
    });
    if (!pet) {
      throw new AppError('Pet não encontrado', 404);
    }

    const vetExist = await prisma.veterinario.findUnique({
      where: { id: veterinarioId },
    });
    if (!vetExist) {
      throw new AppError('Veterinário não encontrado', 404);
    }
    const trintaMinutos = 30 * 60 * 1000;
    const inicio = new Date(dataHora.getTime() - trintaMinutos);
    const fim = new Date(dataHora.getTime() + trintaMinutos);
    const conflito = await prisma.consulta.findFirst({
      where: {
        veterinarioId,
        status: 'AGENDADA',
        dataHora: { gt: inicio, lt: fim },
      },
    });
    if (conflito) {
      throw new AppError('Veterinário já possui consulta neste horário', 409);
    }
    const consultasFuturas = await prisma.consulta.count({
      where: {
        petId, // só deste pet
        status: 'AGENDADA', // cancelada não conta
        dataHora: { gt: new Date() }, // de agora em diante
      },
    });
    if (consultasFuturas >= 2) {
      throw new AppError('Pet já possui 2 consultas futuras', 409);
    }
    const consulta = await prisma.consulta.create({
      data: {
        dataHora,
        motivo,
        petId,
        veterinarioId,
      },
    });
    return res.status(201).json(consulta);
  }

  async cancelar(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;

    const consulta = await prisma.consulta.findUnique({
      where: { id },
    });
    if (!consulta) {
      throw new AppError('Consulta não encontrada', 404);
    }

    const umDia = 24 * 60 * 60 * 1000;

    if (consulta.status !== 'AGENDADA') {
      throw new AppError('Só é possível cancelar consultas agendadas', 409);
    }
    if (consulta.dataHora.getTime() - Date.now() < umDia) {
      throw new AppError('Cancelamento exige 24 horas de antecedência', 409);
    }

    const consultaCancelada = await prisma.consulta.update({
      where: { id },
      data: { status: 'CANCELADA' },
    });
    return res.json(consultaCancelada);
  }

  async concluir(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;

    const consulta = await prisma.consulta.findUnique({
      where: { id },
    });
    if (!consulta) {
      throw new AppError('Consulta não encontrada', 404);
    }

    if (consulta.status !== 'AGENDADA') {
      throw new AppError('Só é possível concluir consultas agendadas', 409);
    }
    if (consulta.dataHora > new Date()) {
      throw new AppError('A consulta ainda não aconteceu', 409);
    }

    const consultaConcluida = await prisma.consulta.update({
      where: { id },
      data: { status: 'CONCLUIDA' },
    });
    return res.json(consultaConcluida);
  }
}

export { ConsultaController };
