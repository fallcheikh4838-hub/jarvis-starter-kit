# Guide : Bouton Scanner de Code-Barres

## Résumé des modifications

Un nouveau bouton **Scanner** a été ajouté à côté du bouton "Vider" dans la Caisse de TIJARTI. Ce bouton permet d'ajouter rapidement des produits au panier en scannant leur code-barres.

## Fichiers modifiés

### 1. `assets/js/caisse.js`
- **Ligne 150-157** : Ajout du bouton Scanner dans l'interface
- **Ligne 452-466** : Nouvelle fonction `openBarcodeScanner()`

### 2. `assets/js/pos-square.js`
- **Ligne 220-227** : Ajout du bouton Scanner dans l'interface
- **Ligne 724-738** : Nouvelle fonction `openBarcodeScanner()`

### 3. `assets/js/mock-data.js`
- **Lignes 19, 28, 36, 44, 52, 60, 68, 76** : Ajout du champ `barcode` pour chaque produit

## Codes-barres des produits

| Produit | Code-barres |
|---------|-------------|
| Pain complet | 1001 |
| Lait 1L | 1002 |
| Sucre 1kg | 1003 |
| Huile 2L | 1004 |
| Riz 5kg | 1005 |
| Savon | 1006 |
| Café 500g | 1007 |
| Thé vert | 1008 |

## Comment utiliser

1. Ouvrir la page Caisse dans TIJARTI
2. Cliquer sur le bouton **Scanner** (à côté du bouton Vider)
3. Une boîte de dialogue s'ouvre
4. Entrer le code-barres du produit (ex: 1001 pour Pain complet)
5. Valider

### Comportement

- **Produit trouvé** : Le produit est ajouté au panier et un message de succès s'affiche
- **Produit non trouvé** : Un message d'erreur s'affiche indiquant que le code-barres n'existe pas
- **Annulation** : Fermer la boîte de dialogue sans entrer de code

## Interface visuelle

Le bouton Scanner utilise une icône de grille (représentant un scanner) et est stylisé comme les autres boutons d'action de la Caisse.

```
[🗑️ Vider] [📱 Scanner]
```

## Tests recommandés

1. Scanner un produit existant (ex: 1001)
2. Scanner un code-barres inexistant (ex: 9999)
3. Cliquer sur Scanner et annuler
4. Scanner le même produit plusieurs fois (quantité doit augmenter)
5. Vérifier que le panier se met à jour correctement

## Évolutions futures possibles

- Intégration d'un vrai scanner de code-barres physique
- Utilisation de la caméra du smartphone pour scanner les codes-barres
- Ajout d'un champ de saisie rapide permanant au lieu d'un popup
- Génération automatique de codes-barres pour les nouveaux produits
- Impression d'étiquettes avec codes-barres

## Notes techniques

La fonction `openBarcodeScanner()` cherche le produit dans le tableau `this.products` en comparant le champ `barcode`. Si le produit existe, elle appelle `addToCart()` qui gère automatiquement l'ajout ou l'incrémentation de la quantité.

Le système est prévu pour fonctionner avec des codes-barres de toute longueur. Les codes actuels (1001-1008) sont simplifiés pour les tests, mais peuvent être remplacés par de vrais codes EAN-13 ou autres standards.
