import { Router } from 'express';

import { tutorRoutes } from '@/routes/tutor-routes';

const router = Router();

router.get('/health', (_request, response) => {
  return response.json({ status: 'ok' });
});

router.use('/tutores', tutorRoutes);

export { router };
