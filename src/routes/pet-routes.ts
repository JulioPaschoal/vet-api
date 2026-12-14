import { Router } from 'express';

import { PetController } from '@/controllers/pet-controller';

const petRoutes = Router();
const petController = new PetController();

petRoutes.get('/', petController.index);
petRoutes.post('/', petController.create);

export { petRoutes };
