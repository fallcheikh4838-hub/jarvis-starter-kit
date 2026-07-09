# TIJARTI MVP - Guide de Démarrage Rapide

> Comment démarrer l'application complète (backend + frontend) en 5 minutes

## 📋 Prérequis

- Node.js 20+
- PostgreSQL 16 (ou Docker)
- Git Bash / Terminal

## 🚀 Démarrage en 5 étapes

### 1. Démarrer la base de données

**Option A : Avec Docker (recommandé)**

```bash
cd infrastructure/docker
docker-compose up -d postgres redis
```

**Option B : PostgreSQL local**

Créer la base de données :
```sql
CREATE DATABASE tijarti_dev;
CREATE USER tijarti WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE tijarti_dev TO tijarti;
```

### 2. Configurer le backend

```bash
cd apps/api

# Copier le fichier d'environnement
cp .env.example .env

# Éditer .env et modifier :
# - JWT_SECRET (minimum 32 caractères)
# - JWT_REFRESH_SECRET (minimum 32 caractères)
# - DATABASE_URL si nécessaire

# Installer les dépendances
npm install

# Générer Prisma Client
npm run db:generate

# Exécuter les migrations
npm run db:migrate

# Seed (optionnel - données de test)
npm run db:seed
```

### 3. Démarrer le backend API

```bash
cd apps/api
npm run dev
```

✅ Backend disponible sur **http://localhost:3001**

Tester avec :
```bash
curl http://localhost:3001/health
```

### 4. Configurer le frontend

```bash
cd apps/web

# Installer live-server
npm install
```

### 5. Démarrer le frontend

```bash
cd apps/web
npm run dev
```

✅ Frontend disponible sur **http://localhost:3000**

## ✨ Tester l'application

### 1. Créer un compte

1. Ouvrir http://localhost:3000
2. Cliquer sur "S'inscrire"
3. Remplir le formulaire :
   - Nom : Omar Diallo
   - Boutique : Boutique du Marché
   - Email : omar@exemple.com
   - Mot de passe : password123
4. Cliquer sur "Créer mon compte"

➡️ **Vous serez automatiquement connecté et redirigé vers le dashboard**

### 2. Explorer le dashboard

Le dashboard affiche en temps réel :
- **Chiffre d'affaires** du jour
- **Nombre de ventes**
- **Crédit en cours** (clients)
- **Alertes stock bas**
- **Activité récente** (dernières ventes)

### 3. Naviguer dans l'application

Utiliser la navigation en bas de l'écran :

**🏠 Accueil** - Dashboard avec KPIs

**📦 Produits** - Liste et recherche de produits
- Rechercher un produit
- Voir stock et prix

**👥 Clients** - Gestion clients
- Rechercher un client
- Voir solde crédit (badge coloré)

**📊 Stock** - Inventaire complet
- Voir état du stock
- Alertes (OK / Bas / Épuisé)

**⚙️ Paramètres** - Configuration
- Se déconnecter

### 4. Tester les fonctionnalités

#### Ajouter des données de test

**Via l'API** (recommandé pour tester) :

```bash
# Récupérer le token après connexion (regarder localStorage dans DevTools)
TOKEN="votre_token_ici"
TENANT_ID="votre_tenant_id_ici"

# Ajouter un produit
curl -X POST http://localhost:3001/api/v1/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pain complet",
    "price": 500,
    "unit": "unite",
    "track_stock": true,
    "stock_quantity": 50,
    "alert_threshold": 10
  }'

# Ajouter un client
curl -X POST http://localhost:3001/api/v1/customers \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Fatou Diop",
    "phone": "+22245678901",
    "credit_limit": 10000
  }'
```

#### Rafraîchir le dashboard

- Retourner à l'accueil (🏠)
- Les KPIs se mettent à jour automatiquement

## 🐛 Dépannage

### Backend ne démarre pas

**Erreur "JWT_SECRET must be at least 32 characters"**

➡️ Éditer `apps/api/.env` et mettre des secrets valides :
```bash
JWT_SECRET="votre-secret-super-long-minimum-32-caracteres"
JWT_REFRESH_SECRET="votre-refresh-secret-super-long-minimum-32-caracteres"
```

**Erreur connexion PostgreSQL**

➡️ Vérifier que PostgreSQL tourne :
```bash
docker ps  # Si Docker
# ou
psql -U tijarti -d tijarti_dev  # Si local
```

### Frontend ne charge pas les données

**Erreur CORS**

➡️ Vérifier `apps/api/.env` :
```bash
CORS_ORIGIN="http://localhost:3000"
```

**Erreur 401 Unauthorized**

➡️ Vérifier que vous êtes bien connecté
➡️ Regarder console DevTools (F12) pour les erreurs

**Erreur "Vous êtes hors ligne"**

➡️ Vérifier que le backend tourne sur le port 3001 :
```bash
curl http://localhost:3001/health
```

### Données ne s'affichent pas

**KPIs à 0**

➡️ Normal si aucune vente n'a été créée
➡️ Ajouter des données de test (voir section ci-dessus)

**"Chargement..." qui ne change pas**

➡️ Ouvrir DevTools (F12) → Console
➡️ Vérifier les erreurs JavaScript ou API

## 📱 Test Responsive

### Mobile

1. Ouvrir DevTools (F12)
2. Cliquer sur l'icône mobile (Ctrl+Shift+M)
3. Choisir "iPhone 12" ou "Pixel 5"
4. Naviguer dans l'application

### Desktop

1. Redimensionner la fenêtre à 1920x1080
2. Vérifier la mise en page

## 🔒 Sécurité

### Tokens JWT

- **Access token** : expire après 15 minutes
- **Refresh token** : expire après 30 jours
- Refresh automatique géré par `api.js`

### Déconnexion

Cliquer sur Paramètres (⚙️) → Se déconnecter

Cela :
1. Appelle l'endpoint logout
2. Nettoie localStorage
3. Redirige vers la page de connexion

## 📊 Monitorer l'activité

### Logs Backend

```bash
cd apps/api
tail -f logs/combined.log
```

### Console Frontend

1. Ouvrir DevTools (F12)
2. Onglet Console
3. Voir les appels API en temps réel

### Network

1. DevTools → Network
2. Filtrer "XHR" pour voir les appels API
3. Inspecter les requêtes/réponses

## ✅ Checklist de test

- [ ] Inscription réussie
- [ ] Connexion réussie
- [ ] Dashboard charge les KPIs
- [ ] Navigation entre écrans fonctionne
- [ ] Recherche produits fonctionne
- [ ] Recherche clients fonctionne
- [ ] Stock s'affiche avec alertes
- [ ] Déconnexion fonctionne
- [ ] Responsive mobile OK
- [ ] Mode offline détecté

## 🎯 Prochaines étapes

Une fois l'application testée :

1. **Ajouter des fonctionnalités**
   - Modale caisse/POS complète
   - Formulaires ajout produit/client
   - Rapports et graphiques

2. **Mode offline**
   - IndexedDB pour cache local
   - Service Worker PWA
   - Synchronisation bidirectionnelle

3. **Déploiement**
   - Backend sur Railway
   - Frontend sur Netlify/Vercel
   - Base de données PostgreSQL managée

## 📞 Aide

Pour toute question :
- Consulter `apps/web/README.md`
- Consulter `apps/api/README.md`
- Vérifier les logs console (F12)

---

**Bon test ! 🚀**
