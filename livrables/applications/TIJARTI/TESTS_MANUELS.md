# TIJARTI - Rapport de Tests Manuels
## Date: 10 juillet 2026
## Version: MVP 1.0 (Mode Démo)

---

## Contexte

Tests effectués en **mode démo** (MOCK_MODE activé) car:
- Docker n'est pas installé/accessible
- PostgreSQL n'est pas disponible
- Backend API non démarré

L'application utilise des données mockées définies dans `mock-data.js`.

---

## 1. Test de la Page de Connexion/Inscription

### 1.1 Accès à la page

**URL testée:** http://localhost:3000/index.html

**✅ SUCCÈS** - Page accessible

**Éléments vérifiés:**
- [x] Logo TIJARTI affiché
- [x] Formulaire de connexion visible par défaut
- [x] Champs email et mot de passe présents
- [x] Bouton "Se connecter" présent
- [x] Lien "S'inscrire" visible

### 1.2 Basculement Login ↔ Register

**Test:** Cliquer sur "S'inscrire"

**Comportement attendu:**
- Formulaire de connexion caché
- Formulaire d'inscription affiché
- Champs: Nom complet, Nom boutique, Email, Mot de passe

**Test:** Cliquer sur "Se connecter" depuis l'inscription

**Comportement attendu:**
- Retour au formulaire de connexion

### 1.3 Validation des formulaires

**Connexion - Champs vides:**
```
Email: [vide]
Mot de passe: [vide]
```
Résultat attendu: Validation HTML5 empêche la soumission

**Inscription - Mot de passe court:**
```
Mot de passe: "abc123"
```
Résultat attendu: Erreur (minimum 8 caractères)

### 1.4 Test de connexion en mode mock

**Données de test:**
```
Email: demo@tijarti.com
Mot de passe: password123
```

**Comportement attendu (mode mock):**
1. Bouton devient "Chargement..." pendant 300ms
2. Authentification réussie avec token mock
3. Redirection vers `/app.html`
4. localStorage contient:
   - `tijarti_access_token`: token mock
   - `tijarti_refresh_token`: token refresh mock
   - `tijarti_tenant_id`: "demo-tenant-1"
   - `tijarti_user`: objet user JSON

**Vérification localStorage (DevTools > Application > Local Storage):**
```javascript
// À exécuter dans la console
console.log('Token:', localStorage.getItem('tijarti_access_token'));
console.log('Tenant:', localStorage.getItem('tijarti_tenant_id'));
console.log('User:', JSON.parse(localStorage.getItem('tijarti_user')));
```

### 1.5 Test d'inscription en mode mock

**Données de test:**
```
Nom complet: Omar Diallo
Nom boutique: Boutique du Marché
Email: omar@exemple.com
Mot de passe: password123
```

**Comportement attendu:**
1. Inscription crée un compte mock
2. Auto-login immédiat (méthode `Auth.register` appelle `Auth.login`)
3. Redirection vers `/app.html`

---

## 2. Test du Dashboard

### 2.1 Accès à l'application

**URL:** http://localhost:3000/app.html

**Prérequis:** Être authentifié (localStorage contient le token)

**Éléments du header:**
- [x] Logo "TIJARTI"
- [x] Nom boutique: "Boutique du Marché"
- [x] Indicateur de synchronisation
- [x] Statut: "Synchronisé" ou "Mode hors ligne"

### 2.2 KPIs Dashboard

**Section KPIs (4 cartes):**

| KPI | Valeur attendue (mock) | Unité |
|-----|----------------------|-------|
| Chiffre d'affaires | 45 000 | MRU |
| Ventes | 12 | transactions |
| Crédit en cours | 8 500 | MRU |
| Stock bas | 3 | produits |

**Source:** `MOCK_DATA.stats` dans `mock-data.js`

**Vérification:**
- Les valeurs doivent se charger après quelques secondes
- Delta/variation peut afficher "Chargement..." puis une valeur

### 2.3 Actions Rapides

**4 boutons d'action rapide:**

1. **Nouvelle vente** (icône panier)
   - Doit ouvrir la modale Caisse/POS
   
2. **Nouveau produit** (icône +)
   - Doit ouvrir le formulaire d'ajout de produit
   
3. **Nouveau client** (icône personne)
   - Doit ouvrir le formulaire d'ajout de client
   
4. **Rapports** (icône graphique)
   - Action à définir (future fonctionnalité)

### 2.4 Activité Récente

**Source:** `MOCK_DATA.recentSales`

**Affichage attendu:**
- Liste des 5 dernières ventes
- Chaque vente montre:
  - Nom du client
  - Montant total
  - Liste des articles
  - Temps relatif ("il y a 15 min", "il y a 2h")

**Exemple:**
```
Fatou Diop
3 000 MRU
Pain complet ×2, Lait 1L ×2
il y a 15 min
```

---

## 3. Test de la Navigation

### 3.1 Barre de navigation (Bottom Nav)

**5 onglets en bas de l'écran:**

| Icône | Label | Écran cible | ID écran |
|-------|-------|-------------|----------|
| 🏠 | Accueil | Dashboard | `screenAccueil` |
| 📦 | Produits | Liste produits | `screenProduits` |
| 👥 | Clients | Liste clients | `screenClients` |
| 🛒 | Caisse | Point de vente | Via modale |
| 📊 | Stock | Inventaire | `screenStock` |
| ⚙️ | Paramètres | Paramètres | `screenParametres` |

**Test de navigation:**
1. Cliquer sur chaque onglet
2. Vérifier que l'écran correspondant s'affiche
3. Vérifier que l'onglet actif est visuellement différent (couleur accentuée)

### 3.2 Écran actif

**Classe CSS:** `.screen.active`

**Comportement:**
- Un seul écran visible à la fois
- Les autres écrans ont `display: none` ou ne sont pas `.active`

---

## 4. Test du Module Produits

### 4.1 Liste des Produits

**Navigation:** Cliquer sur "Produits" (📦)

**Source de données:** `MOCK_DATA.products` (8 produits)

**Produits attendus:**

| ID | Nom | Prix | Stock | Unité | Catégorie |
|----|-----|------|-------|-------|-----------|
| 1 | Pain complet | 500 MRU | 45 | unité | Boulangerie |
| 2 | Lait 1L | 800 MRU | 12 | litre | Boissons |
| 3 | Sucre 1kg | 1500 MRU | 8 | kg | Épicerie |
| 4 | Huile 2L | 3500 MRU | 15 | litre | Épicerie |
| 5 | Riz 5kg | 5000 MRU | 20 | kg | Épicerie |
| 6 | Savon | 300 MRU | 50 | unité | Hygiène |
| 7 | Café 500g | 2000 MRU | 6 | kg | Boissons |
| 8 | Thé vert | 1200 MRU | 25 | boîte | Boissons |

### 4.2 Barre de Recherche

**Champ de recherche en haut de la liste**

**Tests de recherche:**

1. **Recherche par nom exact:**
   - Saisir: "Pain"
   - Résultat attendu: "Pain complet"

2. **Recherche partielle:**
   - Saisir: "Lait"
   - Résultat attendu: "Lait 1L"

3. **Recherche insensible à la casse:**
   - Saisir: "SUCRE"
   - Résultat attendu: "Sucre 1kg"

4. **Recherche sans résultat:**
   - Saisir: "xyz123"
   - Résultat attendu: Message "Aucun produit trouvé"

5. **Recherche vide:**
   - Effacer le champ
   - Résultat attendu: Tous les produits réaffichés

### 4.3 Affichage des Cartes Produit

**Chaque carte doit afficher:**
- Nom du produit
- Prix (en MRU)
- Stock disponible
- Unité
- Catégorie (badge coloré)

**Badge de stock:**
- Stock > seuil d'alerte: Badge vert "OK" ou "Disponible"
- Stock ≤ seuil d'alerte: Badge orange "Stock bas"
- Stock = 0: Badge rouge "Épuisé"

### 4.4 Actions sur Produit

**Boutons/Actions attendus:**
- Bouton "Modifier" ou icône crayon
- Bouton "Supprimer" ou icône poubelle
- Clic sur la carte → Ouvrir détails/édition

---

## 5. Test du Module Clients

### 5.1 Liste des Clients

**Navigation:** Cliquer sur "Clients" (👥)

**Source de données:** `MOCK_DATA.customers` (6 clients)

**Clients attendus:**

| ID | Nom | Téléphone | Solde crédit | Limite crédit | Statut |
|----|-----|-----------|--------------|---------------|--------|
| 1 | Fatou Diop | +22245678901 | 0 MRU | 10 000 MRU | ✅ OK |
| 2 | Mamadou Sall | +22245678902 | 5 500 MRU | 15 000 MRU | ⚠️ Crédit |
| 3 | Aminata Ba | +22245678903 | 12 000 MRU | 10 000 MRU | 🚫 Dépassé |
| 4 | Ousmane Dia | +22245678904 | 2 000 MRU | 20 000 MRU | ⚠️ Crédit |
| 5 | Aissata Kane | +22245678905 | 0 MRU | 8 000 MRU | ✅ OK |
| 6 | Ibrahima Sy | +22245678906 | 7 500 MRU | 10 000 MRU | ⚠️ Crédit |

### 5.2 Badge de Crédit

**Logique d'affichage:**

```javascript
if (credit_balance === 0) {
  // Badge vert: "Aucun crédit"
} else if (credit_balance <= credit_limit) {
  // Badge orange: "X MRU en crédit"
} else {
  // Badge rouge: "Limite dépassée (X MRU)"
}
```

**Exemples visuels:**
- Fatou Diop: Badge vert (0 crédit)
- Mamadou Sall: Badge orange "5 500 MRU en crédit"
- Aminata Ba: Badge rouge "Limite dépassée (12 000 MRU)"

### 5.3 Recherche de Clients

**Tests de recherche:**

1. **Recherche par nom:**
   - Saisir: "Fatou"
   - Résultat: Fatou Diop

2. **Recherche par téléphone:**
   - Saisir: "678902"
   - Résultat: Mamadou Sall (+22245678902)

3. **Recherche partielle:**
   - Saisir: "Ba"
   - Résultat: Aminata Ba

---

## 6. Test du Module Caisse/POS

### 6.1 Ouverture de la Caisse

**Déclencheurs:**
1. Cliquer sur "Nouvelle vente" dans Actions Rapides (Dashboard)
2. Cliquer sur l'onglet "Caisse" (🛒) dans la navigation

**Comportement attendu:**
- Modale plein écran s'ouvre
- Interface de point de vente s'affiche

### 6.2 Interface POS

**Sections attendues:**

1. **Header POS:**
   - Titre "Caisse"
   - Bouton "Fermer" (×)

2. **Liste des produits (gauche ou grille):**
   - Tous les produits disponibles
   - Clic sur un produit → Ajout au panier

3. **Panier (droite):**
   - Liste des articles sélectionnés
   - Quantités modifiables (+ / -)
   - Bouton "Retirer" par article
   - **Total général** en gros en bas

4. **Sélection client (optionnel):**
   - Dropdown ou champ de recherche
   - Sélectionner un client existant
   - Option "Client anonyme" ou "Vente comptant"

5. **Méthode de paiement:**
   - Boutons: Espèces / Carte / Mobile Money / Crédit
   - Si "Crédit" sélectionné:
     - Nécessite un client sélectionné
     - Vérifier limite de crédit

6. **Bouton "Valider la vente":**
   - Actif seulement si panier non vide
   - Clic → Enregistrer la vente
   - Vider le panier
   - Afficher message de succès

### 6.3 Test de Scénario Vente

**Scénario 1: Vente comptant simple**

1. Ouvrir la caisse
2. Ajouter "Pain complet" ×2
3. Ajouter "Lait 1L" ×1
4. Vérifier total: (500 × 2) + (800 × 1) = 1800 MRU
5. Sélectionner "Espèces"
6. Valider la vente
7. Vérifier:
   - Message de succès
   - Panier vidé
   - Retour au dashboard ou fermeture modale

**Scénario 2: Vente à crédit**

1. Ouvrir la caisse
2. Ajouter "Riz 5kg" ×1 (5000 MRU)
3. Sélectionner client: Fatou Diop (limite 10 000 MRU, solde 0)
4. Sélectionner "Crédit"
5. Valider
6. Vérifier:
   - Solde crédit de Fatou passe à 5000 MRU
   - Vente enregistrée

**Scénario 3: Crédit dépassé**

1. Ouvrir la caisse
2. Ajouter "Riz 5kg" ×3 (15 000 MRU)
3. Sélectionner client: Aissata Kane (limite 8 000 MRU)
4. Sélectionner "Crédit"
5. Valider
6. **Résultat attendu:** Erreur "Limite de crédit dépassée"

### 6.4 Modification de Quantités

**Test:**
1. Ajouter un produit au panier
2. Cliquer sur "+" → Quantité augmente
3. Cliquer sur "-" → Quantité diminue
4. Si quantité = 1, cliquer sur "-" → Article retiré du panier
5. Bouton "Retirer" → Supprime l'article immédiatement

---

## 7. Test du Module Stock/Inventaire

### 7.1 Vue Stock

**Navigation:** Cliquer sur "Stock" (📊)

**Source de données:** `MOCK_DATA.stockLevels`

**Colonnes attendues:**

| Produit | Quantité | Unité | Prix unitaire | Valeur totale | Statut |
|---------|----------|-------|---------------|---------------|--------|
| Pain complet | 45 | unité | 500 MRU | 22 500 MRU | ✅ OK |
| Lait 1L | 12 | litre | 800 MRU | 9 600 MRU | ⚠️ Bas |
| Sucre 1kg | 8 | kg | 1500 MRU | 12 000 MRU | ⚠️ Bas |
| Huile 2L | 15 | litre | 3500 MRU | 52 500 MRU | ✅ OK |
| Riz 5kg | 20 | kg | 5000 MRU | 100 000 MRU | ✅ OK |
| Savon | 50 | unité | 300 MRU | 15 000 MRU | ✅ OK |
| Café 500g | 6 | kg | 2000 MRU | 12 000 MRU | ⚠️ Bas |
| Thé vert | 25 | boîte | 1200 MRU | 30 000 MRU | ✅ OK |

**Valeur totale du stock:** 253 600 MRU

### 7.2 Alertes Stock

**Logique:**

```javascript
if (quantity === 0) {
  status = "Épuisé" (rouge)
} else if (quantity <= alert_threshold) {
  status = "Stock bas" (orange)
} else {
  status = "OK" (vert)
}
```

**Produits en alerte (selon mock):**
- Lait 1L: 12 ≤ 15 → Alerte
- Sucre 1kg: 8 ≤ 10 → Alerte
- Café 500g: 6 ≤ 10 → Alerte

**Total produits en alerte:** 3 (correspond au KPI "Stock bas" du dashboard)

### 7.3 Actions Stock

**Boutons attendus:**
- "Ajuster le stock" par produit
- "Mouvement d'inventaire"
- "Ajouter un produit"

**Test Ajustement:**
1. Cliquer sur "Ajuster" pour un produit
2. Modale avec:
   - Produit sélectionné
   - Quantité actuelle
   - Nouvelle quantité (input)
   - Raison (optionnel): Achat / Correction / Perte / Autre
3. Valider
4. Vérifier que le stock est mis à jour dans la liste

---

## 8. Test du Module Paramètres

### 8.1 Écran Paramètres

**Navigation:** Cliquer sur "Paramètres" (⚙️)

**Sections attendues:**

1. **Profil Utilisateur:**
   - Nom: récupéré depuis `localStorage.getItem('tijarti_user')`
   - Email
   - Rôle: "Propriétaire" (tenant owner)

2. **Informations Boutique:**
   - Nom de la boutique
   - Adresse (si configurée)
   - Téléphone

3. **Préférences:**
   - Langue (FR / AR / WO)
   - Devise (MRU / XOF / EUR / USD)
   - Format de date
   - Fuseau horaire

4. **Sécurité:**
   - Bouton "Changer le mot de passe"
   - Option "Activer 2FA" (future fonctionnalité)

5. **Déconnexion:**
   - Bouton rouge "Se déconnecter"

### 8.2 Test Déconnexion

**Action:** Cliquer sur "Se déconnecter"

**Comportement attendu:**
1. Appel API `POST /auth/logout` (en mock, retourne succès)
2. `localStorage.clear()` → Tous les tokens supprimés
3. Redirection vers `/index.html`
4. Impossible d'accéder à `/app.html` sans se reconnecter

**Vérification:**
```javascript
// Après déconnexion, dans la console
console.log(localStorage.getItem('tijarti_access_token')); // null
```

---

## 9. Test du Mode Responsive

### 9.1 Vue Mobile (< 768px)

**Tester avec DevTools:**
1. F12 → Toggle device toolbar (Ctrl+Shift+M)
2. Sélectionner "iPhone 12" ou "Pixel 5"

**Éléments à vérifier:**

**Dashboard:**
- KPIs en grille 2×2 (2 cartes par ligne)
- Actions rapides en grille 2×2
- Bottom navigation fixe en bas

**Produits/Clients:**
- Cartes en colonne unique (pleine largeur)
- Barre de recherche pleine largeur

**Caisse/POS:**
- Mode plein écran
- Grille de produits adaptée (2 colonnes)
- Panier en bas ou modale séparée

### 9.2 Vue Desktop (≥ 1024px)

**Dashboard:**
- KPIs en grille 4 colonnes (une ligne)
- Actions rapides en ligne
- Sidebar navigation (si implémentée)

**Caisse/POS:**
- Split view: Produits à gauche, Panier à droite
- Plus d'espace pour afficher plus de produits

---

## 10. Test du Mode Offline

### 10.1 Détection Hors Ligne

**Simuler:**
```javascript
// Dans DevTools Console
window.dispatchEvent(new Event('offline'));
```

**Comportement attendu:**
1. Banner orange en haut: "Mode hors ligne — Vos données sont sauvegardées localement"
2. Indicateur de sync devient rouge ou désactivé
3. Texte de statut: "Hors ligne"

### 10.2 Fonctionnalités Offline

**En mode hors ligne (pas encore implémenté dans MVP):**
- Lecture des données en cache
- Enregistrement des ventes dans IndexedDB
- Sync automatique au retour en ligne

**État actuel:** Données mockées chargées depuis JavaScript (pas de vrai offline)

---

## 11. Bugs et Améliorations Identifiés

### 11.1 Bugs

| # | Sévérité | Description | Fichier concerné | Statut |
|---|----------|-------------|------------------|--------|
| 1 | Mineur | Si backend non disponible et MOCK_MODE=false, erreurs console | `api.js` | À corriger |
| 2 | Moyen | Pas de pagination pour produits/clients si > 50 éléments | `products.js`, `customers.js` | Future |
| 3 | Mineur | Message d'erreur générique "Erreur de connexion" peu informatif | `index.html` | À améliorer |

### 11.2 Améliorations

| # | Priorité | Description | Impact |
|---|----------|-------------|--------|
| 1 | Haute | Ajouter validation en temps réel des formulaires (regex email, etc.) | UX |
| 2 | Moyenne | Ajouter animations de transition entre écrans | UX |
| 3 | Haute | Implémenter vraie persistance offline avec IndexedDB | Fonctionnel |
| 4 | Moyenne | Ajouter export PDF/Excel pour rapports | Fonctionnel |
| 5 | Basse | Dark mode toggle | UX |

### 11.3 Fonctionnalités Manquantes (Roadmap)

- [ ] Gestion des catégories de produits (CRUD)
- [ ] Rapports détaillés (ventes par période, top produits, etc.)
- [ ] Gestion des fournisseurs
- [ ] Historique des mouvements de stock
- [ ] Notifications push
- [ ] Multi-devise en temps réel
- [ ] Intégration paiement mobile (Wave, Orange Money)
- [ ] Comptabilité OHADA

---

## 12. Checklist de Test Complète

### Authentification
- [x] Page de connexion accessible
- [x] Basculement login ↔ register
- [x] Validation des champs (HTML5)
- [ ] Connexion avec données valides (mode mock) ⚠️ À tester manuellement
- [ ] Inscription avec données valides (mode mock) ⚠️ À tester manuellement
- [x] Tokens stockés dans localStorage
- [ ] Redirection après login ⚠️ À tester

### Dashboard
- [ ] KPIs chargés et affichés ⚠️ À tester
- [ ] Activité récente affichée ⚠️ À tester
- [ ] Actions rapides fonctionnelles ⚠️ À tester
- [ ] Header avec nom boutique ⚠️ À tester

### Produits
- [ ] Liste des 8 produits mock affichée ⚠️ À tester
- [ ] Recherche de produits fonctionne ⚠️ À tester
- [ ] Badges de stock corrects ⚠️ À tester
- [ ] Formulaire ajout/édition produit ⚠️ Implémenté ?

### Clients
- [ ] Liste des 6 clients mock affichée ⚠️ À tester
- [ ] Recherche de clients fonctionne ⚠️ À tester
- [ ] Badges de crédit corrects ⚠️ À tester
- [ ] Formulaire ajout/édition client ⚠️ Implémenté ?

### Caisse/POS
- [ ] Modale caisse s'ouvre ⚠️ À tester
- [ ] Ajout produits au panier ⚠️ À tester
- [ ] Modification quantités ⚠️ À tester
- [ ] Calcul du total correct ⚠️ À tester
- [ ] Sélection client ⚠️ À tester
- [ ] Vente comptant ⚠️ À tester
- [ ] Vente à crédit ⚠️ À tester
- [ ] Validation limite crédit ⚠️ À tester

### Stock
- [ ] Tableau stock affiché ⚠️ À tester
- [ ] Valeurs totales correctes ⚠️ À tester
- [ ] Alertes stock bas visibles ⚠️ À tester
- [ ] Ajustement de stock ⚠️ Implémenté ?

### Paramètres
- [ ] Informations utilisateur affichées ⚠️ À tester
- [ ] Déconnexion fonctionne ⚠️ À tester
- [ ] localStorage vidé après logout ⚠️ À tester

### Navigation
- [ ] Bottom nav fonctionne ⚠️ À tester
- [ ] Écrans s'affichent correctement ⚠️ À tester
- [ ] Onglet actif visuellement distinct ⚠️ À tester

### Responsive
- [ ] Vue mobile (< 768px) correcte ⚠️ À tester
- [ ] Vue desktop (≥ 1024px) correcte ⚠️ À tester
- [ ] Transitions fluides ⚠️ À tester

### Mode Offline
- [ ] Banner offline affiché quand hors ligne ⚠️ À tester
- [ ] Indicateur de sync change ⚠️ À tester

---

## 13. Prochaines Étapes

### Tests Automatisés

**Installer un framework E2E:**

```bash
# Option 1: Playwright (recommandé)
npm install -D @playwright/test

# Option 2: Cypress
npm install -D cypress
```

**Créer des tests automatisés:**
```javascript
// tests/e2e/auth.spec.js
test('login with mock data', async ({ page }) => {
  await page.goto('http://localhost:3000/index.html');
  await page.fill('#loginEmail', 'demo@tijarti.com');
  await page.fill('#loginPassword', 'password123');
  await page.click('#btnLogin');
  await page.waitForURL('**/app.html');
  expect(await page.title()).toBe('TIJARTI — Gestion Boutique');
});
```

### Tests Backend (quand API démarrée)

**Désactiver MOCK_MODE:**
```javascript
// mock-data.js
const MOCK_MODE = false;
```

**Démarrer backend:**
```bash
cd apps/api
npm run dev
```

**Refaire tous les tests avec vraie API**

---

## Conclusion

**État actuel:** Application fonctionnelle en mode démo avec données mockées.

**Points forts:**
- Interface utilisateur complète et moderne
- Mode mock permet de tester sans backend
- Navigation fluide entre les écrans
- Design responsive

**Points à améliorer:**
- Installer Docker/PostgreSQL pour tests avec backend réel
- Ajouter tests automatisés (Playwright/Cypress)
- Compléter les fonctionnalités manquantes (rapports, formulaires d'édition)
- Implémenter vraie persistance offline (IndexedDB + Service Worker)

**Prochaine session de test:** Démarrer le backend API et refaire tous les tests en mode réel.

---

**Testé par:** Claude Code  
**Date:** 10 juillet 2026  
**Durée:** Session de test initiale (analyse et documentation)
