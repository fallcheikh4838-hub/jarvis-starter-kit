import { Request, Response, NextFunction } from 'express';
import { saleService } from './sale.service';
import { successResponse, errorResponse } from '../../utils/response';
import { logger } from '../../utils/logger';

export class SaleController {
  async getSales(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { customer_id, status, start_date, end_date, search, cursor, limit } = req.query;

      const filters: any = {
        customer_id: customer_id as string | undefined,
        status: status as string | undefined,
        search: search as string | undefined,
        cursor: cursor as string | undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      };

      if (start_date) {
        filters.start_date = new Date(start_date as string);
      }

      if (end_date) {
        filters.end_date = new Date(end_date as string);
      }

      const result = await saleService.getSales(tenantId, filters);

      return successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getSaleById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      const sale = await saleService.getSaleById(id, tenantId);

      return successResponse(res, sale);
    } catch (error: any) {
      if (error.message === 'SALE_NOT_FOUND') {
        return errorResponse(res, 'SALE_NOT_FOUND', 'Vente non trouvée', 404);
      }
      next(error);
    }
  }

  async createSale(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const userId = req.user!.sub;

      const saleData = {
        ...req.body,
        sold_by: userId,
      };

      const sale = await saleService.createSale(tenantId, saleData);

      logger.info('Vente créée avec succès', { saleId: sale.id, userId });

      return successResponse(res, sale, 201);
    } catch (error: any) {
      if (error.message === 'SALE_ITEMS_REQUIRED') {
        return errorResponse(res, 'SALE_ITEMS_REQUIRED', 'Les articles de vente sont requis', 400);
      }
      if (error.message === 'CUSTOMER_NOT_FOUND') {
        return errorResponse(res, 'CUSTOMER_NOT_FOUND', 'Client non trouvé', 404);
      }
      if (error.message.startsWith('PRODUCT_NOT_FOUND')) {
        return errorResponse(res, 'PRODUCT_NOT_FOUND', 'Un ou plusieurs produits non trouvés', 404);
      }
      if (error.message === 'INVALID_QUANTITY') {
        return errorResponse(res, 'INVALID_QUANTITY', 'La quantité doit être supérieure à 0', 400);
      }
      if (error.message === 'INVALID_UNIT_PRICE') {
        return errorResponse(res, 'INVALID_UNIT_PRICE', 'Le prix unitaire doit être positif', 400);
      }
      next(error);
    }
  }

  async updateSaleStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return errorResponse(res, 'STATUS_REQUIRED', 'Le statut est requis', 400);
      }

      const sale = await saleService.updateSaleStatus(id, tenantId, status);

      logger.info('Statut de la vente mis à jour', { saleId: id, status });

      return successResponse(res, sale);
    } catch (error: any) {
      if (error.message === 'SALE_NOT_FOUND') {
        return errorResponse(res, 'SALE_NOT_FOUND', 'Vente non trouvée', 404);
      }
      if (error.message === 'INVALID_STATUS') {
        return errorResponse(res, 'INVALID_STATUS', 'Statut invalide. Valeurs acceptées: pending, paid, partial, cancelled', 400);
      }
      if (error.message === 'CANNOT_UPDATE_CANCELLED_SALE') {
        return errorResponse(res, 'CANNOT_UPDATE_CANCELLED_SALE', 'Impossible de modifier une vente annulée', 400);
      }
      next(error);
    }
  }

  async addPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const userId = req.user!.sub;
      const { id } = req.params;

      const paymentData = {
        ...req.body,
        received_by: userId,
      };

      const result = await saleService.addPayment(id, tenantId, paymentData);

      logger.info('Paiement ajouté à la vente', { saleId: id, paymentId: result.payment.id });

      return successResponse(res, result);
    } catch (error: any) {
      if (error.message === 'SALE_NOT_FOUND') {
        return errorResponse(res, 'SALE_NOT_FOUND', 'Vente non trouvée', 404);
      }
      if (error.message === 'CANNOT_ADD_PAYMENT_TO_CANCELLED_SALE') {
        return errorResponse(res, 'CANNOT_ADD_PAYMENT_TO_CANCELLED_SALE', 'Impossible d\'ajouter un paiement à une vente annulée', 400);
      }
      if (error.message === 'PAYMENT_EXCEEDS_REMAINING_AMOUNT') {
        return errorResponse(res, 'PAYMENT_EXCEEDS_REMAINING_AMOUNT', 'Le montant du paiement dépasse le montant restant dû', 400);
      }
      next(error);
    }
  }

  async cancelSale(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const userId = req.user!.sub;
      const { id } = req.params;

      const sale = await saleService.cancelSale(id, tenantId, userId);

      logger.info('Vente annulée', { saleId: id, userId });

      return successResponse(res, sale);
    } catch (error: any) {
      if (error.message === 'SALE_NOT_FOUND') {
        return errorResponse(res, 'SALE_NOT_FOUND', 'Vente non trouvée', 404);
      }
      if (error.message === 'SALE_ALREADY_CANCELLED') {
        return errorResponse(res, 'SALE_ALREADY_CANCELLED', 'Cette vente est déjà annulée', 400);
      }
      if (error.message === 'CANNOT_CANCEL_SALE_WITH_PAYMENTS') {
        return errorResponse(res, 'CANNOT_CANCEL_SALE_WITH_PAYMENTS', 'Impossible d\'annuler une vente avec des paiements. Remboursez d\'abord les paiements.', 400);
      }
      next(error);
    }
  }

  async getSalesStats(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { start_date, end_date, customer_id } = req.query;

      const filters: any = {
        customer_id: customer_id as string | undefined,
      };

      if (start_date) {
        filters.start_date = new Date(start_date as string);
      }

      if (end_date) {
        filters.end_date = new Date(end_date as string);
      }

      const stats = await saleService.getSalesStats(tenantId, filters);

      return successResponse(res, stats);
    } catch (error) {
      next(error);
    }
  }

  async deleteSale(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id;
      const { id } = req.params;

      await saleService.deleteSale(id, tenantId);

      logger.info('Vente supprimée', { saleId: id });

      return successResponse(res, { message: 'Vente supprimée avec succès' });
    } catch (error: any) {
      if (error.message === 'SALE_NOT_FOUND') {
        return errorResponse(res, 'SALE_NOT_FOUND', 'Vente non trouvée', 404);
      }
      if (error.message === 'CAN_ONLY_DELETE_CANCELLED_SALES') {
        return errorResponse(res, 'CAN_ONLY_DELETE_CANCELLED_SALES', 'Seules les ventes annulées peuvent être supprimées', 400);
      }
      next(error);
    }
  }
}

export const saleController = new SaleController();
