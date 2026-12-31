import { Router } from 'express';

import { ConsultaController } from '@/controllers/consulta-controller';
import { validateId } from '@/middlewares/validate-id';

const consultaRoutes = Router();
const consultaController = new ConsultaController();

consultaRoutes.get('/', consultaController.index);
consultaRoutes.post('/', consultaController.create);
consultaRoutes.patch('/:id/cancelar', validateId, consultaController.cancelar);
consultaRoutes.patch('/:id/concluir', validateId, consultaController.concluir);

export { consultaRoutes };
