import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/response';

export function tenantMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return errorResponse(res, 'UNAUTHORIZED', 'Utilisateur non authentifié', 401);
  }

  const tenantId = req.headers['x-tenant-id'] as string;

  if (!tenantId) {
    return errorResponse(res, 'TENANT_REQUIRED', 'Tenant ID requis', 400);
  }

  req.user.tenant_id = tenantId;
  next();
}
