import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { AppError } from '@/utils/AppError';

export function errorHandling(
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
) {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            message: error.message,
        });
    }

    if (error instanceof ZodError) {
        return res.status(400).json({
            message: 'Erro de validação',
            issues: error.format(),
        });
    }

    return res.status(500).json({
        message:
            error instanceof Error ? error.message : 'Erro do Servidor Interno',
    });
}
