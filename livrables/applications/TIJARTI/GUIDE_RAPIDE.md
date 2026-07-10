# 🚀 TIJARTI - Guide Rapide d'Utilisation

## Accès Direct (Sans Inscription)

### 1️⃣ Ouvrir l'Application

```bash
# Simplement ouvrir dans le navigateur :
http://localhost:3000
```

**C'est tout !** L'application s'ouvre directement avec toutes les données de démonstration.

---

## 🎯 Navigation Rapide

L'application a 6 écrans principaux accessibles via la barre de navigation en bas :

```
┌─────────────────────────────────────────────────┐
│  🏠 Accueil  📦 Produits  👥 Clients  🛒 Caisse │
│             📊 Stock    ⚙️ Paramètres           │
└─────────────────────────────────────────────────┘
```

---

## 📊 1. Accueil (Dashboard)

**Tu vois directement :**
- **Chiffre d'affaires du jour :** 45 000 MRU
- **Nombre de ventes :** 12
- **Crédit en cours :** 8 500 MRU
- **Produits en alerte stock :** 3

**Actions rapides disponibles :**
- 🛒 Nouvelle vente → Ouvre la caisse
- ➕ Nouveau produit → Formulaire d'ajout
- 👤 Nouveau client → Formulaire d'ajout
- 📊 Rapports → (À venir)

**En bas :** Liste des 5 dernières ventes avec détails

---

## 📦 2. Produits

**8 produits disponibles :**
- Pain complet (500 MRU)
- Lait 1L (800 MRU)
- Sucre 1kg (1500 MRU)
- Huile 2L (3500 MRU)
- Riz 5kg (5000 MRU)
- Savon (300 MRU)
- Café 500g (2000 MRU)
- Thé vert (1200 MRU)

**Fonctionnalités :**
- 🔍 **Recherche en temps réel** : Tape "Pain" → 1 résultat
- 📊 **Stock visible** pour chaque produit
- 🏷️ **Catégorie** affichée (Boulangerie, Boissons, Épicerie, Hygiène)

---

## 👥 3. Clients

**6 clients avec gestion de crédit :**

| Client | Crédit | Limite | Badge |
|--------|--------|--------|-------|
| Fatou Diop | 0 MRU | 10 000 | ✅ Vert |
| Mamadou Sall | 5 500 | 15 000 | ⚠️ Orange |
| Aminata Ba | 12 000 | 10 000 | 🚫 Rouge (dépassé) |
| Ousmane Dia | 2 000 | 20 000 | ⚠️ Orange |
| Aissata Kane | 0 MRU | 8 000 | ✅ Vert |
| Ibrahima Sy | 7 500 | 10 000 | ⚠️ Orange |

**Fonctionnalités :**
- 🔍 **Recherche** par nom ou téléphone
- 🎨 **Badges colorés** selon état du crédit
- 📊 **Historique** des achats par client

---

## 🛒 4. Caisse / Point de Vente

**Interface en 3 colonnes :**

```
┌─────────────┬─────────────┬─────────────┐
│  PRODUITS   │   PANIER    │  CHECKOUT   │
├─────────────┼─────────────┼─────────────┤
│ 🔍 Recherche│ 👤 Client   │ Sous-total  │
│ Grille 2×4  │ Articles    │ TVA (0%)    │
│ Cliquables  │ Quantité    │ TOTAL       │
│             │ +/- Retirer │ Paiement:   │
│             │             │ 💵 Espèces  │
│             │             │ 📱 Mobile   │
│             │             │ 💳 Crédit   │
│             │             │             │
│             │             │ ✅ Encaisser│
└─────────────┴─────────────┴─────────────┘
```

### 🎬 Scénario de Vente Simple

**Étape 1 :** Cliquer sur un produit (ex: Pain complet)
```
→ Ajouté au panier : Pain complet ×1 = 500 MRU
```

**Étape 2 :** Cliquer sur "+" pour augmenter
```
→ Quantité : 2 = 1000 MRU
```

**Étape 3 :** Ajouter un autre produit (ex: Lait)
```
→ Panier : Pain ×2 (1000) + Lait ×1 (800) = 1800 MRU
```

**Étape 4 :** Sélectionner "Espèces" (déjà sélectionné par défaut)

**Étape 5 :** Cliquer "Encaisser"
```
→ Vente validée ✅
→ Panier vidé
→ Message de succès
```

### 💳 Scénario de Vente à Crédit

**Étape 1 :** Cliquer "Changer client" → Sélectionner "Fatou Diop"

**Étape 2 :** Ajouter Riz 5kg (5000 MRU)

**Étape 3 :** Sélectionner "À crédit"

**Étape 4 :** Encaisser
```
→ Vérification limite : 0 + 5000 = 5000 ≤ 10 000 ✅
→ Vente validée
→ Crédit Fatou : 0 → 5000 MRU
```

### 🚫 Vente Crédit Refusée

**Étape 1 :** Changer client → "Aissata Kane" (limite 8000)

**Étape 2 :** Ajouter Riz ×3 (15 000 MRU)

**Étape 3 :** Sélectionner "À crédit"

**Étape 4 :** Encaisser
```
→ Vérification : 0 + 15 000 = 15 000 > 8000 ❌
→ Erreur : "Limite de crédit dépassée"
→ Vente refusée
```

---

## 📊 5. Stock / Inventaire

**Tableau complet avec 8 lignes :**

| Produit | Quantité | Unité | Prix | Valeur | Statut |
|---------|----------|-------|------|--------|--------|
| Pain | 45 | unité | 500 | 22 500 | ✅ OK |
| Lait | 12 | litre | 800 | 9 600 | ⚠️ Bas |
| Sucre | 8 | kg | 1500 | 12 000 | ⚠️ Bas |
| Huile | 15 | litre | 3500 | 52 500 | ✅ OK |
| Riz | 20 | kg | 5000 | 100 000 | ✅ OK |
| Savon | 50 | unité | 300 | 15 000 | ✅ OK |
| Café | 6 | kg | 2000 | 12 000 | ⚠️ Bas |
| Thé | 25 | boîte | 1200 | 30 000 | ✅ OK |

**TOTAL : 253 600 MRU**

**Alertes :**
- 🟢 **OK** : Stock supérieur au seuil
- 🟠 **Bas** : Stock ≤ seuil d'alerte (3 produits)
- 🔴 **Épuisé** : Stock = 0 (aucun actuellement)

---

## ⚙️ 6. Paramètres

**Informations affichées :**
- 👤 Nom : Utilisateur Démo
- 📧 Email : demo@tijarti.com
- 🏪 Boutique : Boutique du Marché
- 👑 Rôle : Propriétaire

**Actions :**
- 🚪 **Se déconnecter** → Retour page de connexion
  (Mais en mode démo, reconnexion automatique)

---

## 🔍 Tests Recommandés

### ✅ Test 1 : Recherche Produit (1 min)
```
1. Aller dans Produits
2. Rechercher "Pain" → 1 résultat
3. Rechercher "café" (minuscules) → 1 résultat
4. Rechercher "xyz" → Aucun résultat
5. Effacer recherche → Tous les produits
```

### ✅ Test 2 : Vente Simple (2 min)
```
1. Aller dans Caisse
2. Cliquer Pain ×2
3. Cliquer Lait ×1
4. Vérifier total : 1800 MRU
5. Encaisser (Espèces)
6. Vérifier panier vidé
```

### ✅ Test 3 : Badges Crédit Clients (1 min)
```
1. Aller dans Clients
2. Vérifier :
   - Fatou Diop : Badge VERT (0 crédit)
   - Mamadou Sall : Badge ORANGE (5500)
   - Aminata Ba : Badge ROUGE (dépassé)
```

### ✅ Test 4 : Navigation Complète (2 min)
```
1. Cliquer sur chaque onglet dans l'ordre
2. Vérifier que chaque écran s'affiche
3. Vérifier qu'un seul écran est visible à la fois
4. Retour Accueil → Dashboard affiché
```

### ✅ Test 5 : Responsive Mobile (2 min)
```
1. F12 → Ouvrir DevTools
2. Ctrl+Shift+M → Mode mobile
3. Sélectionner iPhone 12
4. Naviguer dans l'app
5. Vérifier bottom nav fixe
6. Vérifier grille KPI 2×2
```

---

## 📱 Raccourcis Clavier Utiles

| Raccourci | Action |
|-----------|--------|
| **F12** | Ouvrir DevTools |
| **Ctrl+Shift+M** | Mode mobile/responsive |
| **Ctrl+Shift+C** | Inspecteur d'élément |
| **Ctrl+Shift+I** | Console JavaScript |
| **F5** | Recharger la page |
| **Ctrl+Shift+R** | Recharger (cache vidé) |

---

## 🐛 Problèmes Courants

### L'application ne charge pas
```javascript
// Console DevTools (F12)
localStorage.clear();
location.reload();
```

### Les données ne s'affichent pas
```javascript
// Console DevTools
console.log('MOCK_MODE:', MOCK_MODE);
console.log('Données:', MOCK_DATA);
```

Si `undefined` → Vérifier que le serveur tourne sur port 3000

### Erreur "Non autorisé"
```javascript
// Console DevTools
localStorage.setItem('tijarti_access_token', 'demo-token-' + Date.now());
localStorage.setItem('tijarti_tenant_id', 'demo-tenant-1');
location.reload();
```

---

## 📚 Documentation Complète

Pour plus de détails, voir :

- **[ACCES_DIRECT_DEMO.md](./ACCES_DIRECT_DEMO.md)** - Explications techniques
- **[TESTS_MANUELS.md](./TESTS_MANUELS.md)** - Checklist complète de test
- **[RAPPORT_TESTS_TECHNIQUES.md](./RAPPORT_TESTS_TECHNIQUES.md)** - Analyse technique
- **[README_TESTS.md](./README_TESTS.md)** - Vue d'ensemble des tests

---

## 🎯 En Résumé

**Pour tester l'application :**
1. Ouvrir http://localhost:3000
2. L'app se charge directement (pas de login)
3. Toutes les données de démo sont disponibles
4. Tester la navigation, la recherche, la caisse

**Données disponibles :**
- 8 produits
- 6 clients
- 5 ventes récentes
- KPIs dashboard
- Stock complet

**Temps nécessaire pour tour complet :** 10-15 minutes

---

**Bon test ! 🚀**

---

**Version :** Mode Démo Direct  
**Date :** 10 juillet 2026  
**Serveur :** http://localhost:3000  
**Mode :** MOCK_MODE = true (pas de backend requis)
