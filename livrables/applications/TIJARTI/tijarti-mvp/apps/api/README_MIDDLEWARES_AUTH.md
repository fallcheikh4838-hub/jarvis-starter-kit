# Middlewares & Auth Module - Quick Reference

> Guide rapide pour utiliser les middlewares et le module Auth dans TIJARTI

---

## 📁 Structure

```
src/
├── middleware/           # Middlewares globaux
│   ├── auth.middleware.ts
│   ├── tenant.middleware.ts
│   ├── error.middleware.ts
│   ├── rate-limit.middleware.ts
│   ├── validation.middleware.ts
│   └── index.ts
│
└── modules/auth/         # Module authentification
    ├── auth.service.ts
    ├── auth.controller.ts
    ├── auth.routes.ts
    └── index.ts
```

---

## 🔧 Import des middlewares

```typescript
import {
  authMiddleware,
  tenantMiddleware,
  errorMiddleware,
  rateLimiter,
  validateBody,
  validateQuery
} from './middleware';
```

---

## 🛡️ Utilisation des middlewares

### 1. Route publique (aucune protection)

```typescript
router.post('/public', controller.action);
```

### 2. Route authentifiée (JWT requis)

```typescript
router.get('/profile', authMiddleware, controller.getProfile);
```

Accès dans le controller:
```typescript
const userId = req.user.sub;
const email = req.user.email;
const role = req.user.role;
```

### 3. Route avec tenant (JWT + Tenant-ID requis)

```typescript
router.get('/products', 
  authMiddleware, 
  tenantMiddleware, 
  controller.getProducts
);
```

Accès dans le controller:
```typescript
const tenantId = req.user.tenant_id;
```

### 4. Route avec validation

```typescript
import { createProductSchema } from '@tijarti/shared';

router.post('/products',
  authMiddleware,
  tenantMiddleware,
  validateBody(createProductSchema),
  controller.createProduct
);
```

Les données validées sont automatiquement dans `req.body`.

### 5. Route avec query validation

```typescript
import { searchQuerySchema } from '@tijarti/shared';

router.get('/search',
  validateQuery(searchQuerySchema),
  controller.search
);
```

Les données validées sont dans `req.query`.

---

## 🔐 Module Auth

### Import

```typescript
import { authService, authController, authRoutes } from './modules/auth';
```

### Utilisation dans app.ts

```typescript
import express from 'express';
import { authRoutes } from './modules/auth';
import { rateLimiter, errorMiddleware } from './middleware';

const app = express();

app.use(express.json());
app.use(rateLimiter);

// Routes auth
app.use('/auth', authRoutes);

// Gestionnaire d'erreurs (TOUJOURS EN DERNIER)
app.use(errorMiddleware);
```

### API Endpoints

| Endpoint | Méthode | Auth | Body | Response |
|----------|---------|------|------|----------|
| `/auth/register` | POST | Non | `{ email, password, full_name, phone?, locale? }` | `{ user, tokens, tenant_id }` |
| `/auth/login` | POST | Non | `{ email, password }` | `{ user, tokens, tenant_id }` |
| `/auth/refresh` | POST | Non | `{ refresh_token }` | `{ tokens }` |
| `/auth/logout` | POST | Oui | - | `{ message }` |

---

## 📝 Créer un nouveau module

```typescript
// src/modules/product/product.service.ts
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';

export class ProductService {
  async getAll(tenantId: string) {
    return prisma.product.findMany({
      where: { tenantId }
    });
  }
}

export const productService = new ProductService();

// src/modules/product/product.controller.ts
import { Request, Response, NextFunction } from 'express';
import { productService } from './product.service';
import { successResponse } from '../../utils/response';

export class ProductController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user!.tenant_id!;
      const products = await productService.getAll(tenantId);
      return successResponse(res, products);
    } catch (error) {
      next(error);
    }
  }
}

export const productController = new ProductController();

// src/modules/product/product.routes.ts
import { Router } from 'express';
import { productController } from './product.controller';
import { authMiddleware, tenantMiddleware } from '../../middleware';

const router = Router();

router.get('/',
  authMiddleware,
  tenantMiddleware,
  productController.getAll.bind(productController)
);

export default router;

// src/modules/product/index.ts
export * from './product.service';
export * from './product.controller';
export { default as productRoutes } from './product.routes';
```

Puis dans app.ts:
```typescript
import { productRoutes } from './modules/product';
app.use('/api/products', productRoutes);
```

---

## 🎯 Patterns à suivre

### 1. Service Layer Pattern

Toujours séparer la logique métier (service) de la gestion HTTP (controller).

**Service:**
```typescript
async create(data: CreateData, tenantId: string) {
  // Logique métier pure
  // Retourne des données ou lance une erreur
}
```

**Controller:**
```typescript
async create(req: Request, res: Response, next: NextFunction) {
  try {
    const tenantId = req.user!.tenant_id!;
    const result = await service.create(req.body, tenantId);
    return successResponse(res, result, 201);
  } catch (error) {
    next(error);
  }
}
```

### 2. Error Handling

**Dans le service:**
```typescript
if (!resource) {
  throw new Error('RESOURCE_NOT_FOUND');
}
```

**Dans le controller:**
```typescript
try {
  // ...
} catch (error: any) {
  if (error.message === 'RESOURCE_NOT_FOUND') {
    return errorResponse(res, 'NOT_FOUND', 'Ressource introuvable', 404);
  }
  next(error); // Erreur inconnue → gestionnaire global
}
```

### 3. Validation

Toujours valider avec Zod avant d'appeler le service:

```typescript
// Dans @tijarti/shared/validators
export const createSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive()
});

// Dans la route
router.post('/', validateBody(createSchema), controller.create);
```

### 4. Logging

Logger les opérations importantes:

```typescript
logger.info('Product created', { productId, tenantId });
logger.error('Failed to create product', { error: error.message, tenantId });
```

---

## 🚨 Erreurs courantes

### 1. Oublier authMiddleware

```typescript
// ❌ FAUX
router.get('/profile', tenantMiddleware, controller.getProfile);

// ✅ CORRECT
router.get('/profile', authMiddleware, tenantMiddleware, controller.getProfile);
```

### 2. Oublier de bind le controller

```typescript
// ❌ FAUX (perd le contexte this)
router.get('/', controller.getAll);

// ✅ CORRECT
router.get('/', controller.getAll.bind(controller));
```

### 3. Ne pas passer l'erreur au gestionnaire

```typescript
// ❌ FAUX
catch (error) {
  return errorResponse(res, 'ERROR', 'Erreur interne', 500);
}

// ✅ CORRECT (laisse le gestionnaire global gérer)
catch (error) {
  next(error);
}
```

### 4. Oublier le tenant_id dans les requêtes DB

```typescript
// ❌ FAUX (retourne tous les produits de tous les tenants!)
const products = await prisma.product.findMany();

// ✅ CORRECT
const tenantId = req.user!.tenant_id!;
const products = await prisma.product.findMany({
  where: { tenantId }
});
```

---

## 📊 Response Formats

### Success Response

```typescript
return successResponse(res, data, 200);
```

Format:
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-07-09T...",
    "request_id": "uuid"
  }
}
```

### Error Response

```typescript
return errorResponse(res, 'ERROR_CODE', 'Message utilisateur', 400);
```

Format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Message utilisateur"
  },
  "meta": {
    "timestamp": "2026-07-09T...",
    "request_id": "uuid"
  }
}
```

### Error with Details

```typescript
return errorResponse(res, 'VALIDATION_ERROR', 'Données invalides', 400, [
  { field: 'email', message: 'Email invalide' }
]);
```

---

## 🔍 Debugging

### Vérifier les logs

```bash
# Logs console
npm run dev

# Logs fichiers
tail -f logs/combined.log
tail -f logs/error.log
```

### Tester les middlewares

```bash
# Sans token
curl http://localhost:3001/api/products

# Avec token
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/products

# Avec token + tenant
curl -H "Authorization: Bearer $TOKEN" \
     -H "X-Tenant-ID: $TENANT_ID" \
     http://localhost:3001/api/products
```

---

## 📚 Références

- **Documentation complète:** `MIDDLEWARES_AUTH.md`
- **Tests rapides:** `QUICK_TEST.md`
- **Status implémentation:** `IMPLEMENTATION_STATUS.md`
- **Code référence:** `CODE_COMPLET_MVP.md`

---

**Créé le:** 2026-07-09  
**Projet:** TIJARTI MVP
