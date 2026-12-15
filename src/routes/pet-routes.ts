import { Router } from 'express';

import { PetController } from '@/controllers/pet-controller';
import { validateId } from '@/middlewares/validate-id';

const petRoutes = Router();
const petController = new PetController();

petRoutes.get('/', petController.index);
petRoutes.get('/:id', validateId, petController.show);
petRoutes.post('/', petController.create);
petRoutes.put('/:id', validateId, petController.update);
petRoutes.delete('/:id', validateId, petController.delete);

export { petRoutes };
