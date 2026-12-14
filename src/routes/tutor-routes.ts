import { Router } from 'express';

import { TutorController } from '@/controllers/tutor-controller';

const tutorRoutes = Router();
const tutorController = new TutorController();

tutorRoutes.get('/', tutorController.index);
tutorRoutes.get('/:id', tutorController.show);
tutorRoutes.post('/', tutorController.create);
tutorRoutes.put('/:id', tutorController.update);
tutorRoutes.delete('/:id', tutorController.delete);

export { tutorRoutes };
