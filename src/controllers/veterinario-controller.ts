import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';
import { paginationSchema } from '@/utils/pagination';

const bodySchema = z.object({
  nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  crmv: z.string().regex(/^[A-Z]{2}-\d{3,6}$/, 'CRMV inválido'),
  especialidade: z.string().optional(),
});

class VeterinarioController {
  async index(req: Request, res: Response) {
    const { page, perPage } = paginationSchema.parse(req.query);

    const veterinarios = await prisma.veterinario.findMany({
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: [{ nome: 'asc' }, { id: 'asc' }],
    });
    const total = await prisma.veterinario.count();
    return res.json({ data: veterinarios, page, perPage, total });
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

  async show(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const vet = await prisma.veterinario.findUnique({
      where: { id },
    });
    if (!vet) {
      throw new AppError('Veterinário não encontrado', 404);
    }
    return res.status(200).json(vet);
  }

  async update(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const vet = await prisma.veterinario.findUnique({
      where: { id },
    });
    if (!vet) {
      throw new AppError('Veterinário não encontrado', 404);
    }
    const { nome, crmv, especialidade } = bodySchema.parse(req.body ?? {});
    const existCrmv = await prisma.veterinario.findUnique({ where: { crmv } });
    if (existCrmv && existCrmv.id !== id) {
      throw new AppError('CRMV já cadastrado', 409);
    }
    const vetAtualizado = await prisma.veterinario.update({
      where: {
        id,
      },
      data: {
        nome,
        crmv,
        especialidade: especialidade ?? null,
      },
    });
    return res.status(200).json(vetAtualizado);
  }

  async delete(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const vet = await prisma.veterinario.findUnique({
      where: { id },
    });
    if (!vet) {
      throw new AppError('Veterinário não encontrado', 404);
    }
    const totalConsultas = await prisma.consulta.count({
      where: { veterinarioId: id },
    });
    if (totalConsultas > 0) {
      throw new AppError('Veterinário possui consultas cadastradas', 409);
    }
    await prisma.veterinario.delete({ where: { id } });
    return res.status(204).send();
  }
}

export { VeterinarioController };
