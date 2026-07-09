# TIJARTI - Architecture Technique Complète

> MVP Production-Ready pour millions d'utilisateurs
> Date: 2026-07-09

---

## 1. Vue d'ensemble du système

### Vision produit
Application de gestion généraliste pour petites activités économiques (boutiques, ateliers, artisans, revendeurs) en Afrique francophone, avec focus sur la Mauritanie.

### Problèmes adressés
1. Valorisation du stock invisible/non suivie
2. Prix d'achat oubliés au fil du temps
3. Ventes à crédit non tracées
4. Impossibilité de suivre l'activité à distance

### Contraintes contextuelles critiques
- **Connectivité instable** → Architecture offline-first obligatoire
- **Appareils bas de gamme** → PWA légère + optimisation performance
- **Multilinguisme** → Français + Arabe (RTL) + Wolof
- **Conformité OHADA** → Respect normes comptables 17 pays
- **Multi-devise** → MRU (Ouguiya) + XOF (FCFA) + autres

---

## 2. Stack Technique

### Choix stratégiques

**Backend**
- **Runtime**: Node.js 20 LTS (performance + écosystème mature)
- **Framework**: Express.js (minimaliste, battle-tested)
- **Langage**: TypeScript (typage fort, maintenance)
- **ORM**: Prisma (type-safe, migrations, génération client)

**Base de données**
- **Principal**: PostgreSQL 16 (ACID, JSON, full-text search)
- **Cache**: Redis 7 (sessions, queues, rate limiting)
- **Recherche**: PostgreSQL Full-Text (éviter Elasticsearch au début)

**Frontend Web**
- **Framework**: Next.js 14 (App Router, RSC, PWA)
- **UI**: React 18 + shadcn/ui (accessible, customizable)
- **State**: Zustand (simple, performant)
- **Offline**: Workbox + IndexedDB
- **i18n**: next-intl (SSR, RTL support)

**Mobile Native** (Phase 2)
- React Native + Expo (code sharing avec web)

**Infrastructure**
- **Conteneurisation**: Docker + Docker Compose
- **Orchestration**: Kubernetes (production) / Railway (MVP)
- **CDN**: Cloudflare (cache global, DDoS protection)
- **Monitoring**: Sentry (errors) + Grafana/Prometheus (metrics)
- **Logging**: Winston + Loki

**DevOps**
- **CI/CD**: GitHub Actions
- **Tests**: Jest (unit) + Playwright (E2E)
- **Qualité**: ESLint + Prettier + Husky
- **Documentation**: OpenAPI 3.1 (Swagger)

---

## 3. Architecture du système

### Pattern: Modular Monolith → Microservices ready

```
┌─────────────────────────────────────────────────────────────────┐
│                         Load Balancer                            │
│                    (Cloudflare / NGINX)                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│   CDN Static   │  │   API Gateway   │  │  WebSocket     │
│   (Next.js)    │  │  (Express + JWT)│  │  (Socket.io)   │
└────────────────┘  └────────┬────────┘  └────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│  Auth Module   │  │  Business Logic │  │  Queue Worker  │
│  (JWT + RBAC)  │  │   (Services)    │  │  (Bull MQ)     │
└────────────────┘  └────────┬────────┘  └────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│  PostgreSQL    │  │     Redis       │  │   S3 Storage   │
│  (Master/Rep)  │  │   (Cache/Jobs)  │  │   (Uploads)    │
└────────────────┘  └─────────────────┘  └────────────────┘
```

### Modules métier (Bounded Contexts)

```
src/
├── modules/
│   ├── auth/          # Authentification, autorisations
│   ├── tenant/        # Gestion multi-boutique (SaaS)
│   ├── inventory/     # Stock, produits, catégories
│   ├── sales/         # Ventes, factures, encaissements
│   ├── credit/        # Crédits clients, relances
│   ├── accounting/    # Journaux, grand livre (OHADA)
│   ├── reporting/     # Tableaux de bord, exports
│   └── sync/          # Synchronisation offline
```

Chaque module est autonome:
- Routes
- Services (business logic)
- Repositories (data access)
- Validators (Zod schemas)
- Tests

---

## 4. Modèle de données (PostgreSQL)

### Principes
- **Multi-tenant**: colonne `tenant_id` partout (isolation)
- **Audit trail**: `created_at`, `updated_at`, `deleted_at` (soft delete)
- **Optimistic locking**: colonne `version` (gestion conflits offline)
- **Full-text search**: colonnes `search_vector` (tsvector)

### Schéma principal

```sql
-- Tenants (boutiques/activités)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  owner_id UUID NOT NULL REFERENCES users(id),
  settings JSONB DEFAULT '{}',
  subscription_plan VARCHAR(50) DEFAULT 'free',
  subscription_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Utilisateurs
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  locale VARCHAR(10) DEFAULT 'fr',
  last_login_at TIMESTAMPTZ,
  email_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Membres d'une boutique
CREATE TABLE tenant_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL, -- owner, manager, cashier, viewer
  permissions JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, user_id)
);

-- Produits
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sku VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES product_categories(id),
  unit VARCHAR(50) DEFAULT 'unit', -- unit, kg, l, m, etc.
  has_stock BOOLEAN DEFAULT true,
  image_url TEXT,
  search_vector TSVECTOR,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INT DEFAULT 1,
  UNIQUE(tenant_id, sku)
);

-- Index full-text search
CREATE INDEX idx_products_search ON products USING GIN(search_vector);
CREATE INDEX idx_products_tenant ON products(tenant_id, deleted_at);

-- Catégories produits
CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  parent_id UUID REFERENCES product_categories(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, name, parent_id)
);

-- Mouvements de stock (event sourcing)
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  type VARCHAR(50) NOT NULL, -- purchase, sale, adjustment, return, loss
  quantity DECIMAL(15,3) NOT NULL,
  unit_cost DECIMAL(15,2), -- prix d'achat unitaire
  unit_price DECIMAL(15,2), -- prix de vente unitaire (si vente)
  reference_type VARCHAR(50), -- sale_id, purchase_id, etc.
  reference_id UUID,
  notes TEXT,
  performed_by UUID REFERENCES users(id),
  performed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  version INT DEFAULT 1
);

CREATE INDEX idx_stock_movements_product ON stock_movements(product_id, performed_at);
CREATE INDEX idx_stock_movements_tenant ON stock_movements(tenant_id, performed_at);

-- Vue matérialisée: stock actuel par produit
CREATE MATERIALIZED VIEW current_stock AS
SELECT 
  product_id,
  tenant_id,
  SUM(CASE 
    WHEN type IN ('purchase', 'adjustment', 'return') THEN quantity
    WHEN type IN ('sale', 'loss') THEN -quantity
    ELSE 0
  END) as quantity,
  COALESCE(
    (SELECT unit_cost FROM stock_movements sm2 
     WHERE sm2.product_id = sm.product_id 
       AND sm2.unit_cost IS NOT NULL 
     ORDER BY performed_at DESC LIMIT 1),
    0
  ) as last_unit_cost,
  MAX(performed_at) as last_movement_at
FROM stock_movements sm
WHERE deleted_at IS NULL
GROUP BY product_id, tenant_id;

CREATE UNIQUE INDEX idx_current_stock_product ON current_stock(product_id);
CREATE INDEX idx_current_stock_tenant ON current_stock(tenant_id);

-- Clients
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  notes TEXT,
  credit_limit DECIMAL(15,2) DEFAULT 0,
  search_vector TSVECTOR,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INT DEFAULT 1
);

CREATE INDEX idx_customers_search ON customers USING GIN(search_vector);
CREATE INDEX idx_customers_tenant ON customers(tenant_id, deleted_at);

-- Ventes
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id),
  total_amount DECIMAL(15,2) NOT NULL,
  paid_amount DECIMAL(15,2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'MRU',
  status VARCHAR(50) DEFAULT 'pending', -- pending, paid, partial, cancelled
  payment_method VARCHAR(50), -- cash, credit, mobile_money, bank_transfer
  notes TEXT,
  sold_by UUID REFERENCES users(id),
  sold_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INT DEFAULT 1
);

CREATE INDEX idx_sales_tenant ON sales(tenant_id, sold_at);
CREATE INDEX idx_sales_customer ON sales(customer_id, sold_at);
CREATE INDEX idx_sales_status ON sales(tenant_id, status, sold_at);

-- Lignes de vente
CREATE TABLE sale_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity DECIMAL(15,3) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  unit_cost DECIMAL(15,2), -- pour calcul marge
  subtotal DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sale_items_sale ON sale_items(sale_id);
CREATE INDEX idx_sale_items_product ON sale_items(product_id);

-- Paiements (pour suivi crédits)
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sale_id UUID REFERENCES sales(id),
  customer_id UUID REFERENCES customers(id),
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'MRU',
  method VARCHAR(50) NOT NULL, -- cash, mobile_money, bank_transfer
  reference VARCHAR(100),
  notes TEXT,
  received_by UUID REFERENCES users(id),
  received_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_sale ON payments(sale_id);
CREATE INDEX idx_payments_customer ON payments(customer_id, received_at);
CREATE INDEX idx_payments_tenant ON payments(tenant_id, received_at);

-- Événements de synchronisation (offline-first)
CREATE TABLE sync_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  operation VARCHAR(20) NOT NULL, -- create, update, delete
  payload JSONB NOT NULL,
  client_timestamp TIMESTAMPTZ NOT NULL,
  server_timestamp TIMESTAMPTZ DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'pending', -- pending, synced, conflict, error
  conflict_resolution JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sync_events_tenant ON sync_events(tenant_id, status, server_timestamp);
CREATE INDEX idx_sync_events_entity ON sync_events(entity_type, entity_id);
```

### Stratégie de scalabilité base de données

1. **Partitionnement horizontal** (sharding par tenant_id)
```sql
-- Exemple partition par range de tenant_id
CREATE TABLE sales_shard_1 PARTITION OF sales
  FOR VALUES FROM ('00000000-0000-0000-0000-000000000000') 
                TO ('40000000-0000-0000-0000-000000000000');
```

2. **Read replicas** (lecture depuis répliques)
```
Master (Write) → Replica 1, Replica 2, Replica 3 (Read)
```

3. **Connection pooling** (PgBouncer)
```
Application → PgBouncer (500 max) → PostgreSQL (100 real)
```

---

## 5. API REST Architecture

### Principes
- **RESTful** strict (HTTP verbs, status codes)
- **Versioning**: `/api/v1/...`
- **Pagination**: cursor-based (scalable)
- **Filtering**: query params standard
- **Rate limiting**: 100 req/min (free), 1000 req/min (premium)
- **CORS**: whitelist strict
- **Documentation**: OpenAPI 3.1 auto-générée

### Structure endpoints

```
Base URL: https://api.tijarti.com/v1

┌─────────────────────────────────────────────────────────────┐
│ AUTH                                                        │
├─────────────────────────────────────────────────────────────┤
POST   /auth/register              # Inscription
POST   /auth/login                 # Connexion (JWT)
POST   /auth/refresh               # Refresh token
POST   /auth/logout                # Déconnexion
POST   /auth/forgot-password       # Reset password
POST   /auth/verify-email          # Vérification email

┌─────────────────────────────────────────────────────────────┐
│ TENANTS (Boutiques)                                         │
├─────────────────────────────────────────────────────────────┤
GET    /tenants                    # Liste mes boutiques
POST   /tenants                    # Créer boutique
GET    /tenants/:id                # Détails boutique
PATCH  /tenants/:id                # Modifier boutique
DELETE /tenants/:id                # Supprimer boutique
GET    /tenants/:id/members        # Liste membres
POST   /tenants/:id/members        # Inviter membre
DELETE /tenants/:id/members/:uid   # Retirer membre

┌─────────────────────────────────────────────────────────────┐
│ PRODUCTS                                                    │
├─────────────────────────────────────────────────────────────┤
GET    /products                   # Liste produits
POST   /products                   # Créer produit
GET    /products/:id               # Détails produit
PATCH  /products/:id               # Modifier produit
DELETE /products/:id               # Supprimer produit (soft)
GET    /products/search            # Recherche full-text

Query params:
?page=1&limit=20&category=uuid&q=search&sort=name:asc

┌─────────────────────────────────────────────────────────────┐
│ INVENTORY (Stock)                                           │
├─────────────────────────────────────────────────────────────┤
GET    /inventory                  # État stock actuel
GET    /inventory/:productId       # Stock d'un produit
POST   /inventory/movements        # Enregistrer mouvement
GET    /inventory/movements        # Historique mouvements
GET    /inventory/low-stock        # Alertes stock bas
POST   /inventory/bulk-import      # Import CSV

┌─────────────────────────────────────────────────────────────┐
│ SALES                                                       │
├─────────────────────────────────────────────────────────────┤
GET    /sales                      # Liste ventes
POST   /sales                      # Créer vente
GET    /sales/:id                  # Détails vente
PATCH  /sales/:id                  # Modifier vente
DELETE /sales/:id                  # Annuler vente
POST   /sales/:id/payments         # Enregistrer paiement
GET    /sales/stats                # Stats ventes (CA, marge)

┌─────────────────────────────────────────────────────────────┐
│ CUSTOMERS                                                   │
├─────────────────────────────────────────────────────────────┤
GET    /customers                  # Liste clients
POST   /customers                  # Créer client
GET    /customers/:id              # Détails client
PATCH  /customers/:id              # Modifier client
DELETE /customers/:id              # Supprimer client
GET    /customers/:id/balance      # Solde crédit client
GET    /customers/:id/sales        # Historique achats

┌─────────────────────────────────────────────────────────────┐
│ REPORTS                                                     │
├─────────────────────────────────────────────────────────────┤
GET    /reports/dashboard          # KPIs principal
GET    /reports/sales              # Rapport ventes
GET    /reports/inventory          # Rapport stock
GET    /reports/customers          # Rapport clients
GET    /reports/profit-loss        # Compte de résultat
POST   /reports/export             # Export Excel/PDF

┌─────────────────────────────────────────────────────────────┐
│ SYNC (Offline)                                              │
├─────────────────────────────────────────────────────────────┤
POST   /sync/push                  # Push changements locaux
GET    /sync/pull                  # Pull changements serveur
GET    /sync/status                # État synchronisation
POST   /sync/resolve-conflict      # Résoudre conflit
```

### Format réponse standard

**Succès**
```json
{
  "success": true,
  "data": { /* payload */ },
  "meta": {
    "timestamp": "2026-07-09T10:30:00Z",
    "request_id": "uuid"
  }
}
```

**Pagination**
```json
{
  "success": true,
  "data": [ /* items */ ],
  "pagination": {
    "cursor": "encoded_cursor",
    "has_more": true,
    "total": 1250
  }
}
```

**Erreur**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Le nom du produit est requis",
    "details": [
      {
        "field": "name",
        "message": "Required field"
      }
    ]
  },
  "meta": {
    "timestamp": "2026-07-09T10:30:00Z",
    "request_id": "uuid"
  }
}
```

---

## 6. Architecture Frontend (Next.js PWA)

### Structure

```
apps/web/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/            # Routes publiques
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/       # Routes protégées
│   │   ├── layout.tsx     # Layout avec sidebar
│   │   ├── page.tsx       # Dashboard principal
│   │   ├── products/
│   │   ├── sales/
│   │   ├── customers/
│   │   ├── inventory/
│   │   └── reports/
│   ├── api/               # API routes (proxy backend)
│   └── layout.tsx         # Root layout
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── forms/             # Formulaires réutilisables
│   ├── layouts/           # Layout components
│   └── charts/            # Graphiques (recharts)
├── lib/
│   ├── api.ts             # Client API (fetch wrapper)
│   ├── auth.ts            # Auth helpers
│   ├── db.ts              # IndexedDB wrapper (offline)
│   ├── sync.ts            # Sync logic
│   └── utils.ts           # Utilities
├── hooks/
│   ├── use-auth.ts
│   ├── use-products.ts
│   ├── use-sales.ts
│   └── use-offline.ts
├── stores/                # Zustand stores
│   ├── auth.ts
│   ├── ui.ts
│   └── sync.ts
├── public/
│   ├── manifest.json      # PWA manifest
│   ├── sw.js              # Service Worker
│   └── icons/
└── styles/
    └── globals.css        # Tailwind + custom
```

### Features PWA critiques

**1. Service Worker (Workbox)**
```js
// sw.js généré automatiquement
workbox.routing.registerRoute(
  /^https:\/\/api\.tijarti\.com/,
  new workbox.strategies.NetworkFirst({
    cacheName: 'api-cache',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 5 * 60, // 5 minutes
      }),
    ],
  })
);
```

**2. IndexedDB (Dexie.js)**
```typescript
// lib/db.ts
import Dexie from 'dexie';

class TijartiDB extends Dexie {
  products: Dexie.Table<Product, string>;
  sales: Dexie.Table<Sale, string>;
  syncQueue: Dexie.Table<SyncEvent, string>;

  constructor() {
    super('TijartiDB');
    this.version(1).stores({
      products: 'id, tenantId, name, sku',
      sales: 'id, tenantId, invoiceNumber, soldAt',
      syncQueue: '++id, status, createdAt'
    });
  }
}

export const db = new TijartiDB();
```

**3. Sync Strategy**
```typescript
// lib/sync.ts
export async function syncChanges() {
  const queue = await db.syncQueue
    .where('status')
    .equals('pending')
    .toArray();

  for (const event of queue) {
    try {
      await api.post('/sync/push', event);
      await db.syncQueue.update(event.id, { status: 'synced' });
    } catch (error) {
      if (error.code === 'CONFLICT') {
        // Gérer conflit
        await handleConflict(event, error.serverData);
      } else {
        await db.syncQueue.update(event.id, { status: 'error' });
      }
    }
  }
}
```

---

## 7. Sécurité

### Authentification JWT

**Access Token** (15 min)
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "tenant_id": "current_tenant",
  "role": "manager",
  "exp": 1720523400
}
```

**Refresh Token** (30 jours, stocké HttpOnly cookie)

**Flow**
```
1. Login → Access Token (header) + Refresh Token (cookie)
2. API call → Bearer Access Token
3. Access expired → Auto-refresh via interceptor
4. Refresh expired → Re-login
```

### RBAC (Role-Based Access Control)

**Rôles**
- `owner`: Tous droits
- `manager`: Gestion complète sauf facturation
- `cashier`: Ventes + stock uniquement
- `viewer`: Lecture seule

**Permissions granulaires**
```json
{
  "products": ["read", "write", "delete"],
  "sales": ["read", "write"],
  "reports": ["read"]
}
```

### Protection attaques

**Rate Limiting** (express-rate-limit + Redis)
```typescript
const limiter = rateLimit({
  store: new RedisStore({ client: redis }),
  windowMs: 60 * 1000, // 1 min
  max: 100, // 100 req/min
  standardHeaders: true,
  legacyHeaders: false,
});
```

**SQL Injection** → Prisma ORM (prepared statements)
**XSS** → Sanitization (DOMPurify côté client)
**CSRF** → SameSite cookies + CSRF tokens
**CORS** → Whitelist stricte domaines

---

## 8. Monitoring & Observabilité

### Metrics (Prometheus)
- Latence API (p50, p95, p99)
- Taux d'erreur
- Throughput (req/s)
- Utilisation DB (connections, queries)

### Logs (Winston + Loki)
```typescript
logger.info('Sale created', {
  sale_id: sale.id,
  tenant_id: sale.tenantId,
  amount: sale.totalAmount,
  user_id: req.user.id
});
```

### Error Tracking (Sentry)
- Capture erreurs backend + frontend
- Release tracking
- Performance monitoring

### Dashboards (Grafana)
- Santé infrastructure
- KPIs business (CA, ventes/jour)
- Alertes automatiques

---

## 9. Déploiement Production

### Infrastructure recommandée (Phase 1: Railway)

**Pourquoi Railway pour MVP**
- Déploiement Git-based (push → deploy)
- PostgreSQL + Redis inclus
- Scale horizontal automatique
- $5-20/mois (gratuit 500h/mois)
- Support Afrique

**Stack déployée**
```
railway.app/
├── api-service (Node.js)
├── web-service (Next.js)
├── postgres-db
├── redis-cache
└── cron-jobs (workers)
```

### Infrastructure scalable (Phase 2: Kubernetes)

```yaml
# kubernetes/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tijarti-api
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
  template:
    spec:
      containers:
      - name: api
        image: tijarti/api:latest
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: tijarti-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: tijarti-api
  minReplicas: 3
  maxReplicas: 50
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm test
      - run: npm run test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: docker/build-push-action@v4
        with:
          push: true
          tags: tijarti/api:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - run: kubectl set image deployment/tijarti-api api=tijarti/api:${{ github.sha }}
      - run: kubectl rollout status deployment/tijarti-api
```

---

## 10. Scalabilité: 0 → 1M utilisateurs

### Tier 1: 0-1K utilisateurs (MVP actuel)
- **Infra**: Railway single region
- **DB**: PostgreSQL 1 instance (10GB)
- **Cache**: Redis 1 instance
- **CDN**: Cloudflare Free
- **Cost**: ~$20-50/mois

### Tier 2: 1K-10K utilisateurs
- **Infra**: Railway multi-region ou migrate Kubernetes
- **DB**: PostgreSQL avec 1 read replica
- **Cache**: Redis cluster (3 nodes)
- **CDN**: Cloudflare Pro
- **Cost**: ~$200-500/mois

### Tier 3: 10K-100K utilisateurs
- **Infra**: Kubernetes multi-region (3 zones)
- **DB**: PostgreSQL master + 3 replicas (partitionnement)
- **Cache**: Redis Cluster (6 nodes, sharding)
- **CDN**: Cloudflare Business
- **Monitoring**: Grafana Cloud
- **Cost**: ~$2K-5K/mois

### Tier 4: 100K-1M utilisateurs
- **Infra**: Kubernetes auto-scaling (10-100 pods)
- **DB**: PostgreSQL sharding (5 shards) + TimescaleDB (timeseries)
- **Cache**: Redis Cluster (12 nodes) + Memcached
- **Search**: Elasticsearch cluster
- **CDN**: Cloudflare Enterprise + edge computing
- **Queue**: Kafka (high-throughput)
- **Cost**: ~$20K-50K/mois

### Tier 5: 1M+ utilisateurs
- **Infra**: Multi-cloud (AWS + GCP), auto-scaling global
- **DB**: Sharding avancé + CockroachDB (distributed SQL)
- **Cache**: Multi-layer (Redis + CDN edge)
- **Microservices**: Split monolithe (8-10 services)
- **Event Streaming**: Kafka + CQRS pattern
- **Cost**: $100K+/mois

---

## 11. Prochaines étapes (Roadmap technique)

### Phase 1: MVP Core (4-6 semaines)
- [ ] Setup infrastructure (Railway + GitHub Actions)
- [ ] Auth + multi-tenant
- [ ] CRUD produits + catégories
- [ ] Gestion stock (mouvements)
- [ ] Ventes + paiements
- [ ] Dashboard basique
- [ ] PWA offline-first
- [ ] Tests E2E critiques

### Phase 2: Production Ready (4 semaines)
- [ ] Gestion crédits clients avancée
- [ ] Rapports comptables OHADA
- [ ] Export Excel/PDF
- [ ] Multi-devise (MRU, XOF)
- [ ] i18n (Français, Arabe)
- [ ] Monitoring complet (Sentry, Grafana)
- [ ] Documentation API (Swagger)

### Phase 3: Scale & Mobile (8 semaines)
- [ ] Application mobile React Native
- [ ] Optimisation performance (caching agressif)
- [ ] Partitionnement DB
- [ ] Webhooks pour intégrations
- [ ] API publique pour développeurs
- [ ] Système de plugins

---

## Conclusion

Cette architecture est conçue pour:
✅ **Démarrer rapidement** (MVP en 4-6 semaines)
✅ **Fonctionner offline** (contexte africain)
✅ **Scaler progressivement** (0 → 1M utilisateurs)
✅ **Réduire coûts initiaux** ($20/mois MVP)
✅ **Respecter normes OHADA** (conformité régionale)

**Next step**: Implémenter le code de base (voir dossier `/code`).
