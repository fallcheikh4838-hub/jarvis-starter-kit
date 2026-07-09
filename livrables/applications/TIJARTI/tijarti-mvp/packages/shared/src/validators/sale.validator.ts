import { z } from 'zod';

export const createSaleItemSchema = z.object({
  product_id: z.string().uuid('ID produit invalide'),
  quantity: z.number().positive('La quantité doit être positive'),
  unit_price: z.number().nonnegative('Le prix unitaire doit être >= 0')
});

export const createSaleSchema = z.object({
  customer_id: z.string().uuid().optional(),
  items: z.array(createSaleItemSchema).min(1, 'Au moins un produit est requis'),
  payment_method: z.enum(['cash', 'credit', 'mobile_money', 'bank_transfer', 'cheque']).optional(),
  paid_amount: z.number().nonnegative().optional(),
  notes: z.string().optional(),
  sold_at: z.coerce.date().optional()
});

export const createPaymentSchema = z.object({
  sale_id: z.string().uuid().optional(),
  customer_id: z.string().uuid().optional(),
  amount: z.number().positive('Le montant doit être positif'),
  method: z.enum(['cash', 'credit', 'mobile_money', 'bank_transfer', 'cheque']),
  reference: z.string().optional(),
  notes: z.string().optional(),
  received_at: z.coerce.date().optional()
});
