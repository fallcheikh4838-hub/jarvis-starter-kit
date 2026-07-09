import { Router } from 'express';
import { customerController } from './customer.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { authMiddleware } from '../../middleware/auth.middleware';
import { z } from 'zod';

const router = Router();

router.use(authMiddleware);

const createCustomerSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  phone: z.string().optional(),
  email: z.string().email('Email invalide').optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  credit_limit: z.number().min(0, 'La limite de crédit doit être positive').optional(),
});

const updateCustomerSchema = createCustomerSchema.partial();

const validateCreditSchema = z.object({
  amount: z.number().min(0, 'Le montant doit être positif'),
});

router.get(
  '/',
  customerController.getCustomers.bind(customerController)
);

router.get(
  '/search',
  customerController.searchCustomers.bind(customerController)
);

router.get(
  '/:id',
  customerController.getCustomerById.bind(customerController)
);

router.post(
  '/',
  validateBody(createCustomerSchema),
  customerController.createCustomer.bind(customerController)
);

router.patch(
  '/:id',
  validateBody(updateCustomerSchema),
  customerController.updateCustomer.bind(customerController)
);

router.delete(
  '/:id',
  customerController.deleteCustomer.bind(customerController)
);

router.get(
  '/:id/credit-balance',
  customerController.getCreditBalance.bind(customerController)
);

router.post(
  '/:id/validate-credit',
  validateBody(validateCreditSchema),
  customerController.validateCreditLimit.bind(customerController)
);

router.get(
  '/:id/purchase-history',
  customerController.getPurchaseHistory.bind(customerController)
);

export default router;
