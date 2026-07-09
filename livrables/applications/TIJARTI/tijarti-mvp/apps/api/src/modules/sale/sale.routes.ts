import { Router } from 'express';
import { saleController } from './sale.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { authMiddleware } from '../../middleware/auth.middleware';
import { z } from 'zod';

const router = Router();

router.use(authMiddleware);

const createSaleItemSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().positive(),
  unit_price: z.number().nonnegative(),
  unit_cost: z.number().nonnegative().optional(),
});

const createSaleSchema = z.object({
  customer_id: z.string().uuid().optional(),
  items: z.array(createSaleItemSchema).min(1),
  payment_method: z.enum(['cash', 'credit', 'mobile_money', 'bank_transfer', 'check']).optional(),
  paid_amount: z.number().nonnegative().optional(),
  notes: z.string().optional(),
});

const updateSaleStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'partial', 'cancelled']),
});

const addPaymentSchema = z.object({
  amount: z.number().positive(),
  method: z.enum(['cash', 'credit', 'mobile_money', 'bank_transfer', 'check']),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

router.get(
  '/',
  saleController.getSales.bind(saleController)
);

router.get(
  '/stats',
  saleController.getSalesStats.bind(saleController)
);

router.get(
  '/:id',
  saleController.getSaleById.bind(saleController)
);

router.post(
  '/',
  validateBody(createSaleSchema),
  saleController.createSale.bind(saleController)
);

router.patch(
  '/:id/status',
  validateBody(updateSaleStatusSchema),
  saleController.updateSaleStatus.bind(saleController)
);

router.post(
  '/:id/payments',
  validateBody(addPaymentSchema),
  saleController.addPayment.bind(saleController)
);

router.post(
  '/:id/cancel',
  saleController.cancelSale.bind(saleController)
);

router.delete(
  '/:id',
  saleController.deleteSale.bind(saleController)
);

export default router;
