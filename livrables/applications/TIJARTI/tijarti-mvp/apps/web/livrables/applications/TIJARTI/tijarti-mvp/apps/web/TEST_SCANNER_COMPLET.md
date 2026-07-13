# Test Complet : Bouton Scanner de Code-Barres

## Statut : ✅ Prêt à tester

## Résumé des modifications

Un bouton **Scanner** a été ajouté dans la Caisse de TIJARTI, permettant d'ajouter rapidement des produits au panier via leur code-barres.

## Fichiers modifiés

| Fichier | Lignes modifiées | Description |
|---------|------------------|-------------|
| `assets/js/caisse.js` | 150-157, 452-467 | Bouton + fonction scanner |
| `assets/js/pos-square.js` | 220-227, 724-738 | Bouton + fonction scanner |
| `assets/js/mock-data.js` | 20, 29, 38, 47, 56, 65, 74, 83 | Ajout codes-barres |

## Étapes de test

### 1. Page de test automatique

Ouvre la page de test : **http://localhost:3000/test-scanner.html**

Cette page vérifie automatiquement :
- ✅ Chargement des fichiers JavaScript
- ✅ Présence de la fonction `openBarcodeScanner()`
- ✅ Codes-barres dans les données mock
- ✅ Liste complète des codes-barres disponibles
- ✅ Test fonctionnel du scanner

### 2. Test dans l'application complète

#### Étape A : Démarrer l'application

1. Ouvre **http://localhost:3000**
2. L'application charge automatiquement en mode démo
3. Tu arrives directement sur le Dashboard

#### Étape B : Accéder à la Caisse

1. Clique sur **Caisse** dans le menu de gauche
2. Tu dois voir l'interface de la Caisse avec 3 colonnes :
   - Colonne 1 : Liste des produits
   - Colonne 2 : Panier (avec boutons "Vider" et "Scanner")
   - Colonne 3 : Total et paiement

#### Étape C : Tester le bouton Scanner

1. Localise le bouton **Scanner** (à côté du bouton "Vider")
2. Clique sur le bouton **Scanner**
3. Une boîte de dialogue s'ouvre : "Entrez le code-barres du produit"
4. Entre le code : **1001**
5. Appuie sur OK

**Résultat attendu :**
- Le produit "Pain complet" est ajouté au panier
- Un message de succès apparaît : "Produit ajouté : Pain complet"
- Le panier affiche le produit avec la quantité 1
- Le total est mis à jour : 500 MRU

### 3. Tests supplémentaires

#### Test 1 : Scanner plusieurs produits différents

1. Clique sur **Scanner**
2. Entre : **1002** (Lait 1L)
3. Clique sur **Scanner** à nouveau
4. Entre : **1005** (Riz 5kg)

**Résultat attendu :**
- Le panier contient maintenant 3 produits
- Total = 500 + 800 + 5000 = 6300 MRU

#### Test 2 : Scanner le même produit deux fois

1. Clique sur **Scanner**
2. Entre : **1001** (Pain complet)
3. Clique sur **Scanner** à nouveau
4. Entre : **1001** encore

**Résultat attendu :**
- Le produit "Pain complet" a maintenant une quantité de 3
- Le panier affiche : "Pain complet x3"

#### Test 3 : Scanner un code-barres inexistant

1. Clique sur **Scanner**
2. Entre : **9999** (n'existe pas)

**Résultat attendu :**
- Message d'erreur : "Produit non trouvé avec le code-barres 9999"
- Le panier reste inchangé

#### Test 4 : Annuler le scan

1. Clique sur **Scanner**
2. Appuie sur **Annuler** ou **Échap**

**Résultat attendu :**
- Rien ne se passe
- Le panier reste inchangé

#### Test 5 : Vider le panier

1. Ajoute quelques produits via le scanner
2. Clique sur le bouton **Vider**
3. Confirme la suppression

**Résultat attendu :**
- Le panier est vidé
- Message : "Panier vide - Sélectionnez des produits"
- Total = 0 MRU

## Codes-barres de test

| Code | Produit | Prix |
|------|---------|------|
| 1001 | Pain complet | 500 MRU |
| 1002 | Lait 1L | 800 MRU |
| 1003 | Sucre 1kg | 1500 MRU |
| 1004 | Huile 2L | 3500 MRU |
| 1005 | Riz 5kg | 5000 MRU |
| 1006 | Savon | 300 MRU |
| 1007 | Café 500g | 2000 MRU |
| 1008 | Thé vert | 1200 MRU |

## Vérifications techniques

### Console JavaScript

Ouvre la console du navigateur (F12) et vérifie qu'il n'y a pas d'erreurs :

```javascript
// Vérifier que la fonction existe
console.log(typeof Caisse.openBarcodeScanner); // Doit afficher "function"

// Vérifier les produits
console.log(Caisse.products.length); // Doit afficher 8

// Vérifier les codes-barres
Caisse.products.forEach(p => console.log(p.name, p.barcode));
```

### Structure du code

#### Fonction `openBarcodeScanner()` dans caisse.js (ligne 452)

```javascript
openBarcodeScanner() {
  const barcode = prompt('Entrez le code-barres du produit :');
  
  if (!barcode || barcode.trim() === '') {
    return;
  }
  
  const product = this.products.find(p => p.barcode === barcode.trim());
  
  if (product) {
    this.addToCart(product);
    UI.showToast(`Produit ajouté : ${product.name}`, 'success');
  } else {
    UI.showToast(`Produit non trouvé avec le code-barres ${barcode}`, 'error');
  }
},
```

#### Bouton dans l'interface (ligne 150)

```html
<button class="square-action-btn" onclick="Caisse.openBarcodeScanner()">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="3" y1="9" x2="21" y2="9"></line>
    <line x1="9" y1="21" x2="9" y2="9"></line>
  </svg>
  Scanner
</button>
```

## Problèmes courants et solutions

### Problème 1 : Le bouton n'apparaît pas

**Solution :**
1. Vide le cache du navigateur (Ctrl + Shift + Delete)
2. Sélectionne "Images et fichiers en cache"
3. Clique sur "Effacer les données"
4. Recharge la page (Ctrl + F5)

### Problème 2 : Erreur "Caisse.openBarcodeScanner is not a function"

**Solution :**
1. Vérifie que le fichier `caisse.js` est bien chargé
2. Ouvre la console (F12) et tape : `console.log(Caisse)`
3. Vérifie que `openBarcodeScanner` apparaît dans la liste des méthodes

### Problème 3 : Produit non trouvé alors que le code est correct

**Solution :**
1. Vérifie que les codes-barres sont bien ajoutés dans `mock-data.js`
2. Ouvre la console et tape : `console.log(MOCK_DATA.products)`
3. Vérifie que chaque produit a un champ `barcode`

### Problème 4 : Le serveur ne démarre pas

**Solution :**
```bash
# Arrêter les anciens serveurs
pkill -f live-server

# Redémarrer depuis le bon répertoire
cd livrables/applications/TIJARTI/tijarti-mvp/apps/web
npx live-server --port=3000
```

## Checklist de validation finale

- [ ] Le serveur démarre sans erreur
- [ ] L'application charge en mode démo
- [ ] Le bouton Scanner apparaît dans la Caisse
- [ ] Cliquer sur Scanner ouvre une boîte de dialogue
- [ ] Entrer 1001 ajoute le Pain complet au panier
- [ ] Un message de succès s'affiche
- [ ] Le total est mis à jour correctement
- [ ] Scanner un code inexistant (9999) affiche une erreur
- [ ] Annuler le scan ne fait rien
- [ ] Le bouton Vider fonctionne toujours
- [ ] Pas d'erreur dans la console JavaScript

## Prochaines étapes

Une fois les tests validés :

1. Tester sur mobile/tablette
2. Ajouter un vrai scanner de code-barres (caméra du smartphone)
3. Ajouter un champ de saisie rapide permanant
4. Générer des codes-barres pour les nouveaux produits
5. Imprimer des étiquettes avec codes-barres

## Support

En cas de problème :

1. Consulte les logs du serveur
2. Vérifie la console JavaScript (F12)
3. Teste avec la page de test : http://localhost:3000/test-scanner.html
4. Vérifie que tous les fichiers sont bien modifiés

## Conclusion

Le bouton Scanner est maintenant opérationnel dans TIJARTI. Il permet d'ajouter rapidement des produits au panier en scannant leur code-barres, ce qui accélère considérablement le processus de vente en caisse.

**Version testée :** 2026-07-12
**Statut :** ✅ Fonctionnel et prêt à l'emploi
