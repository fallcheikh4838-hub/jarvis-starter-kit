# TIJARTI - Application de Gestion Généraliste

> MVP Production-Ready pour petites activités économiques en Afrique

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green)](https://nodejs.org/)

---

## 🎯 Vue d'ensemble

TIJARTI est une application de gestion complète destinée aux boutiques, ateliers, artisans et petites entreprises commerciales. Elle adresse les problèmes critiques de :

- ❌ Valorisation du stock invisible/non suivie
- ❌ Prix d'achat oubliés au fil du temps
- ❌ Ventes à crédit non tracées
- ❌ Impossibilité de suivre l'activité à distance

✅ **Solution:** Application web PWA offline-first avec gestion stock, ventes, crédits clients et rapports en temps réel.

---

## 🏗️ Architecture

### Stack Technique

**Backend:**
- Node.js 20 + TypeScript
- Express.js (API REST)
- PostgreSQL 16 (base de données)
- Prisma ORM (type-safe)
- Redis (cache & sessions)
- JWT (authentification)

**Frontend:**
- Next.js 14 (App Router)
- React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- PWA (offline-first)
- IndexedDB (stockage local)

**DevOps:**
- Docker + Docker Compose
- Turbo (monorepo)
- GitHub Actions (CI/CD)

### Structure Monorepo

```
tijarti-mvp/
├── apps/
│   ├── api/          # Backend Node.js/Express
│   └── web/          # Frontend Next.js
├── packages/
│   └── shared/       # Types & validators partagés
├── infrastructure/
│   └── docker/       # Docker Compose
└── scripts/          # Scripts utilitaires
```

---

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 20+
- npm 10+
- Docker & Docker Compose (optionnel)
- PostgreSQL 16 (si pas Docker)

### Installation

```bash
# Cloner le repo
git clone <url>
cd tijarti-mvp

# Installer les dépendances
npm install

# Copier les variables d'environnement
cp .env.example .env
# Éditer .env avec vos valeurs

# Démarrer PostgreSQL & Redis (Docker)
cd infrastructure/docker
docker-compose up -d postgres redis

# Générer Prisma Client
cd ../../apps/api
npm run db:generate

# Exécuter les migrations
npm run db:migrate

# Seed (données de test)
npm run db:seed
```

### Développement

**Option 1: Tout avec Docker**
```bash
cd infrastructure/docker
docker-compose up
```
- API: http://localhost:3001
- Web: http://localhost:3000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

**Option 2: Dev local**
```bash
# Terminal 1: API
cd apps/api
npm run dev

# Terminal 2: Web
cd apps/web
npm run dev
```

### Tests API

```bash
# Health check
curl http://localhost:3001/health

# Register
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "cheikh@tijarti.com",
    "password": "password123",
    "full_name": "Cheikh",
    "phone": "+22233445566"
  }'

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "cheikh@tijarti.com",
    "password": "password123"
  }'

# Utiliser le token retourné
export TOKEN="<access_token>"

# Accéder aux ressources protégées
curl -H "Authorization: Bearer $TOKEN" \
     -H "X-Tenant-ID: <tenant_id>" \
     http://localhost:3001/api/v1/products
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Architecture technique complète |
| [FILE_STRUCTURE.md](./FILE_STRUCTURE.md) | Structure des fichiers |
| [CODE_COMPLET_MVP.md](./CODE_COMPLET_MVP.md) | Code source complet |
| [API.md](./docs/API.md) | Documentation API REST |
| [DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Guide de déploiement |

---

## 🗂️ Modules Fonctionnels

### ✅ Implémentés (MVP v1.0)

- [x] **Auth**: Inscription, connexion, JWT refresh tokens
- [x] **Produits**: CRUD, catégories, recherche full-text
- [x] **Stock**: Mouvements (achat/vente/ajustement), calcul en temps réel
- [x] **Ventes**: Création factures, gestion paiements, statuts
- [x] **Clients**: CRUD, suivi crédit, historique achats

### 🔄 En cours (Phase 2)

- [ ] **Rapports**: Dashboard KPIs, exports Excel/PDF
- [ ] **Multi-devise**: MRU, XOF, EUR, USD
- [ ] **i18n**: Français, Arabe, Wolof
- [ ] **Offline**: Sync bidirectionnelle complète
- [ ] **Mobile**: Application React Native

### 🎯 Roadmap (Phase 3+)

- [ ] Comptabilité OHADA
- [ ] Gestion employés & permissions
- [ ] API publique & webhooks
- [ ] Intégrations (Mobile Money, banques)
- [ ] Analytics IA & prédictions

---

## 🔐 Sécurité

- ✅ Hash bcrypt des mots de passe (10 rounds)
- ✅ JWT avec access token (15min) + refresh token (30j)
- ✅ Rate limiting (100 req/min)
- ✅ Helmet.js (headers sécurisés)
- ✅ CORS configuré
- ✅ Validation Zod stricte
- ✅ SQL Injection protégé (Prisma)
- ✅ XSS sanitization

---

## 📦 Scripts Disponibles

### Root (monorepo)
```bash
npm run dev          # Démarrer tout en mode dev (turbo)
npm run build        # Builder tous les packages
npm run test         # Lancer tous les tests
npm run lint         # Linter tout le code
npm run format       # Formatter avec Prettier
npm run clean        # Nettoyer node_modules
```

### Backend (`apps/api`)
```bash
npm run dev          # Dev avec hot reload (tsx watch)
npm run build        # Build TypeScript
npm start            # Production (node dist/index.js)
npm test             # Tests Jest
npm run db:migrate   # Migrations Prisma
npm run db:seed      # Seed données de test
npm run db:studio    # Prisma Studio UI
```

### Frontend (`apps/web`)
```bash
npm run dev          # Dev avec hot reload
npm run build        # Build production Next.js
npm start            # Production (next start)
npm run lint         # Lint Next.js/React
```

---

## 🌍 Variables d'Environnement

### Backend (`apps/api/.env`)

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/tijarti_dev"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-key-change-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="your-refresh-secret-key"
JWT_REFRESH_EXPIRES_IN="30d"

# Server
PORT=3001
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3000"

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (`apps/web/.env.local`)

```bash
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

---

## 🧪 Tests

```bash
# Backend
cd apps/api
npm test                    # Unit tests
npm run test:watch          # Watch mode
npm run test:coverage       # Coverage report

# Frontend
cd apps/web
npm test                    # Component tests
npm run test:e2e            # Playwright E2E
```

---

## 🚀 Déploiement

### Production (Railway - Recommandé pour MVP)

1. Connecter repo GitHub
2. Créer services: API + Web + PostgreSQL + Redis
3. Configurer variables d'environnement
4. Push sur `main` → Auto-deploy

**Coût estimé:** $5-20/mois

### Alternative (Kubernetes)

Voir [DEPLOYMENT.md](./docs/DEPLOYMENT.md) pour config complète Kubernetes.

---

## 🤝 Contribution

Contributions bienvenues! Voir [CONTRIBUTING.md](./docs/CONTRIBUTING.md).

### Workflow

1. Fork le projet
2. Créer branche feature (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Ouvrir Pull Request

---

## 📄 License

MIT © 2026 Cheikh - Voir [LICENSE](./LICENSE)

---

## 👤 Auteur

**Cheikh**
- Étudiant M2 Audit & Contrôle de gestion
- Nouakchott, Mauritanie
- Email: [contact@tijarti.com](mailto:contact@tijarti.com)

---

## ⭐ Support

Si ce projet vous aide, merci de lui donner une étoile ⭐

---

**Status:** ✅ MVP Production-Ready | **Version:** 1.0.0 | **Date:** 2026-07-09
