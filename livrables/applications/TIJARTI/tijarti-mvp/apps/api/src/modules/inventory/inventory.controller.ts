import { Request, Response, NextFunction } from 'express';
import { inventoryService, MovementType } from './inventory.service';
import { successResponse, errorResponse } from '../../utils/response';
import { logger } from '../../utils/logger';

export class InventoryController {
  async createMovement(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      const { product_id, type, quantity, unit_cost, unit_price, reference_type, reference_id, notes } = req.body;

      if (!product_id || !type || !quantity) {
        return errorResponse(res, 'MISSING_FIELDS', 'Produit, type et quantité requis', 400);
      }

      if (!Object.values(MovementType).includes(type)) {
        return errorResponse(res, 'INVALID_TYPE', 'Type de mouvement invalide', 400);
      }

      if (quantity <= 0) {
        return errorResponse(res, 'INVALID_QUANTITY', 'La quantité doit être positive', 400);
      }

      const movement = await inventoryService.createMovement(tenantId, {
        productId: product_id,
        type,
        quantity,
        unitCost: unit_cost,
        unitPrice: unit_price,
        referenceType: reference_type,
        referenceId: reference_id,
        notes,
        performedBy: req.user?.sub,
      });

      logger.info('Mouvement créé avec succès', { movementId: movement.id });

      return successResponse(res, { movement }, 201);
    } catch (error: any) {
      if (error.message === 'PRODUCT_NOT_FOUND') {
        return errorResponse(res, 'PRODUCT_NOT_FOUND', 'Produit introuvable', 404);
      }
      if (error.message === 'PRODUCT_NO_STOCK_TRACKING') {
        return errorResponse(res, 'PRODUCT_NO_STOCK_TRACKING', 'Ce produit n\'a pas de suivi de stock', 400);
      }
      if (error.message === 'INSUFFICIENT_STOCK') {
        return errorResponse(res, 'INSUFFICIENT_STOCK', 'Stock insuffisant', 400);
      }
      next(error);
    }
  }

  async getStockLevels(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      const stockLevels = await inventoryService.getStockLevels(tenantId);

      return successResponse(res, { stock_levels: stockLevels });
    } catch (error) {
      next(error);
    }
  }

  async getCurrentStock(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;
      const { productId } = req.params;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      if (!productId) {
        return errorResponse(res, 'MISSING_PRODUCT_ID', 'ID produit requis', 400);
      }

      const currentStock = await inventoryService.getCurrentStock(tenantId, productId);

      return successResponse(res, {
        product_id: productId,
        current_stock: currentStock,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMovementHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      const {
        product_id,
        type,
        start_date,
        end_date,
        reference_type,
        reference_id,
        page = '1',
        limit = '50',
      } = req.query;

      const filters: any = {};

      if (product_id) filters.productId = product_id as string;
      if (type) filters.type = type as MovementType;
      if (reference_type) filters.referenceType = reference_type as string;
      if (reference_id) filters.referenceId = reference_id as string;
      if (start_date) filters.startDate = new Date(start_date as string);
      if (end_date) filters.endDate = new Date(end_date as string);

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const result = await inventoryService.getMovementHistory(tenantId, filters, pageNum, limitNum);

      return successResponse(res, {
        movements: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProductMovements(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;
      const { productId } = req.params;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      if (!productId) {
        return errorResponse(res, 'MISSING_PRODUCT_ID', 'ID produit requis', 400);
      }

      const { page = '1', limit = '50' } = req.query;

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const result = await inventoryService.getProductMovements(tenantId, productId, pageNum, limitNum);

      return successResponse(res, {
        movements: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getLowStockAlerts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      const { threshold = '10' } = req.query;
      const thresholdNum = parseInt(threshold as string, 10);

      const alerts = await inventoryService.getLowStockAlerts(tenantId, thresholdNum);

      return successResponse(res, {
        alerts,
        count: alerts.length,
      });
    } catch (error) {
      next(error);
    }
  }

  async adjustStock(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenant_id;

      if (!tenantId) {
        return errorResponse(res, 'UNAUTHORIZED', 'Tenant non identifié', 401);
      }

      const { product_id, new_quantity, reason } = req.body;

      if (!product_id || new_quantity === undefined || !reason) {
        return errorResponse(res, 'MISSING_FIELDS', 'Produit, nouvelle quantité et raison requis', 400);
      }

      if (new_quantity < 0) {
        return errorResponse(res, 'INVALID_QUANTITY', 'La quantité ne peut pas être négative', 400);
      }

      const movement = await inventoryService.adjustStock(
        tenantId,
        product_id,
        new_quantity,
        reason,
        req.user?.sub
      );

      logger.info('Stock ajusté avec succès', { productId: product_id });

      return successResponse(res, { movement });
    } catch (error: any) {
      if (error.message === 'PRODUCT_NOT_FOUND') {
        return errorResponse(res, 'PRODUCT_NOT_FOUND', 'Produit introuvable', 404);
      }
      if (error.message === 'NO_ADJUSTMENT_NEEDED') {
        return errorResponse(res, 'NO_ADJUSTMENT_NEEDED', 'Aucun ajustement nécessaire', 400);
      }
      next(error);
    }
  }
}

export const inventoryController = new InventoryController();
