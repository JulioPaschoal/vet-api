import { Request, Response } from 'express';
import { z } from 'zod';

import { prisma } from '@/database/prisma';
import { AppError } from '@/utils/AppError';
import { paginationSchema } from '@/utils/pagination';

class TutorController {
  async index(req: Request, res: Response) {
    const { page, perPage } = paginationSchema.parse(req.query);

    const tutores = await prisma.tutor.findMany({
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: [{ nome: 'asc' }, { id: 'asc' }],
    });
    const total = await prisma.tutor.count();
    return res.json({ data: tutores, page, perPage, total });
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

  async show(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const tutor = await prisma.tutor.findUnique({
      where: { id },
    });
    if (!tutor) {
      throw new AppError('Tutor não encontrado', 404);
    }
    return res.status(200).json(tutor);
  }

  async update(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const tutor = await prisma.tutor.findUnique({
      where: { id },
    });
    if (!tutor) {
      throw new AppError('Tutor não encontrado', 404);
    }
    const bodySchema = z.object({
      nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
      email: z.email('Email inválido'),
      telefone: z.string().regex(/^\d{10,11}$/, 'Telefone inválido'),
    });
    const { nome, email, telefone } = bodySchema.parse(req.body ?? {});
    const emailExist = await prisma.tutor.findUnique({ where: { email } });
    if (emailExist && emailExist.id !== id) {
      throw new AppError('E-mail já cadastrado', 409);
    }
    const tutorAtualizado = await prisma.tutor.update({
      where: {
        id,
      },
      data: {
        nome,
        email,
        telefone,
      },
    });
    return res.status(200).json(tutorAtualizado);
  }

  async delete(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const tutor = await prisma.tutor.findUnique({
      where: { id },
    });
    if (!tutor) {
      throw new AppError('Tutor não encontrado', 404);
    }
    const totalPets = await prisma.pet.count({ where: { tutorId: id } });
    if (totalPets > 0) {
      throw new AppError('Tutor possui pets cadastrados', 409);
    }
    await prisma.tutor.delete({ where: { id } });
    return res.status(204).send();
  }
}

export { TutorController };
