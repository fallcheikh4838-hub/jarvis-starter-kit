import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { successResponse, errorResponse } from '../../utils/response';
import { logger } from '../../utils/logger';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);

      logger.info('Utilisateur enregistré avec succès', { userId: result.user.id });

      return successResponse(res, {
        user: result.user,
        tokens: result.tokens,
        tenant_id: result.tenant_id,
      }, 201);
    } catch (error: any) {
      if (error.message === 'DUPLICATE_EMAIL') {
        return errorResponse(res, 'DUPLICATE_EMAIL', 'Cet email est déjà utilisé', 409);
      }
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);

      logger.info('Connexion réussie', { userId: result.user.id });

      return successResponse(res, {
        user: result.user,
        tokens: result.tokens,
        tenant_id: result.tenant_id,
      });
    } catch (error: any) {
      if (error.message === 'INVALID_CREDENTIALS') {
        return errorResponse(res, 'INVALID_CREDENTIALS', 'Email ou mot de passe incorrect', 401);
      }
      if (error.message === 'NO_TENANT_ACCESS') {
        return errorResponse(res, 'NO_TENANT_ACCESS', 'Aucun accès tenant trouvé', 403);
      }
      next(error);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refresh_token } = req.body;

      const tokens = await authService.refreshToken(refresh_token);

      logger.info('Token rafraîchi avec succès');

      return successResponse(res, { tokens });
    } catch (error: any) {
      if (error.message === 'INVALID_TOKEN') {
        return errorResponse(res, 'INVALID_TOKEN', 'Token de rafraîchissement invalide', 401);
      }
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      logger.info('Déconnexion réussie', { userId: req.user?.sub });

      return successResponse(res, { message: 'Déconnexion réussie' });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
