import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';

const bodySchema = z.object({
  nome: z.string().min(3, 'Nome deve ter no minimo 3 caracteres'),
  crmv: z.string().regex(/^[A-Z]{2}-\d{3,6}$/, 'CRMV inválido'),
  especialidade: z.string().optional(),
});

class VeterinarioController {
  async index(_req: Request, res: Response) {
    const vet = await prisma.veterinario.findMany();
    return res.json(vet);
  }

  async create(req: Request, res: Response) {
    const { nome, crmv, especialidade } = bodySchema.parse(req.body ?? {});
    const existCrmv = await prisma.veterinario.findUnique({
      where: { crmv },
    });
    if (existCrmv) {
      throw new AppError('CRMV já cadastrado', 409);
    }
    const vet = await prisma.veterinario.create({
      data: {
        nome,
        crmv,
        especialidade: especialidade ?? null,
      },
    });
    return res.status(201).json(vet);
  }
}

export { VeterinarioController };
