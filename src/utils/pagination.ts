import { z } from 'zod';

const paginationSchema = z.object({
  // qual página (se não vier, é a 1)
  page: z.coerce.number().int().min(1).default(1),
  // quantos por páginas (se não vier, 10; no maximo 50)
  perPage: z.coerce.number().int().min(1).max(50).default(10),
});

export { paginationSchema };
