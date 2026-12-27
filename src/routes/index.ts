import { Router } from 'express';

import { consultaRoutes } from '@/routes/consulta-routes';
import { petRoutes } from '@/routes/pet-routes';
import { tutorRoutes } from '@/routes/tutor-routes';
import { vetRoutes } from '@/routes/vet-routes';

const router = Router();

router.get('/health', (_request, response) => {
  return response.json({ status: 'ok' });
});

router.use('/tutores', tutorRoutes);
router.use('/pets', petRoutes);
router.use('/veterinarios', vetRoutes);
router.use('/consultas', consultaRoutes);

export { router };
