import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';

class PetController {
  async index(req: Request, res: Response) {
    const querySchema = z.object({
      tutorId: z.uuid('Tutor inválido').optional(),
    });
    const { tutorId } = querySchema.parse(req.query); // ← de onde vem o "?tutorId=" ?
    const pets = await prisma.pet.findMany({
      where: tutorId ? { tutorId } : {},
    });
    return res.json(pets);
  }

  async create(req: Request, res: Response) {
    const bodySchema = z.object({
      nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
      especie: z.enum(['CACHORRO', 'GATO', 'AVE', 'OUTRO']),
      raca: z.string().optional(),
      dataNascimento: z.coerce
        .date()
        .max(new Date(), 'Data não pode ser no futuro')
        .optional(),
      tutorId: z.uuid('Tutor inválido'),
    });
    const { nome, especie, raca, dataNascimento, tutorId } = bodySchema.parse(
      req.body ?? {},
    );
    const tutor = await prisma.tutor.findUnique({
      where: {
        id: tutorId,
      },
    });
    if (!tutor) {
      throw new AppError('Tutor não encontrado', 404);
    }
    const pet = await prisma.pet.create({
      data: {
        nome,
        especie,
        raca: raca ?? null, // não veio? salva como vazio
        dataNascimento: dataNascimento ?? null, // mesma coisa
        tutorId,
      },
    });
    return res.status(201).json(pet);
  }
}

export { PetController };
