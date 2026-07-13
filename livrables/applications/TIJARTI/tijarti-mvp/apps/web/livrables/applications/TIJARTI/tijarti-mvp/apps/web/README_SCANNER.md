# 📱 Bouton Scanner - Guide Rapide

## ✅ C'est quoi ?

Un nouveau bouton dans la Caisse qui permet d'ajouter des produits au panier en scannant leur code-barres.

## 🚀 Comment tester ?

### Option 1 : Démo visuelle (recommandé)

Ouvre : **http://localhost:3000/demo-bouton-scanner.html**

Tu verras :
- À quoi ressemble le bouton
- Comment il fonctionne
- Les codes-barres disponibles
- Une démo interactive

### Option 2 : Test automatique

Ouvre : **http://localhost:3000/test-scanner.html**

Vérifie automatiquement :
- Chargement des fichiers ✅
- Fonction présente ✅
- Codes-barres configurés ✅
- Test fonctionnel ✅

### Option 3 : Application complète

1. Ouvre : **http://localhost:3000**
2. Va dans **Caisse** (menu gauche)
3. Cherche le bouton **Scanner** (à côté de Vider)
4. Clique dessus
5. Entre un code : **1001**
6. Le produit "Pain complet" est ajouté !

## 📋 Codes-barres pour tester

```
1001 → Pain complet (500 MRU)
1002 → Lait 1L (800 MRU)
1003 → Sucre 1kg (1500 MRU)
1004 → Huile 2L (3500 MRU)
1005 → Riz 5kg (5000 MRU)
1006 → Savon (300 MRU)
1007 → Café 500g (2000 MRU)
1008 → Thé vert (1200 MRU)
```

## 🎯 Scénarios de test

### Test 1 : Scanner un produit
- Clique sur **Scanner**
- Entre : **1001**
- Résultat : "Pain complet" ajouté au panier ✅

### Test 2 : Code inexistant
- Clique sur **Scanner**
- Entre : **9999**
- Résultat : Message d'erreur "Produit non trouvé" ✅

### Test 3 : Scanner plusieurs fois
- Clique sur **Scanner**
- Entre : **1001**
- Clique sur **Scanner** encore
- Entre : **1001**
- Résultat : Quantité passe à 2 ✅

## ❌ Problèmes ?

### Le bouton n'apparaît pas

```bash
1. Vide le cache : Ctrl + Shift + Delete
2. Recharge : Ctrl + F5
```

### Erreur "fonction non trouvée"

```bash
1. Ouvre la console : F12
2. Vérifie qu'il n'y a pas d'erreurs rouges
3. Redémarre le serveur
```

### Le serveur ne marche pas

```bash
# Arrête les anciens serveurs
pkill -f live-server

# Redémarre
cd livrables/applications/TIJARTI/tijarti-mvp/apps/web
npx live-server --port=3000
```

## 📚 Documentation complète

Pour plus de détails :

- **Guide technique** : `SCANNER_BARCODE_GUIDE.md`
- **Tests complets** : `TEST_SCANNER_COMPLET.md`
- **Récapitulatif** : `AJOUT_BOUTON_SCANNER_2026-07-12.md`

## 🎉 C'est tout !

Tu as maintenant un bouton Scanner fonctionnel dans TIJARTI.

**Astuce** : Commence par la démo visuelle pour voir exactement à quoi ça ressemble avant de tester dans l'app complète !

---

**Version :** 1.0  
**Date :** 2026-07-12  
**Statut :** ✅ Prêt à l'emploi
