# TIJARTI Web Frontend

Application web PWA pour la gestion de boutique. Interface moderne et responsive connectée au backend API Node.js.

## ✨ Fonctionnalités

- ✅ Authentification (login/register)
- ✅ Dashboard avec KPIs temps réel
- ✅ Gestion produits + recherche
- ✅ Gestion clients + crédit
- ✅ Inventaire/stock avec alertes
- ✅ Historique ventes
- ✅ Mode offline (détection)
- ✅ Design responsive (mobile + desktop)

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+ (pour live-server)
- Backend API TIJARTI en cours d'exécution sur `http://localhost:3001`

### Installation

```bash
cd apps/web
npm install
```

### Lancement

**Mode développement** (avec auto-reload) :
```bash
npm run dev
```

**Mode production** :
```bash
npm start
```

L'application sera disponible sur **http://localhost:3000**

## 📁 Structure

```
apps/web/
├── index.html              # Page de connexion
├── app.html                # Application principale
├── assets/
│   ├── css/
│   │   └── styles.css      # Styles premium
│   └── js/
│       ├── config.js       # Configuration API
│       ├── api.js          # Client HTTP
│       ├── auth.js         # Authentification
│       ├── ui.js           # Interface UI
│       ├── dashboard.js    # Module dashboard
│       ├── products.js     # Module produits
│       ├── customers.js    # Module clients
│       ├── inventory.js    # Module stock
│       ├── sales.js        # Module ventes
│       └── main.js         # Point d'entrée
├── package.json
└── README.md
```

## ⚙️ Configuration

Modifier l'URL de l'API dans `assets/js/config.js` :

```javascript
const CONFIG = {
  API_URL: 'http://localhost:3001',  // Modifier si nécessaire
  // ...
};
```

## 🎨 Design System

- **Palette** : Bleu accent (#3b82f6), gradients premium
- **Typographie** : Inter (Google Fonts)
- **Responsive** : Mobile-first, breakpoints 768px et 1024px
- **Animations** : Transitions fluides 200-300ms

## 🔌 Connexion Backend

L'application communique avec le backend via :

- **Auth** : POST `/api/v1/auth/login`, `/api/v1/auth/register`
- **Products** : GET `/api/v1/products`, POST `/api/v1/products`
- **Customers** : GET `/api/v1/customers`
- **Sales** : POST `/api/v1/sales`, GET `/api/v1/sales/stats`
- **Inventory** : GET `/api/v1/inventory/stock-levels`

**Headers requis** :
- `Authorization: Bearer <token>`
- `X-Tenant-ID: <tenant_id>`

## 🧪 Tests

### Tester l'authentification
1. Ouvrir http://localhost:3000
2. Créer un compte ou se connecter
3. Vérifier redirection vers app.html

### Tester le dashboard
1. Connexion réussie
2. Vérifier KPIs chargés depuis l'API
3. Vérifier activité récente affichée

### Tester navigation
1. Cliquer sur les onglets du bas (Produits, Clients, Stock)
2. Vérifier données chargées

## 🐛 Dépannage

### Erreur "Vous êtes hors ligne"
- Vérifier que le backend est lancé sur le port 3001
- Vérifier la connexion internet

### Tokens expirés
- Les tokens se rafraîchissent automatiquement
- Si échec, déconnexion automatique

### CORS bloqué
- Vérifier la configuration CORS du backend
- L'URL frontend (http://localhost:3000) doit être autorisée

## 📝 TODO

### Court terme
- [ ] Modale caisse/POS complète avec panier
- [ ] Modale nouveau client/produit
- [ ] Système de toasts personnalisés
- [ ] Loader global

### Moyen terme
- [ ] Mode offline avec IndexedDB
- [ ] PWA (service worker, manifest)
- [ ] Rapports et graphiques
- [ ] Export PDF/Excel

### Long terme
- [ ] Mode sombre
- [ ] Multi-langue (FR/AR)
- [ ] Notifications push
- [ ] Scan code-barres

## 📞 Support

Pour toute question ou problème :
- Consulter la documentation backend : `apps/api/README.md`
- Vérifier les logs console du navigateur (F12)

---

**Version** : 1.0.0  
**Dernière mise à jour** : 2026-07-09
