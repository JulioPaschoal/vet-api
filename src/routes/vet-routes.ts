import { Router } from 'express';

import { VeterinarioController } from '@/controllers/veterinario-controller';
import { validateId } from '@/middlewares/validate-id';

const vetController = new VeterinarioController();

const vetRoutes = Router();
vetRoutes.get('/', vetController.index);
vetRoutes.get('/:id', validateId, vetController.show);
vetRoutes.post('/', vetController.create);
vetRoutes.put('/:id', validateId, vetController.update);
vetRoutes.delete('/:id', validateId, vetController.delete);

export { vetRoutes };
