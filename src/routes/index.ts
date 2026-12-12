import { Router } from 'express';

import { tutorRoutes } from './tutor-routes';

const router = Router();

router.get('/health', (request, response) => {
  return response.json({ status: 'ok' });
});

router.use('/tutores', tutorRoutes);

export { router };
