import { Router } from 'express';
import { inventoryController } from './inventory.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validateBody, validateQuery } from '../../middleware/validation.middleware';
import { z } from 'zod';

const router = Router();

const createMovementSchema = z.object({
  product_id: z.string().uuid(),
  type: z.enum(['purchase', 'sale', 'adjustment', 'return', 'loss']),
  quantity: z.number().positive(),
  unit_cost: z.number().positive().optional(),
  unit_price: z.number().positive().optional(),
  reference_type: z.string().optional(),
  reference_id: z.string().optional(),
  notes: z.string().optional(),
});

const adjustStockSchema = z.object({
  product_id: z.string().uuid(),
  new_quantity: z.number().min(0),
  reason: z.string().min(1),
});

const movementHistoryQuerySchema = z.object({
  product_id: z.string().uuid().optional(),
  type: z.enum(['purchase', 'sale', 'adjustment', 'return', 'loss']).optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  reference_type: z.string().optional(),
  reference_id: z.string().optional(),
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
});

const lowStockAlertsQuerySchema = z.object({
  threshold: z.string().regex(/^\d+$/).optional(),
});

const paginationQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
});

router.use(authMiddleware);

router.post(
  '/movements',
  validateBody(createMovementSchema),
  inventoryController.createMovement.bind(inventoryController)
);

router.get(
  '/movements',
  validateQuery(movementHistoryQuerySchema),
  inventoryController.getMovementHistory.bind(inventoryController)
);

router.get(
  '/stock-levels',
  inventoryController.getStockLevels.bind(inventoryController)
);

router.get(
  '/stock/:productId',
  inventoryController.getCurrentStock.bind(inventoryController)
);

router.get(
  '/products/:productId/movements',
  validateQuery(paginationQuerySchema),
  inventoryController.getProductMovements.bind(inventoryController)
);

router.get(
  '/alerts/low-stock',
  validateQuery(lowStockAlertsQuerySchema),
  inventoryController.getLowStockAlerts.bind(inventoryController)
);

router.post(
  '/adjust',
  validateBody(adjustStockSchema),
  inventoryController.adjustStock.bind(inventoryController)
);

export default router;
