import { prisma } from '@/database/prisma';
import { env } from '@/env/env';

async function limparBanco() {
  if (!env.DATABASE_URL.includes('/vet_test')) {
    throw new Error('limpar Banco só pode no banco de testes');
  }

  await prisma.consulta.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.tutor.deleteMany();
  await prisma.veterinario.deleteMany();
}

export { limparBanco };
