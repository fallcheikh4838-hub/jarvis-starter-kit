import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { errorResponse } from '../utils/response';
import { ZodError } from 'zod';

export function errorMiddleware(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  if (err instanceof ZodError) {
    return errorResponse(
      res,
      'VALIDATION_ERROR',
      'Données invalides',
      400,
      err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }))
    );
  }

  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      return errorResponse(res, 'DUPLICATE_ERROR', 'Cette ressource existe déjà', 409);
    }
    if (err.code === 'P2025') {
      return errorResponse(res, 'NOT_FOUND', 'Ressource non trouvée', 404);
    }
  }

  return errorResponse(
    res,
    'INTERNAL_ERROR',
    'Une erreur interne est survenue',
    500
  );
}
