# Middlewares et Module Auth - Backend API TIJARTI

> Documentation des middlewares globaux et du module d'authentification créés le 2026-07-09

---

## Structure créée

```
apps/api/src/
├── middleware/
│   ├── auth.middleware.ts          # Vérification JWT avec extraction user dans req.user
│   ├── tenant.middleware.ts        # Extraction tenant_id depuis header X-Tenant-ID
│   ├── error.middleware.ts         # Gestionnaire d'erreurs global (Zod, Prisma, etc.)
│   ├── rate-limit.middleware.ts    # Rate limiting avec express-rate-limit
│   ├── validation.middleware.ts    # Helpers validateBody() et validateQuery() avec Zod
│   └── index.ts                    # Export des middlewares
│
└── modules/
    └── auth/
        ├── auth.service.ts         # Logique métier: register, login, refresh token
        ├── auth.controller.ts      # Controllers Express pour les routes
        ├── auth.routes.ts          # Router Express avec validation Zod
        └── index.ts                # Export du module
```

---

## Middlewares

### 1. `auth.middleware.ts`

**Rôle:** Vérifier le token JWT et extraire les informations utilisateur.

**Utilisation:**
```typescript
import { authMiddleware } from './middleware';

router.get('/protected', authMiddleware, controller.action);
```

**Fonctionnement:**
- Extrait le token Bearer depuis l'header `Authorization`
- Vérifie la validité du token JWT
- Ajoute `req.user` avec les données du payload JWT (sub, email, role, tenant_id)
- Retourne 401 si le token est manquant ou invalide

### 2. `tenant.middleware.ts`

**Rôle:** Extraire et vérifier le tenant_id depuis les headers.

**Utilisation:**
```typescript
import { authMiddleware, tenantMiddleware } from './middleware';

router.get('/data', authMiddleware, tenantMiddleware, controller.action);
```

**Fonctionnement:**
- Vérifie que l'utilisateur est authentifié (req.user existe)
- Extrait le header `X-Tenant-ID`
- Ajoute `req.user.tenant_id` avec la valeur du header
- Retourne 400 si le tenant_id est manquant

### 3. `error.middleware.ts`

**Rôle:** Gestionnaire global des erreurs Express.

**Utilisation:**
```typescript
import { errorMiddleware } from './middleware';

app.use(errorMiddleware);
```

**Fonctionnalités:**
- Log automatique des erreurs avec Winston
- Gestion des erreurs Zod (validation) → 400 avec détails des champs
- Gestion des erreurs Prisma:
  - P2002 (contrainte unique) → 409 DUPLICATE_ERROR
  - P2025 (ressource non trouvée) → 404 NOT_FOUND
- Erreurs génériques → 500 INTERNAL_ERROR

### 4. `rate-limit.middleware.ts`

**Rôle:** Limiter le nombre de requêtes par fenêtre de temps.

**Utilisation:**
```typescript
import { rateLimiter } from './middleware';

app.use('/api', rateLimiter);
```

**Configuration:**
- Fenêtre: `RATE_LIMIT_WINDOW_MS` (défaut: 60000ms = 1 minute)
- Max requêtes: `RATE_LIMIT_MAX_REQUESTS` (défaut: 100)
- Support Redis (optionnel) via `getRedisClient()`
- Retourne 429 RATE_LIMIT_EXCEEDED si dépassé

### 5. `validation.middleware.ts`

**Rôle:** Valider les données entrantes avec Zod.

**Utilisation:**
```typescript
import { validateBody, validateQuery } from './middleware';
import { createProductSchema } from '@tijarti/shared';

router.post('/products', validateBody(createProductSchema), controller.create);
router.get('/products', validateQuery(searchQuerySchema), controller.search);
```

**Fonctionnalités:**
- `validateBody(schema)`: valide req.body
- `validateQuery(schema)`: valide req.query
- Parse automatiquement les données validées
- Passe les erreurs au gestionnaire d'erreurs global

---

## Module Auth

### Architecture

Le module Auth suit une architecture en 3 couches:

1. **Service** (`auth.service.ts`): Logique métier pure
2. **Controller** (`auth.controller.ts`): Mapping Express (req/res)
3. **Routes** (`auth.routes.ts`): Configuration des endpoints et middlewares

### Service (`auth.service.ts`)

**Méthodes:**

#### `register(data: RegisterData)`

Enregistre un nouvel utilisateur et crée automatiquement:
- Un compte utilisateur avec mot de passe hashé (bcrypt)
- Un tenant (commerce) associé
- Un membership OWNER pour le tenant

**Retourne:** `{ user, tokens, tenant_id }`

**Erreurs:**
- `DUPLICATE_EMAIL`: Email déjà utilisé

#### `login(credentials: LoginCredentials)`

Connecte un utilisateur existant:
- Vérifie l'email et le mot de passe
- Récupère le premier tenant accessible
- Met à jour `lastLoginAt`
- Génère les tokens JWT

**Retourne:** `{ user, tokens, tenant_id }`

**Erreurs:**
- `INVALID_CREDENTIALS`: Email ou mot de passe incorrect
- `NO_TENANT_ACCESS`: Aucun accès tenant trouvé

#### `refreshToken(refreshToken: string)`

Renouvelle l'access token:
- Vérifie le refresh token
- Génère un nouvel access token
- Génère un nouveau refresh token

**Retourne:** `AuthTokens`

**Erreurs:**
- `INVALID_TOKEN`: Token invalide ou expiré

**Helpers privés:**
- `generateTokensForUser()`: Génère access + refresh tokens
- `sanitizeUser()`: Retire le passwordHash avant de retourner l'utilisateur

### Controller (`auth.controller.ts`)

**Méthodes:**

- `register(req, res, next)`: POST /auth/register
- `login(req, res, next)`: POST /auth/login
- `refresh(req, res, next)`: POST /auth/refresh
- `logout(req, res, next)`: POST /auth/logout (juste un message de succès)

Chaque méthode:
1. Appelle le service correspondant
2. Log l'opération
3. Formate la réponse avec `successResponse()`
4. Gère les erreurs métier avec `errorResponse()`
5. Passe les erreurs inconnues au gestionnaire global

### Routes (`auth.routes.ts`)

**Endpoints:**

| Méthode | Route            | Middleware           | Description                    |
|---------|------------------|----------------------|--------------------------------|
| POST    | /auth/register   | validateBody         | Créer un compte                |
| POST    | /auth/login      | validateBody         | Se connecter                   |
| POST    | /auth/refresh    | validateBody         | Rafraîchir le token            |
| POST    | /auth/logout     | authMiddleware       | Se déconnecter (optionnel)     |

**Schémas de validation:**
- `/register`: `registerSchema` (email, password, full_name, phone?, locale?)
- `/login`: `loginSchema` (email, password)
- `/refresh`: `refreshTokenSchema` (refresh_token)

---

## Flux d'authentification

### 1. Inscription

```
Client → POST /auth/register
    {
      "email": "cheikh@example.com",
      "password": "motdepasse123",
      "full_name": "Cheikh Fall",
      "phone": "+22212345678",
      "locale": "fr"
    }

API → Validation (Zod)
    → Service.register()
        → Hash password (bcrypt)
        → Transaction Prisma:
            - Créer User (role: owner)
            - Créer Tenant (subscription: free)
            - Créer TenantMember (role: owner)
        → Générer tokens JWT
    → Log + Response

Client ← 201 Created
    {
      "success": true,
      "data": {
        "user": { id, email, full_name, role, ... },
        "tokens": {
          "access_token": "eyJ...",
          "refresh_token": "eyJ...",
          "expires_in": 900
        },
        "tenant_id": "uuid"
      }
    }
```

### 2. Connexion

```
Client → POST /auth/login
    {
      "email": "cheikh@example.com",
      "password": "motdepasse123"
    }

API → Validation (Zod)
    → Service.login()
        → Chercher User par email
        → Comparer password (bcrypt)
        → Récupérer tenantMemberships
        → Update lastLoginAt
        → Générer tokens JWT
    → Log + Response

Client ← 200 OK
    {
      "success": true,
      "data": {
        "user": { ... },
        "tokens": { ... },
        "tenant_id": "uuid"
      }
    }
```

### 3. Requête protégée

```
Client → GET /api/products
    Headers:
      Authorization: Bearer eyJ...
      X-Tenant-ID: uuid

API → authMiddleware
        → Vérifier token JWT
        → req.user = { sub, email, role, exp }
    → tenantMiddleware
        → Vérifier req.user existe
        → Extraire X-Tenant-ID
        → req.user.tenant_id = uuid
    → Controller
        → Accéder à req.user.tenant_id
        → Filtrer données par tenant
    → Response

Client ← 200 OK { data: [...] }
```

### 4. Rafraîchissement token

```
Client → POST /auth/refresh
    {
      "refresh_token": "eyJ..."
    }

API → Validation (Zod)
    → Service.refreshToken()
        → Vérifier refresh token
        → Chercher User
        → Générer nouveaux tokens
    → Response

Client ← 200 OK
    {
      "success": true,
      "data": {
        "tokens": {
          "access_token": "eyJ...",
          "refresh_token": "eyJ...",
          "expires_in": 900
        }
      }
    }
```

---

## Types utilisés

### Types depuis `@tijarti/shared`

**User types:**
```typescript
interface User extends BaseEntity {
  email: string;
  phone?: string | null;
  full_name: string;
  role: UserRole;
  locale: string;
  last_login_at?: Date | null;
  email_verified_at?: Date | null;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  locale?: string;
}

interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

interface JWTPayload {
  sub: string;
  email: string;
  tenant_id?: string;
  role: UserRole;
  exp: number;
}
```

**Common types:**
```typescript
enum UserRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  CASHIER = 'cashier',
  VIEWER = 'viewer'
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ResponseMeta;
}

interface ApiError {
  code: string;
  message: string;
  details?: any[];
}
```

### Extension Express

```typescript
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}
```

---

## Configuration requise

### Variables d'environnement

```env
# JWT
JWT_SECRET=votre_secret_au_moins_32_caracteres_ici
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=votre_refresh_secret_au_moins_32_caracteres
JWT_REFRESH_EXPIRES_IN=30d

# Rate limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/tijarti

# Redis (optionnel)
REDIS_URL=redis://localhost:6379
```

### Dépendances NPM

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "express-rate-limit": "^7.1.5",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "zod": "^3.22.4",
    "winston": "^3.11.0",
    "uuid": "^9.0.1",
    "@prisma/client": "^5.8.0",
    "redis": "^4.6.11"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/bcryptjs": "^2.4.6",
    "@types/uuid": "^9.0.7"
  }
}
```

---

## Utilisation dans app.ts

```typescript
import express from 'express';
import { rateLimiter, errorMiddleware } from './middleware';
import { authRoutes } from './modules/auth';

const app = express();

// Middlewares globaux
app.use(express.json());
app.use(rateLimiter);

// Routes
app.use('/auth', authRoutes);

// Gestionnaire d'erreurs (TOUJOURS EN DERNIER)
app.use(errorMiddleware);

export default app;
```

---

## Tests recommandés

### Test du flow complet

```bash
# 1. Register
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Test User",
    "locale": "fr"
  }'

# Réponse: { user, tokens, tenant_id }

# 2. Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# 3. Requête protégée
curl -X GET http://localhost:3001/api/products \
  -H "Authorization: Bearer <access_token>" \
  -H "X-Tenant-ID: <tenant_id>"

# 4. Refresh token
curl -X POST http://localhost:3001/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "<refresh_token>"
  }'
```

### Cas d'erreur à tester

- Email déjà utilisé → 409 DUPLICATE_EMAIL
- Credentials invalides → 401 INVALID_CREDENTIALS
- Token manquant → 401 UNAUTHORIZED
- Token invalide/expiré → 401 INVALID_TOKEN
- Tenant ID manquant → 400 TENANT_REQUIRED
- Données invalides → 400 VALIDATION_ERROR
- Rate limit dépassé → 429 RATE_LIMIT_EXCEEDED

---

## Sécurité

### Bonnes pratiques implémentées

1. **Mots de passe:**
   - Hash avec bcrypt (10 rounds)
   - Jamais stocké en clair
   - Jamais retourné dans les réponses

2. **JWT:**
   - Access token court (15min)
   - Refresh token long (30 jours)
   - Secrets >= 32 caractères

3. **Rate limiting:**
   - 100 requêtes/minute par défaut
   - Peut être customisé par route

4. **Validation:**
   - Zod pour toutes les entrées
   - Sanitization automatique

5. **Logs:**
   - Winston pour traçabilité
   - Pas de données sensibles loguées

6. **Erreurs:**
   - Messages génériques côté client
   - Détails complets dans les logs

### Améliorations possibles

- Refresh token rotation (nouveau refresh à chaque utilisation)
- Refresh token stocké en base (révocation possible)
- Cookie HttpOnly pour refresh token (plus sécurisé que body)
- Email verification (emailVerifiedAt)
- 2FA (two-factor authentication)
- Rate limiting par IP + par user
- Captcha sur login après X tentatives échouées
- Audit log des actions sensibles

---

## Prochaines étapes

1. Créer les modules métier (Product, Sale, Customer, Inventory)
2. Créer app.ts et server.ts pour démarrer l'API
3. Configurer les scripts de démarrage (dev, build, start)
4. Tester l'API avec Postman/curl
5. Documenter l'API avec Swagger/OpenAPI (optionnel)
6. Implémenter les tests unitaires et d'intégration

---

**Créé le:** 2026-07-09  
**Auteur:** Claude Code  
**Projet:** TIJARTI MVP
