import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export function validateId(req: Request, _res: Response, next: NextFunction) {
  const paramsSchema = z.object({
    id: z.uuid('ID inválido'),
  });

  paramsSchema.parse(req.params);

  next();
}
