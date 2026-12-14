import { Router } from 'express';

import { TutorController } from '@/controllers/tutor-controller';
import { validateId } from '@/middlewares/validate-id';

const tutorRoutes = Router();
const tutorController = new TutorController();

tutorRoutes.get('/', tutorController.index);
tutorRoutes.get('/:id', validateId, tutorController.show);
tutorRoutes.post('/', tutorController.create);
tutorRoutes.put('/:id', validateId, tutorController.update);
tutorRoutes.delete('/:id', validateId, tutorController.delete);

export { tutorRoutes };
