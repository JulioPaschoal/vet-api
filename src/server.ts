import { app } from '@/app';
import { env } from '@/env/env';

const PORT = env.PORT;

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Não foi possível iniciar na porta ${PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`🚀 http://localhost:${PORT}`);
});
