import { Router } from 'express';

const router = Router();

router.get('/health', (request, response) => {
    return response.json({ status: 'ok' });
});

export { router };
