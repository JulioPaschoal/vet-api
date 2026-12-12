import { env } from '@/env/env';
import { PrismaClient } from '@/generated/prisma/client';

export const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['query'] : [],
});
