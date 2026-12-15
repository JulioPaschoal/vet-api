import { Router } from 'express';

import { VeterinarioController } from '@/controllers/veterinario-controller';
const vetController = new VeterinarioController();

const vetRoutes = Router();
vetRoutes.get('/', vetController.index);
vetRoutes.post('/', vetController.create);

export { vetRoutes };
