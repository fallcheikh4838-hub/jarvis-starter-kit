import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().optional(),
  name: z.string().min(1, 'Le nom du produit est requis'),
  description: z.string().optional(),
  category_id: z.string().uuid().optional(),
  unit: z.enum(['unit', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'box', 'pack']).default('unit'),
  has_stock: z.boolean().default(true),
  image_url: z.string().url().optional()
});

export const updateProductSchema = createProductSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Le nom de la catégorie est requis'),
  parent_id: z.string().uuid().optional()
});

export const stockMovementSchema = z.object({
  product_id: z.string().uuid('ID produit invalide'),
  type: z.enum(['purchase', 'sale', 'adjustment', 'return', 'loss']),
  quantity: z.number().positive('La quantité doit être positive'),
  unit_cost: z.number().nonnegative().optional(),
  unit_price: z.number().nonnegative().optional(),
  notes: z.string().optional()
});
