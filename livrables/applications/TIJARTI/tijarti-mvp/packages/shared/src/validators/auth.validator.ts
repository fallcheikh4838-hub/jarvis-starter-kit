import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères')
});

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  full_name: z.string().min(2, 'Le nom complet doit contenir au moins 2 caractères'),
  phone: z.string().optional(),
  locale: z.enum(['fr', 'ar', 'wo']).default('fr')
});

export const refreshTokenSchema = z.object({
  refresh_token: z.string()
});
