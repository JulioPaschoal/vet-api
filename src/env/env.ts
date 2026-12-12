import { z } from 'zod';

export const envSchema = z.object({
    NODE_ENV: z
        .enum(['development', 'test', 'production'])
        .default('development'),
    PORT: z.coerce.number().default(3333),
    DATABASE_URL: z.string(),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
    console.error('Variáveis de ambiente inválidas', _env.error.format());
    throw new Error('Variáveis de ambiente inválidas');
}

export const env = _env.data;
