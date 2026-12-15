import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';

class PetController {
  async index(req: Request, res: Response) {
    const querySchema = z.object({
      tutorId: z.uuid('Tutor inválido').optional(),
    });
    const { tutorId } = querySchema.parse(req.query);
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
        raca: raca ?? null,
        dataNascimento: dataNascimento ?? null,
        tutorId,
      },
    });
    return res.status(201).json(pet);
  }

  async show(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const pet = await prisma.pet.findUnique({
      where: { id },
      include: { tutor: true },
    });
    if (!pet) {
      throw new AppError('Pet não encontrado', 404);
    }
    return res.status(200).json(pet);
  }

  async update(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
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
    const petExist = await prisma.pet.findUnique({
      where: { id },
    });
    if (!petExist) {
      throw new AppError('Pet não encontrado', 404);
    }
    const tutor = await prisma.tutor.findUnique({
      where: {
        id: tutorId,
      },
    });
    if (!tutor) {
      throw new AppError('Tutor não encontrado', 404);
    }
    const pet = await prisma.pet.update({
      where: { id },
      data: {
        nome,
        especie,
        raca: raca ?? null,
        dataNascimento: dataNascimento ?? null,
        tutorId,
      },
    });
    return res.status(200).json(pet);
  }

  async delete(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const pet = await prisma.pet.findUnique({
      where: { id },
    });
    if (!pet) {
      throw new AppError('Pet não encontrado', 404);
    }
    const totalConsultas = await prisma.consulta.count({
      where: { petId: id },
    });
    if (totalConsultas > 0) {
      throw new AppError('Pet possui consultas cadastradas', 409);
    }
    await prisma.pet.delete({ where: { id } });
    return res.status(204).send();
  }
}

export { PetController };
