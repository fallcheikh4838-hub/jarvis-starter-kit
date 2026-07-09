import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Le nom du client est requis'),
  phone: z.string().optional(),
  email: z.string().email('Email invalide').optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  credit_limit: z.number().nonnegative().default(0)
});

export const updateCustomerSchema = createCustomerSchema.partial();
