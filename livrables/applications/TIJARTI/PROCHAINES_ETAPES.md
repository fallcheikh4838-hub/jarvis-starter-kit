# TIJARTI - Prochaines Étapes

## Résumé de la Session de Test (10 juillet 2026)

✅ **Tests techniques complets effectués** sur le code source  
✅ **2 documents créés:**
- `TESTS_MANUELS.md` - Guide de test manuel détaillé
- `RAPPORT_TESTS_TECHNIQUES.md` - Analyse technique approfondie

🎯 **Conclusion:** L'application est techniquement solide et prête pour les tests manuels dans le navigateur.

---

## Ce Qui a Été Vérifié

### ✅ Code Source
- 11 modules JavaScript (~2600 lignes)
- Logique métier de tous les modules
- Architecture et structure du code
- Données mock (8 produits, 6 clients, 5 ventes)
- Sécurité et bonnes pratiques

### ✅ Fonctionnalités (Logique)
- Authentification (login/register/logout)
- Dashboard avec KPIs
- Gestion produits + recherche
- Gestion clients + badges crédit
- Caisse/POS avec calcul de total et validation crédit
- Stock/Inventaire avec alertes
- Navigation entre écrans
- Mode mock fonctionnel

### ✅ Scénarios
- Connexion/inscription utilisateur
- Recherche de produits (insensible à la casse)
- Vente comptant
- Vente à crédit (avec validation limite)
- Calcul automatique du total
- Badges crédit des clients

---

## Ce Qui Reste à Faire

### 1. Tests Manuels dans le Navigateur (Priorité Immédiate)

**Action:** Ouvrir l'application et tester l'interface utilisateur

**URL:** http://localhost:3000

**Checklist de test:**

#### Page de Connexion (index.html)
- [ ] Page accessible et bien affichée
- [ ] Basculer entre login et register
- [ ] Saisir email + password et se connecter
- [ ] Vérifier redirection vers app.html
- [ ] Vérifier localStorage contient les tokens

**Console DevTools:**
```javascript
// Vérifier après connexion
console.log(localStorage.getItem('tijarti_access_token'));
console.log(localStorage.getItem('tijarti_tenant_id'));
console.log(JSON.parse(localStorage.getItem('tijarti_user')));
```

#### Dashboard (app.html)
- [ ] KPIs affichés correctement:
  - CA: 45 000 MRU
  - Ventes: 12
  - Crédit: 8 500 MRU
  - Stock bas: 3
- [ ] Activité récente affichée (5 ventes)
- [ ] Quick Actions fonctionnelles (cliquer sur chaque bouton)
- [ ] Header avec nom boutique et statut sync

#### Module Produits
- [ ] Liste de 8 produits affichée
- [ ] Recherche "Pain" → 1 résultat
- [ ] Recherche "LAIT" → 1 résultat (insensible casse)
- [ ] Recherche "xyz" → Aucun résultat
- [ ] Effacer recherche → Tous les produits réaffichés
- [ ] Badges catégorie colorés
- [ ] Cliquer "Nouveau produit" (quick action) → Formulaire s'ouvre

#### Module Clients
- [ ] Liste de 6 clients affichée
- [ ] Badges crédit corrects:
  - Fatou Diop: Vert (0 crédit)
  - Mamadou Sall: Orange (5 500 MRU)
  - Aminata Ba: Rouge (limite dépassée 12 000 MRU)
- [ ] Recherche "Fatou" → 1 résultat
- [ ] Recherche par téléphone "678902" → Mamadou Sall

#### Module Caisse/POS
- [ ] Interface 3 colonnes s'affiche
- [ ] Grille de produits visible
- [ ] Cliquer sur "Pain complet" → Ajouté au panier
- [ ] Quantité affichée: 1
- [ ] Total calculé: 500 MRU
- [ ] Cliquer "+" → Quantité: 2, Total: 1000 MRU
- [ ] Cliquer "-" → Quantité: 1, Total: 500 MRU
- [ ] Ajouter "Lait 1L" → Total: 1300 MRU (500 + 800)
- [ ] Sélectionner "Espèces" → Bouton actif
- [ ] Cliquer "Encaisser" → Vente validée, panier vidé
- [ ] Message de succès affiché

**Test crédit:**
- [ ] Cliquer "Changer client" → Sélectionner Fatou Diop
- [ ] Ajouter Riz 5kg (5000 MRU)
- [ ] Sélectionner "À crédit"
- [ ] Encaisser → Succès (limite 10 000 OK)
- [ ] Recommencer avec Aissata Kane + Riz ×3 (15 000)
- [ ] Encaisser → Erreur "Limite dépassée" (limite 8000)

#### Module Stock
- [ ] Tableau avec 8 lignes affiché
- [ ] Colonnes: Produit, Quantité, Unité, Prix, Valeur, Statut
- [ ] 3 produits en alerte (Lait, Sucre, Café)
- [ ] Valeur totale: 253 600 MRU

#### Navigation
- [ ] Cliquer sur chaque onglet (Accueil, Produits, Clients, Caisse, Stock, Paramètres)
- [ ] Vérifier qu'un seul écran est visible à la fois
- [ ] Vérifier que l'onglet actif est visuellement distinct

#### Paramètres
- [ ] Informations utilisateur affichées
- [ ] Cliquer "Se déconnecter"
- [ ] Confirmer la déconnexion
- [ ] Vérifier redirection vers index.html
- [ ] Vérifier localStorage vidé

#### Responsive
- [ ] Ouvrir DevTools (F12)
- [ ] Ctrl+Shift+M (mode mobile)
- [ ] Sélectionner iPhone 12
- [ ] Vérifier bottom navigation
- [ ] Vérifier grille KPI 2×2
- [ ] Vérifier cartes produits pleine largeur
- [ ] Repasser en desktop
- [ ] Vérifier layout desktop

### 2. Installer l'Infrastructure Backend (Haute Priorité)

**Problème actuel:** Docker et PostgreSQL ne sont pas installés/accessibles

**Solution:**

#### Option 1: Installer Docker Desktop (Recommandé)

1. **Télécharger Docker Desktop:**
   - Windows: https://www.docker.com/products/docker-desktop/
   - Installer et redémarrer l'ordinateur

2. **Démarrer les services:**
   ```bash
   cd livrables/applications/TIJARTI/tijarti-mvp/infrastructure/docker
   docker compose up -d postgres redis
   ```

3. **Vérifier:**
   ```bash
   docker ps
   # Doit afficher tijarti-postgres et tijarti-redis
   ```

#### Option 2: PostgreSQL Local (Alternative)

1. **Installer PostgreSQL 16:**
   - Windows: https://www.postgresql.org/download/windows/
   - Pendant l'installation, noter le mot de passe

2. **Créer la base de données:**
   ```bash
   # Ouvrir pgAdmin ou psql
   CREATE DATABASE tijarti_dev;
   CREATE USER tijarti WITH PASSWORD 'password';
   GRANT ALL PRIVILEGES ON DATABASE tijarti_dev TO tijarti;
   ```

3. **Installer Redis (optionnel pour MVP):**
   - Windows: https://github.com/microsoftarchive/redis/releases

#### Option 3: Services Cloud (Rapide)

**PostgreSQL:**
- Neon: https://neon.tech (gratuit, 0.5GB)
- Supabase: https://supabase.com (gratuit, 500MB)
- Railway: https://railway.app (essai gratuit)

**Récupérer l'URL de connexion:**
```
postgresql://user:password@host:port/database
```

**Mettre à jour apps/api/.env:**
```bash
DATABASE_URL="postgresql://user:password@host:port/tijarti_dev"
```

**Redis (optionnel):**
- Upstash: https://upstash.com (gratuit, 10k commandes/jour)

### 3. Démarrer le Backend API

Une fois PostgreSQL disponible:

```bash
cd livrables/applications/TIJARTI/tijarti-mvp/apps/api

# Installer dépendances (si pas fait)
npm install

# Générer Prisma Client
npm run db:generate

# Exécuter migrations
npm run db:migrate

# Seed données de test
npm run db:seed

# Démarrer le serveur
npm run dev
```

**Vérifier:**
```bash
curl http://localhost:3001/health
# Doit retourner: {"status":"healthy"}
```

### 4. Tester avec Backend Réel

**Désactiver le mode mock:**

Éditer `apps/web/assets/js/mock-data.js`:
```javascript
const MOCK_MODE = false;  // Changer true → false
```

**Refaire tous les tests:**
- Connexion/inscription avec vraie API
- Dashboard avec vraies données
- CRUD produits via API
- CRUD clients via API
- Ventes enregistrées en base de données
- Stock mis à jour en temps réel

**Vérifier base de données:**
```bash
cd apps/api
npm run db:studio
# Ouvre Prisma Studio sur http://localhost:5555
```

### 5. Corriger les Bugs Identifiés

**Bug 1:** Gestion erreur API quand backend down
- Fichier: `api.js`
- Solution: Améliorer try/catch et afficher toast user-friendly

**Bug 2:** Pagination manquante
- Fichiers: `products.js`, `customers.js`
- Solution: Ajouter pagination ou infinite scroll

**Bug 3:** Bouton "Encaisser" actif même si panier vide
- Fichier: `caisse.js`
- Solution: Désactiver le bouton si `cart.length === 0`

**Bug 4:** Message d'erreur disparaît trop vite
- Fichier: `index.html`
- Solution: Augmenter timeout à 10s ou ajouter bouton fermer manuel

### 6. Ajouter Tests Automatisés

**Installer Playwright:**
```bash
cd livrables/applications/TIJARTI/tijarti-mvp
npm install -D @playwright/test
npx playwright install
```

**Créer fichier de test:**
```javascript
// tests/e2e/auth.spec.js
import { test, expect } from '@playwright/test';

test('login with valid credentials', async ({ page }) => {
  await page.goto('http://localhost:3000/index.html');
  
  await page.fill('#loginEmail', 'demo@tijarti.com');
  await page.fill('#loginPassword', 'password123');
  await page.click('#btnLogin');
  
  await page.waitForURL('**/app.html');
  expect(await page.title()).toBe('TIJARTI — Gestion Boutique');
});

test('search products', async ({ page }) => {
  // Se connecter d'abord
  await page.goto('http://localhost:3000/index.html');
  await page.fill('#loginEmail', 'demo@tijarti.com');
  await page.fill('#loginPassword', 'password123');
  await page.click('#btnLogin');
  await page.waitForURL('**/app.html');
  
  // Aller dans Produits
  await page.click('[data-screen="screenProduits"]');
  await page.waitForSelector('#productSearch');
  
  // Rechercher
  await page.fill('#productSearch', 'Pain');
  await page.waitForTimeout(400); // Debounce
  
  const products = await page.locator('.product-card').count();
  expect(products).toBe(1);
});
```

**Lancer les tests:**
```bash
npx playwright test
npx playwright test --headed  # Voir le navigateur
```

### 7. Implémenter PWA Offline

**Créer Service Worker:**
```javascript
// apps/web/sw.js
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('tijarti-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/app.html',
        '/assets/css/styles.css',
        '/assets/js/main.js',
        // ... tous les assets
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

**Enregistrer SW:**
```javascript
// apps/web/assets/js/main.js
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
```

**Implémenter IndexedDB:**
```javascript
// apps/web/assets/js/db.js
const DB_NAME = 'tijarti-offline';
const DB_VERSION = 1;

async function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Stores
      db.createObjectStore('products', { keyPath: 'id' });
      db.createObjectStore('customers', { keyPath: 'id' });
      db.createObjectStore('sales', { keyPath: 'id', autoIncrement: true });
    };
  });
}
```

---

## Ordre de Priorité Recommandé

### 🔴 URGENT (Aujourd'hui)
1. **Tests manuels dans le navigateur** (30-45 min)
   - Valider l'interface utilisateur
   - Capturer screenshots
   - Confirmer que tout fonctionne visuellement

### 🟠 HAUTE PRIORITÉ (Cette semaine)
2. **Installer infrastructure backend** (1-2h)
   - Docker Desktop OU PostgreSQL local OU cloud
   - Démarrer backend API
   - Tester avec MOCK_MODE=false

3. **Corriger bugs identifiés** (2-3h)
   - 4 bugs mineurs listés

### 🟡 MOYENNE PRIORITÉ (Ce mois)
4. **Tests automatisés Playwright** (4-6h)
   - Écrire 10-15 tests E2E
   - Intégrer dans CI/CD

5. **PWA offline** (8-12h)
   - Service Worker
   - IndexedDB
   - Sync bidirectionnelle

6. **Pagination** (3-4h)
   - Produits/Clients
   - Infinite scroll ou pages

### 🟢 BASSE PRIORITÉ (Plus tard)
7. **Export rapports** (4-6h)
   - PDF ventes
   - Excel stock

8. **Dark mode** (2-3h)
   - Toggle + sauvegarde préférence

9. **Améliorations UX** (variable)
   - Animations
   - Notifications
   - Accessibilité

---

## Commandes Rapides de Référence

### Développement
```bash
# Frontend (port 3000)
cd apps/web
npm run dev

# Backend (port 3001)
cd apps/api
npm run dev

# Docker services
cd infrastructure/docker
docker compose up -d postgres redis
docker compose logs -f
docker compose down
```

### Tests
```bash
# Tests manuels
open http://localhost:3000

# Tests E2E (quand installés)
npx playwright test
npx playwright test --headed
npx playwright show-report

# Backend tests
cd apps/api
npm test
npm run test:watch
```

### Base de données
```bash
cd apps/api

# Migrations
npm run db:generate
npm run db:migrate
npm run db:migrate:reset  # ATTENTION: efface tout

# Seed
npm run db:seed

# Studio (GUI)
npm run db:studio  # http://localhost:5555
```

### Production
```bash
# Build
npm run build

# Linter
npm run lint

# Format
npm run format
```

---

## Ressources Utiles

### Documentation Projet
- `README.md` - Vue d'ensemble
- `ARCHITECTURE.md` - Architecture technique
- `DEMARRAGE_RAPIDE.md` - Guide de démarrage
- `TESTS_MANUELS.md` - Guide de test manuel (créé aujourd'hui)
- `RAPPORT_TESTS_TECHNIQUES.md` - Analyse technique (créé aujourd'hui)

### Liens Externes
- **Playwright:** https://playwright.dev/
- **Prisma:** https://www.prisma.io/docs
- **Docker:** https://docs.docker.com/
- **PWA:** https://web.dev/progressive-web-apps/

### Support
- Issues: Créer issue sur GitHub (si repo existe)
- Documentation: Lire `docs/` dans le projet
- Logs: `apps/api/logs/` pour erreurs backend

---

## Contact

Pour questions ou support:
- **Auteur:** Cheikh
- **Email:** (à ajouter si nécessaire)
- **Projet:** TIJARTI MVP
- **Date dernière mise à jour:** 10 juillet 2026

---

**Bonne continuation avec TIJARTI ! 🚀**
