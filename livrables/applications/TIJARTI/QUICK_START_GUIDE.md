# TIJARTI - Guide de Démarrage Rapide

> De zéro à une application fonctionnelle en 10 minutes

---

## 📋 Prérequis

Vérifie que tu as installé:

```bash
# Node.js 20+
node --version  # doit afficher v20.x.x

# npm 10+
npm --version   # doit afficher 10.x.x

# Git
git --version

# Docker (optionnel mais recommandé)
docker --version
docker-compose --version
```

---

## 🚀 Installation (5 minutes)

### Étape 1: Cloner et installer les dépendances

```bash
cd c:\Users\multi media\Desktop\jarvis-starter-kit\livrables\applications\TIJARTI\tijarti-mvp

# Installer toutes les dépendances du monorepo
npm install
```

### Étape 2: Configuration

```bash
# Copier le fichier d'environnement
copy .env.example .env

# Copier aussi pour l'API
copy apps\api\.env.example apps\api\.env
```

**Important:** Ouvre `.env` et `apps/api/.env` et change les valeurs par défaut:
- `JWT_SECRET` (min 32 caractères aléatoires)
- `JWT_REFRESH_SECRET` (min 32 caractères aléatoires)
- `DATABASE_URL` si tu n'utilises pas Docker

### Étape 3: Démarrer la base de données

**Option A - Avec Docker (recommandé):**

```bash
cd infrastructure\docker
docker-compose up -d postgres redis

# Vérifier que c'est OK
docker-compose ps
```

Tu dois voir postgres et redis avec status "Up".

**Option B - Sans Docker:**

Install PostgreSQL 16 et Redis 7 manuellement, puis configure `DATABASE_URL` et `REDIS_URL` dans `.env`.

### Étape 4: Setup de la base de données

```bash
cd apps\api

# Générer le client Prisma
npm run db:generate

# Exécuter les migrations
npm run db:migrate

# Charger des données de test (optionnel)
npm run db:seed
```

---

## ✅ Lancer l'Application (2 minutes)

### Option 1: Tout avec Docker

```bash
cd infrastructure\docker
docker-compose up
```

Attends que tout démarre (30-60 secondes). Tu verras:
```
tijarti-api    | ✅ Base de données connectée
tijarti-api    | 🚀 Serveur démarré sur http://localhost:3001
tijarti-web    | ▲ Next.js ready on http://localhost:3000
```

### Option 2: Dev local (sans Docker)

**Terminal 1 - Backend:**
```bash
cd apps\api
npm run dev
```

Tu dois voir:
```
✅ Base de données connectée
🚀 Serveur démarré sur http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd apps\web
npm run dev
```

Tu dois voir:
```
▲ Next.js ready on http://localhost:3000
```

---

## 🧪 Tester que Ça Marche (3 minutes)

### Test 1: API Health Check

```bash
curl http://localhost:3001/health
```

Résultat attendu:
```json
{"status":"ok","timestamp":"2026-07-09T..."}
```

### Test 2: Créer un compte

```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"cheikh@tijarti.com\",\"password\":\"password123\",\"full_name\":\"Cheikh\",\"phone\":\"+22233445566\"}"
```

Résultat attendu:
```json
{
  "success": true,
  "data": {
    "user": {...},
    "tenant": {...},
    "tokens": {
      "access_token": "eyJhbG...",
      "refresh_token": "eyJhbG...",
      "expires_in": 900
    }
  }
}
```

**Sauvegarde le `tenant_id` et l'`access_token` pour la suite!**

### Test 3: Se connecter

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"cheikh@tijarti.com\",\"password\":\"password123\"}"
```

### Test 4: Accéder à une ressource protégée

```bash
# Remplace <TOKEN> et <TENANT_ID> par tes valeurs
curl -H "Authorization: Bearer <TOKEN>" \
     -H "X-Tenant-ID: <TENANT_ID>" \
     http://localhost:3001/api/v1/products
```

Résultat attendu:
```json
{
  "success": true,
  "data": [],
  "pagination": {...}
}
```

### Test 5: Frontend

Ouvre http://localhost:3000 dans ton navigateur.

Tu dois voir la page de connexion. Connecte-toi avec:
- Email: `cheikh@tijarti.com`
- Password: `password123`

---

## 🎯 Prochaines Étapes

Maintenant que tout fonctionne, tu peux:

1. **Explorer l'API:** Consulte `apps/api/src/modules/auth/MIDDLEWARES_AUTH.md` pour la documentation complète des endpoints

2. **Créer des produits:**
```bash
curl -X POST http://localhost:3001/api/v1/products \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-Tenant-ID: <TENANT_ID>" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Pain\",\"unit\":\"unit\",\"has_stock\":true}"
```

3. **Créer une vente:**
```bash
curl -X POST http://localhost:3001/api/v1/sales \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-Tenant-ID: <TENANT_ID>" \
  -H "Content-Type: application/json" \
  -d "{\"items\":[{\"product_id\":\"<PRODUCT_ID>\",\"quantity\":2,\"unit_price\":500}],\"payment_method\":\"cash\",\"paid_amount\":1000}"
```

4. **Consulter le dashboard:**
Ouvre http://localhost:3000/dashboard dans ton navigateur

5. **Lire la documentation:**
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture technique
- [API.md](./docs/API.md) - Documentation API complète
- [README.md](./README.md) - Vue d'ensemble

---

## ❌ Dépannage

### Erreur "Port already in use"

**Problème:** Un autre process utilise déjà le port 3000 ou 3001.

**Solution:**
```bash
# Trouver et tuer le process (Windows)
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Ou change le port dans .env
PORT=3002
```

### Erreur "Cannot connect to database"

**Vérifier que PostgreSQL tourne:**
```bash
docker-compose ps
# ou
psql -U tijarti -d tijarti_dev -h localhost
```

**Si Docker:** Restart les services
```bash
docker-compose down
docker-compose up -d
```

### Erreur "Prisma Client not generated"

```bash
cd apps\api
npm run db:generate
```

### Erreur "JWT_SECRET must be at least 32 characters"

Ouvre `apps/api/.env` et change la valeur:
```bash
JWT_SECRET="un-secret-tres-long-avec-plus-de-32-caracteres-aleatoires"
JWT_REFRESH_SECRET="un-autre-secret-tres-long-egalement-32-caracteres-minimum"
```

### Les migrations Prisma échouent

**Reset complet de la DB:**
```bash
cd apps\api
npx prisma migrate reset
npm run db:migrate
npm run db:seed
```

---

## 📚 Ressources Utiles

- **Prisma Studio** (UI pour explorer la DB): `npm run db:studio` dans `apps/api`
- **Logs API**: `apps/api/logs/combined.log`
- **Logs Docker**: `docker-compose logs -f api`
- **Documentation Prisma**: https://www.prisma.io/docs
- **Documentation Next.js**: https://nextjs.org/docs

---

## ✅ Checklist de Succès

Après avoir suivi ce guide, tu dois pouvoir:

- [ ] Lancer l'API sur http://localhost:3001
- [ ] Lancer le frontend sur http://localhost:3000
- [ ] Créer un compte via API
- [ ] Se connecter via API
- [ ] Accéder aux ressources protégées avec un token
- [ ] Voir la page de login dans le navigateur
- [ ] Ouvrir Prisma Studio et voir les tables

Si tu coches toutes les cases, **félicitations, TIJARTI fonctionne! 🎉**

---

## 🆘 Besoin d'Aide?

1. Vérifie les logs: `apps/api/logs/error.log`
2. Consulte la documentation complète dans `ARCHITECTURE.md`
3. Vérifie que les variables d'environnement sont bien configurées
4. Redémarre tout: `docker-compose restart` ou relance les terminaux

---

**Status:** Ready to code! | **Dernière mise à jour:** 2026-07-09
