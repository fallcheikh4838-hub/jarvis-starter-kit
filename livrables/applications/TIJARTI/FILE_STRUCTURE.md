# TIJARTI - Structure complète des fichiers

```
tijarti/
├── .github/
│   └── workflows/
│       ├── ci.yml                      # Tests automatiques
│       ├── deploy-api.yml              # Déploiement backend
│       └── deploy-web.yml              # Déploiement frontend
│
├── apps/
│   ├── api/                            # Backend Node.js/Express
│   │   ├── src/
│   │   │   ├── index.ts                # Point d'entrée
│   │   │   ├── app.ts                  # Configuration Express
│   │   │   ├── server.ts               # Serveur HTTP
│   │   │   ├── config/
│   │   │   │   ├── database.ts
│   │   │   │   ├── redis.ts
│   │   │   │   └── env.ts
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── auth.routes.ts
│   │   │   │   │   ├── auth.validator.ts
│   │   │   │   │   └── auth.test.ts
│   │   │   │   ├── tenant/
│   │   │   │   │   ├── tenant.controller.ts
│   │   │   │   │   ├── tenant.service.ts
│   │   │   │   │   ├── tenant.routes.ts
│   │   │   │   │   └── tenant.repository.ts
│   │   │   │   ├── product/
│   │   │   │   │   ├── product.controller.ts
│   │   │   │   │   ├── product.service.ts
│   │   │   │   │   ├── product.routes.ts
│   │   │   │   │   ├── product.repository.ts
│   │   │   │   │   └── product.validator.ts
│   │   │   │   ├── inventory/
│   │   │   │   │   ├── inventory.controller.ts
│   │   │   │   │   ├── inventory.service.ts
│   │   │   │   │   ├── inventory.routes.ts
│   │   │   │   │   └── stock-movement.repository.ts
│   │   │   │   ├── sale/
│   │   │   │   │   ├── sale.controller.ts
│   │   │   │   │   ├── sale.service.ts
│   │   │   │   │   ├── sale.routes.ts
│   │   │   │   │   └── sale.repository.ts
│   │   │   │   ├── customer/
│   │   │   │   │   ├── customer.controller.ts
│   │   │   │   │   ├── customer.service.ts
│   │   │   │   │   ├── customer.routes.ts
│   │   │   │   │   └── customer.repository.ts
│   │   │   │   ├── report/
│   │   │   │   │   ├── report.controller.ts
│   │   │   │   │   ├── report.service.ts
│   │   │   │   │   └── report.routes.ts
│   │   │   │   └── sync/
│   │   │   │       ├── sync.controller.ts
│   │   │   │       ├── sync.service.ts
│   │   │   │       └── sync.routes.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts
│   │   │   │   ├── tenant.middleware.ts
│   │   │   │   ├── validation.middleware.ts
│   │   │   │   ├── error.middleware.ts
│   │   │   │   └── rate-limit.middleware.ts
│   │   │   ├── utils/
│   │   │   │   ├── logger.ts
│   │   │   │   ├── jwt.ts
│   │   │   │   ├── hash.ts
│   │   │   │   └── response.ts
│   │   │   └── types/
│   │   │       ├── express.d.ts
│   │   │       └── index.ts
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── seed.ts
│   │   │   └── migrations/
│   │   ├── tests/
│   │   │   ├── setup.ts
│   │   │   ├── integration/
│   │   │   └── e2e/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   └── .env.example
│   │
│   └── web/                            # Frontend Next.js
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx
│       │   ├── globals.css
│       │   ├── (auth)/
│       │   │   ├── login/
│       │   │   │   └── page.tsx
│       │   │   └── register/
│       │   │       └── page.tsx
│       │   └── (dashboard)/
│       │       ├── layout.tsx
│       │       ├── page.tsx             # Dashboard
│       │       ├── products/
│       │       │   ├── page.tsx
│       │       │   ├── new/page.tsx
│       │       │   └── [id]/page.tsx
│       │       ├── inventory/
│       │       │   ├── page.tsx
│       │       │   └── movements/page.tsx
│       │       ├── sales/
│       │       │   ├── page.tsx
│       │       │   ├── new/page.tsx
│       │       │   └── [id]/page.tsx
│       │       ├── customers/
│       │       │   ├── page.tsx
│       │       │   ├── new/page.tsx
│       │       │   └── [id]/page.tsx
│       │       └── reports/
│       │           ├── page.tsx
│       │           ├── sales/page.tsx
│       │           └── inventory/page.tsx
│       ├── components/
│       │   ├── ui/                     # shadcn/ui
│       │   │   ├── button.tsx
│       │   │   ├── input.tsx
│       │   │   ├── table.tsx
│       │   │   ├── dialog.tsx
│       │   │   └── ...
│       │   ├── layouts/
│       │   │   ├── sidebar.tsx
│       │   │   ├── header.tsx
│       │   │   └── mobile-nav.tsx
│       │   ├── forms/
│       │   │   ├── product-form.tsx
│       │   │   ├── sale-form.tsx
│       │   │   └── customer-form.tsx
│       │   ├── charts/
│       │   │   ├── sales-chart.tsx
│       │   │   ├── inventory-chart.tsx
│       │   │   └── revenue-chart.tsx
│       │   └── shared/
│       │       ├── offline-indicator.tsx
│       │       ├── sync-status.tsx
│       │       └── loading-spinner.tsx
│       ├── lib/
│       │   ├── api.ts                  # Client API
│       │   ├── auth.ts
│       │   ├── db.ts                   # IndexedDB
│       │   ├── sync.ts                 # Sync offline
│       │   ├── utils.ts
│       │   └── constants.ts
│       ├── hooks/
│       │   ├── use-auth.ts
│       │   ├── use-products.ts
│       │   ├── use-sales.ts
│       │   ├── use-customers.ts
│       │   ├── use-offline.ts
│       │   └── use-sync.ts
│       ├── stores/
│       │   ├── auth-store.ts
│       │   ├── ui-store.ts
│       │   └── sync-store.ts
│       ├── public/
│       │   ├── manifest.json
│       │   ├── sw.js
│       │   ├── icons/
│       │   │   ├── icon-192.png
│       │   │   ├── icon-512.png
│       │   │   └── favicon.ico
│       │   └── locales/
│       │       ├── fr.json
│       │       └── ar.json
│       ├── next.config.js
│       ├── tailwind.config.js
│       ├── package.json
│       ├── tsconfig.json
│       └── Dockerfile
│
├── packages/                           # Code partagé
│   ├── shared/                         # Types partagés
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── product.ts
│   │   │   │   ├── sale.ts
│   │   │   │   ├── customer.ts
│   │   │   │   └── index.ts
│   │   │   └── validators/
│   │   │       ├── product.schema.ts
│   │   │       ├── sale.schema.ts
│   │   │       └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── config/                         # Configs partagées
│       ├── eslint-config/
│       ├── tsconfig/
│       └── prettier-config/
│
├── infrastructure/                     # Infra as Code
│   ├── docker/
│   │   ├── docker-compose.yml
│   │   ├── docker-compose.prod.yml
│   │   └── nginx.conf
│   ├── kubernetes/
│   │   ├── api-deployment.yaml
│   │   ├── web-deployment.yaml
│   │   ├── postgres-statefulset.yaml
│   │   ├── redis-deployment.yaml
│   │   ├── ingress.yaml
│   │   └── hpa.yaml
│   └── terraform/
│       ├── main.tf
│       ├── variables.tf
│       └── outputs.tf
│
├── scripts/
│   ├── setup-dev.sh                    # Setup environnement dev
│   ├── seed-db.ts                      # Données de test
│   ├── migrate.sh                      # Migrations DB
│   └── deploy.sh                       # Script déploiement
│
├── docs/
│   ├── API.md                          # Documentation API
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── CONTRIBUTING.md
│   └── CHANGELOG.md
│
├── .gitignore
├── .env.example
├── package.json                        # Root package.json (workspaces)
├── turbo.json                          # Turborepo config
├── README.md
└── LICENSE

```

## Total des fichiers à créer: ~120 fichiers

### Priorisation pour MVP (fichiers critiques)

**Backend (35 fichiers)**
1. Configuration de base (5)
2. Module Auth (5)
3. Module Product (5)
4. Module Inventory (5)
5. Module Sale (5)
6. Module Customer (4)
7. Middleware (4)
8. Prisma schema + migrations (2)

**Frontend (30 fichiers)**
1. Configuration Next.js (3)
2. Pages principales (8)
3. Composants UI critiques (10)
4. Hooks essentiels (5)
5. API client + offline (4)

**Shared (5 fichiers)**
1. Types TypeScript
2. Validators Zod

**Infrastructure (5 fichiers)**
1. Docker Compose
2. Dockerfile API/Web
3. Scripts setup

**Total MVP: ~75 fichiers critiques**

Les 45 autres fichiers (tests, docs, Kubernetes, Terraform) seront créés en Phase 2.
