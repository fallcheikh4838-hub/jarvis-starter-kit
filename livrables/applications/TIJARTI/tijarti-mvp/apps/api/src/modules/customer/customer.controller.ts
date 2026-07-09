import { Request, Response, NextFunction } from 'express';
import { customerService } from './customer.service';
import { successResponse, errorResponse } from '../../utils/response';
import { logger } from '../../utils/logger';

export class CustomerController {
  async getCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { search, cursor, limit } = req.query;

      const result = await customerService.getCustomers(tenantId, {
        search: search as string | undefined,
        cursor: cursor as string | undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });

      return successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getCustomerById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const customer = await customerService.getCustomerById(id, tenantId);

      return successResponse(res, customer);
    } catch (error: any) {
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      next(error);
    }
  }

  async createCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;

      const customer = await customerService.createCustomer(tenantId, req.body);

      logger.info('Client créé avec succès', { customerId: customer.id });

      return successResponse(res, customer, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const customer = await customerService.updateCustomer(id, tenantId, req.body);

      logger.info('Client mis à jour avec succès', { customerId: id });

      return successResponse(res, customer);
    } catch (error: any) {
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      next(error);
    }
  }

  async deleteCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      await customerService.deleteCustomer(id, tenantId);

      logger.info('Client supprimé avec succès', { customerId: id });

      return successResponse(res, { message: 'Client supprimé avec succès' });
    } catch (error: any) {
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      if (error.message === 'CUSTOMER_HAS_ACTIVE_SALES') {
        return errorResponse(
          res,
          'CUSTOMER_HAS_ACTIVE_SALES',
          'Impossible de supprimer un client avec des ventes actives',
          400
        );
      }
      next(error);
    }
  }

  async searchCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { q, limit } = req.query;

      if (!q || typeof q !== 'string') {
        return errorResponse(res, 'INVALID_QUERY', 'Le paramètre de recherche est requis', 400);
      }

      const result = await customerService.searchCustomers(
        tenantId,
        q,
        limit ? parseInt(limit as string, 10) : undefined
      );

      return successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getCreditBalance(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const creditInfo = await customerService.getCreditBalance(id, tenantId);

      return successResponse(res, creditInfo);
    } catch (error: any) {
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      next(error);
    }
  }

  async validateCreditLimit(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;
      const { amount } = req.body;

      if (!amount || typeof amount !== 'number') {
        return errorResponse(res, 'INVALID_AMOUNT', 'Le montant est requis', 400);
      }

      await customerService.validateCreditLimit(id, tenantId, amount);

      return successResponse(res, { valid: true, message: 'Crédit disponible suffisant' });
    } catch (error: any) {
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      if (error.message === 'CREDIT_LIMIT_EXCEEDED') {
        return errorResponse(
          res,
          'CREDIT_LIMIT_EXCEEDED',
          'Limite de crédit dépassée',
          400
        );
      }
      next(error);
    }
  }

  async getPurchaseHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;
      const { limit } = req.query;

      const history = await customerService.getPurchaseHistory(
        id,
        tenantId,
        limit ? parseInt(limit as string, 10) : undefined
      );

      return successResponse(res, history);
    } catch (error: any) {
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      next(error);
    }
  }
}

export const customerController = new CustomerController();
