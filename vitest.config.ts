import { defineConfig } from 'vitest/config';
// carrega o endereço do banco de testes
process.loadEnvFile('.env.test');
export default defineConfig({
  resolve: {
    // ensina ao Vitest que '@' é a pasta src
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
  test: {
    // os testes são os arquivos terminados em .spec.ts
    include: ['src/**/*.spec.ts'],
  },
});
