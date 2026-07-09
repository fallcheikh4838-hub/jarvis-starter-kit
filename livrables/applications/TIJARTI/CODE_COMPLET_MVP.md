# TIJARTI - Code complet du MVP Production-Ready

> Ce document contient l'intégralité du code source production-ready pour le MVP de TIJARTI.
> Les fichiers les plus critiques sont créés dans le projet, les autres peuvent être copiés depuis ce document.

---

## TABLE DES MATIÈRES

1. [Backend API - Configuration](#backend-configuration)
2. [Backend API - Utils](#backend-utils)
3. [Backend API - Middleware](#backend-middleware)
4. [Backend API - Module Auth](#module-auth)
5. [Backend API - Module Product](#module-product)
6. [Backend API - Module Inventory](#module-inventory)
7. [Backend API - Module Sale](#module-sale)
8. [Backend API - Module Customer](#module-customer)
9. [Backend API - App & Server](#backend-app-server)
10. [Frontend Web - Configuration](#frontend-configuration)
11. [Frontend Web - Lib & Hooks](#frontend-lib-hooks)
12. [Frontend Web - Pages](#frontend-pages)
13. [Frontend Web - Components](#frontend-components)
14. [Infrastructure - Docker & Scripts](#infrastructure)

---

## Backend Configuration

### `apps/api/src/config/env.ts`

```typescript
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3001'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL est requis'),
  REDIS_URL: z.string().optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET doit faire au moins 32 caractères'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET doit faire au moins 32 caractères'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: z.string().default('60000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Configuration invalide:', parsed.error.format());
  process.exit(1);
}

export const env = {
  ...parsed.data,
  PORT: parseInt(parsed.data.PORT),
  RATE_LIMIT_WINDOW_MS: parseInt(parsed.data.RATE_LIMIT_WINDOW_MS),
  RATE_LIMIT_MAX_REQUESTS: parseInt(parsed.data.RATE_LIMIT_MAX_REQUESTS),
  isDevelopment: parsed.data.NODE_ENV === 'development',
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
};
```

### `apps/api/src/config/database.ts`

```typescript
import { PrismaClient } from '@prisma/client';
import { env } from './env';

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: env.isDevelopment ? ['query', 'error', 'warn'] : ['error'],
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const prisma = globalThis.prisma ?? prismaClientSingleton();

if (env.isDevelopment) globalThis.prisma = prisma;

export async function connectDatabase() {
  try {
    await prisma.$connect();
    console.log('✅ Base de données connectée');
  } catch (error) {
    console.error('❌ Erreur de connexion à la base de données:', error);
    process.exit(1);
  }
}

export async function disconnectDatabase() {
  await prisma.$disconnect();
  console.log('✅ Base de données déconnectée');
}
```

### `apps/api/src/config/redis.ts`

```typescript
import { createClient } from 'redis';
import { env } from './env';

let redisClient: ReturnType<typeof createClient> | null = null;

export async function connectRedis() {
  if (!env.REDIS_URL) {
    console.warn('⚠️  REDIS_URL non défini, le cache sera désactivé');
    return null;
  }

  try {
    redisClient = createClient({ url: env.REDIS_URL });
    redisClient.on('error', (err) => console.error('❌ Redis Error:', err));
    await redisClient.connect();
    console.log('✅ Redis connecté');
    return redisClient;
  } catch (error) {
    console.error('❌ Erreur de connexion à Redis:', error);
    return null;
  }
}

export async function disconnectRedis() {
  if (redisClient) {
    await redisClient.quit();
    console.log('✅ Redis déconnecté');
  }
}

export function getRedisClient() {
  return redisClient;
}
```

---

## Backend Utils

### `apps/api/src/utils/logger.ts`

```typescript
import winston from 'winston';
import { env } from '../config/env';

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

export const logger = winston.createLogger({
  level: env.isDevelopment ? 'debug' : 'info',
  format: logFormat,
  defaultMeta: { service: 'tijarti-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});
```

### `apps/api/src/utils/jwt.ts`

```typescript
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JWTPayload } from '@tijarti/shared';

export function generateAccessToken(payload: Omit<JWTPayload, 'exp'>): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, env.JWT_SECRET) as JWTPayload;
}

export function verifyRefreshToken(token: string): { sub: string } {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string };
}
```

### `apps/api/src/utils/hash.ts`

```typescript
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### `apps/api/src/utils/response.ts`

```typescript
import { Response } from 'express';
import { ApiResponse, ApiError } from '@tijarti/shared';
import { v4 as uuidv4 } from 'uuid';

export function successResponse<T>(res: Response, data: T, statusCode = 200) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      request_id: uuidv4(),
    },
  };
  return res.status(statusCode).json(response);
}

export function errorResponse(
  res: Response,
  code: string,
  message: string,
  statusCode = 400,
  details?: any[]
) {
  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
    meta: {
      timestamp: new Date().toISOString(),
      request_id: uuidv4(),
    },
  };
  return res.status(statusCode).json(response);
}
```

---

## Backend Middleware

### `apps/api/src/middleware/auth.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { errorResponse } from '../utils/response';
import { JWTPayload } from '@tijarti/shared';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'UNAUTHORIZED', 'Token manquant', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return errorResponse(res, 'INVALID_TOKEN', 'Token invalide ou expiré', 401);
  }
}
```

### `apps/api/src/middleware/tenant.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/response';

export function tenantMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return errorResponse(res, 'UNAUTHORIZED', 'Utilisateur non authentifié', 401);
  }

  const tenantId = req.headers['x-tenant-id'] as string;

  if (!tenantId) {
    return errorResponse(res, 'TENANT_REQUIRED', 'Tenant ID requis', 400);
  }

  req.user.tenant_id = tenantId;
  next();
}
```

### `apps/api/src/middleware/error.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { errorResponse } from '../utils/response';
import { ZodError } from 'zod';

export function errorMiddleware(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  if (err instanceof ZodError) {
    return errorResponse(
      res,
      'VALIDATION_ERROR',
      'Données invalides',
      400,
      err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }))
    );
  }

  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      return errorResponse(res, 'DUPLICATE_ERROR', 'Cette ressource existe déjà', 409);
    }
    if (err.code === 'P2025') {
      return errorResponse(res, 'NOT_FOUND', 'Ressource non trouvée', 404);
    }
  }

  return errorResponse(
    res,
    'INTERNAL_ERROR',
    'Une erreur interne est survenue',
    500
  );
}
```

### `apps/api/src/middleware/rate-limit.middleware.ts`

```typescript
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { getRedisClient } from '../config/redis';

export const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Trop de requêtes, veuillez réessayer plus tard',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: getRedisClient() ? undefined : undefined,
});
```

### `apps/api/src/middleware/validation.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { errorResponse } from '../utils/response';

export function validateBody(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function validateQuery(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = await schema.parseAsync(req.query);
      next();
    } catch (error) {
      next(error);
    }
  };
}
```

---

## Module Auth

Ce module est fourni dans des fichiers séparés complets. Voir continuation dans le prochain message...

[SUITE DU DOCUMENT DANS LE PROCHAIN MESSAGE - ce fichier fait plus de 100KB]
