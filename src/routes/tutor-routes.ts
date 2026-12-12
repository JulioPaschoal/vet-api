import { Router } from 'express';

import { TutorController } from '@/controllers/tutor-controller';

const tutorRoutes = Router();
const tutorController = new TutorController();

tutorRoutes.get('/', tutorController.index);
tutorRoutes.post('/', tutorController.create);

export { tutorRoutes };
