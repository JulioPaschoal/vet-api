import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';

class TutorController {
  async index(_req: Request, res: Response) {
    const tutores = await prisma.tutor.findMany();
    return res.json(tutores);
  }

  async create(req: Request, res: Response) {
    const bodySchema = z.object({
      nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
      email: z.email('Email inválido'),
      telefone: z.string().regex(/^\d{10,11}$/, 'Telefone inválido'),
    });

    const { nome, email, telefone } = bodySchema.parse(req.body ?? {});
    const existEmail = await prisma.tutor.findUnique({
      where: { email },
    });
    if (existEmail) {
      throw new AppError('E-mail já cadastrado', 409);
    }
    const tutor = await prisma.tutor.create({
      data: {
        nome,
        email,
        telefone,
      },
    });
    return res.status(201).json(tutor);
  }
}

export { TutorController };
