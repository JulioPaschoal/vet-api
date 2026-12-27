import { Router } from 'express';

import { ConsultaController } from '@/controllers/consulta-controller';

const consultaRoutes = Router();
const consultaController = new ConsultaController();

consultaRoutes.get('/', consultaController.index);
consultaRoutes.post('/', consultaController.create);

export { consultaRoutes };
