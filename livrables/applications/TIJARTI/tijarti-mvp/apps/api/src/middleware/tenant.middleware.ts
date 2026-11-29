import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/response';
import { prisma } from '../config/database';

export async function tenantMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return errorResponse(res, 'UNAUTHORIZED', 'Utilisateur non authentifié', 401);
  }

  const tenantId = req.headers['x-tenant-id'] as string;

  if (!tenantId) {
    return errorResponse(res, 'TENANT_REQUIRED', 'Tenant ID requis', 400);
  }

  const membership = await prisma.tenantMember.findUnique({
    where: {
      tenantId_userId: {
        tenantId,
        userId: req.user.sub,
      },
    },
  });

  if (!membership) {
    const tenant = await prisma.tenant.findFirst({
      where: { id: tenantId, ownerId: req.user.sub },
    });

    if (!tenant) {
      return errorResponse(res, 'TENANT_ACCESS_DENIED', 'Accès refusé à ce tenant', 403);
    }
  }

  req.user.tenant_id = tenantId;
  next();
}
