# 🚀 TIJARTI - Démarrer Ici

## ⚡ Accès Ultra-Rapide

```bash
# 1. Ouvrir ton navigateur
# 2. Aller à cette adresse :
http://localhost:3000
```

**C'EST TOUT ! 🎉**

L'application s'ouvre directement, pas besoin de créer de compte.

---

## 📱 Tu Vois Quoi ?

### Dashboard Automatique
```
┌─────────────────────────────────────┐
│  TIJARTI - Boutique du Marché       │
├─────────────────────────────────────┤
│                                     │
│  💰 Chiffre d'affaires : 45 000 MRU│
│  📊 Ventes : 12                     │
│  💳 Crédit en cours : 8 500 MRU     │
│  ⚠️  Stock bas : 3 produits         │
│                                     │
│  ⚡ Actions Rapides :               │
│  [🛒 Nouvelle vente]                │
│  [➕ Nouveau produit]               │
│  [👤 Nouveau client]                │
│                                     │
│  📋 Activité Récente :              │
│  • Fatou Diop - 3 000 MRU           │
│  • Mamadou Sall - 5 000 MRU         │
│  • ...                              │
│                                     │
└─────────────────────────────────────┘
```

---

## 🎯 Navigation (En Bas de l'Écran)

```
┌─────────────────────────────────────┐
│ 🏠      📦      👥      🛒      📊 │
│Accueil Produits Clients Caisse Stock│
└─────────────────────────────────────┘
```

Clique sur chaque icône pour naviguer !

---

## 💡 Essaie Ça (2 Minutes)

### Test 1 : Voir les Produits
```
1. Clique sur 📦 Produits
2. Tu vois 8 produits (Pain, Lait, Sucre...)
3. Cherche "Pain" dans la barre de recherche
4. Tu vois 1 résultat
```

### Test 2 : Faire une Vente
```
1. Clique sur 🛒 Caisse
2. Clique sur "Pain complet"
3. Clique sur le "+" pour avoir ×2
4. Clique sur "Lait 1L"
5. Total : 1 800 MRU
6. Clique "Encaisser" (en bas à droite)
7. Vente validée ! ✅
```

### Test 3 : Voir les Clients
```
1. Clique sur 👥 Clients
2. Tu vois 6 clients avec badges colorés
3. Vert = Pas de crédit
4. Orange = Crédit en cours
5. Rouge = Limite dépassée
```

---

## 📚 Documentation Disponible

### Pour Débutant
👉 **[GUIDE_RAPIDE.md](./GUIDE_RAPIDE.md)** ← Guide visuel simple

### Pour Comprendre
👉 **[README_TESTS.md](./README_TESTS.md)** ← Vue d'ensemble
👉 **[ACCES_DIRECT_DEMO.md](./ACCES_DIRECT_DEMO.md)** ← Comment ça marche

### Pour Tester Complètement
👉 **[TESTS_MANUELS.md](./TESTS_MANUELS.md)** ← Checklist détaillée
👉 **[SESSION_COMPLETE.md](./SESSION_COMPLETE.md)** ← Récapitulatif session

---

## 🐛 Ça Ne Marche Pas ?

### Problème : La page ne charge pas
```bash
# Vérifier que le serveur tourne
netstat -ano | findstr :3000
```

Si rien → Démarrer le serveur :
```bash
cd livrables/applications/TIJARTI/tijarti-mvp/apps/web
npm run dev
```

### Problème : Données ne s'affichent pas
```javascript
// Ouvrir la console (F12)
// Copier-coller ceci :
localStorage.clear();
location.reload();
```

### Problème : Autre chose
Lire **[ACCES_DIRECT_DEMO.md](./ACCES_DIRECT_DEMO.md)** section "Dépannage"

---

## ⏱️ Temps Nécessaire

- **Premier test :** 5 minutes
- **Tour complet :** 15 minutes
- **Tests détaillés :** 45 minutes

---

## 🎯 Rappel : Pas Besoin de S'Inscrire !

Contrairement à avant, maintenant :
- ❌ Pas de formulaire de connexion
- ❌ Pas de création de compte
- ❌ Pas de mot de passe
- ✅ Accès direct instantané

L'application se charge automatiquement en mode démo.

---

## 💬 Questions ?

Lis les documents dans cet ordre :
1. [GUIDE_RAPIDE.md](./GUIDE_RAPIDE.md)
2. [README_TESTS.md](./README_TESTS.md)
3. [ACCES_DIRECT_DEMO.md](./ACCES_DIRECT_DEMO.md)

Ou cherche dans **[SESSION_COMPLETE.md](./SESSION_COMPLETE.md)**

---

**🎉 Bon test ! 🚀**

---

**URL :** http://localhost:3000  
**Mode :** Démo (données factices)  
**Inscription :** Non requise  
**Prêt :** Oui ✅
