# Approche Simplifiée : Gestion Tiers (Clients + Fournisseurs)

**Date :** 10 juillet 2026  
**Contexte :** Refonte complète suite à feedback utilisateur

---

## 🎯 Le Problème Identifié

### Feedback utilisateur (Cheikh)
> "C'est trop compliqué pour une personne normale. Et il manque les FOURNISSEURS ! En comptabilité réelle, on a des clients (à qui on vend) ET des fournisseurs (à qui on achète). On ne peut pas avoir seulement des clients."

### Problèmes de l'ancienne approche
1. ❌ **Pas de gestion fournisseurs** : Seulement des clients
2. ❌ **Trop complexe** : 12 champs, plusieurs sections, jauges visuelles
3. ❌ **Temps de remplissage** : 3-4 minutes par tiers
4. ❌ **Ne reflète pas la réalité** : Comptabilité = clients + fournisseurs

---

## ✅ La Nouvelle Solution

### Concept : "Tiers" au lieu de "Clients"

**Un TIERS c'est :**
- Soit un **CLIENT** (personne à qui je vends)
- Soit un **FOURNISSEUR** (personne à qui j'achète)

### Architecture

```
Onglet "Tiers" (renommé de "Clients")
├── Sous-onglet : Mes Clients (👥)
├── Sous-onglet : Mes Fournisseurs (🏭)
└── Sous-onglet : Tous les tiers (📋)
```

---

## 📋 Formulaire Ultra-Simplifié

### Étape 1 : Type de tiers (Radio button)
```
○ 👤 Client (je lui vends)
○ 🏭 Fournisseur (je lui achète)
```

### Étape 2 : Informations de base (5 champs seulement)
1. **Nom** * (obligatoire)
2. **Téléphone** * (obligatoire)
3. **Adresse** (optionnel)

### Étape 3 : Gestion crédit (section extensible via checkbox)

#### Si CLIENT sélectionné :
- ☐ **Autoriser le crédit pour ce client**
  - Limite de crédit (MRU)
  - Délai de paiement (7/15/30/45/60 jours)
  - _"Le montant maximum que ce client peut me devoir"_

#### Si FOURNISSEUR sélectionné :
- ☐ **Acheter à crédit chez ce fournisseur**
  - Ma limite d'achat à crédit (MRU)
  - Délai de paiement (7/15/30/45/60 jours)
  - _"Le montant maximum que je peux lui devoir"_

---

## 🎨 Design Épuré

### Principes de design
1. **Minimalisme** : Seulement l'essentiel
2. **Clarté** : Radio buttons grands et lisibles
3. **Pas de surcharge visuelle** : Pas de jauges, pas de badges sauf nécessaire
4. **Textes explicatifs** : Info-text sous chaque champ important
5. **Inputs simples** : Bordure fine (1px), padding normal

### Palette de couleurs
- Background : #f8fafc (gris très clair)
- Cards : #ffffff (blanc)
- Bordures : #e2e8f0 (gris clair)
- Texte principal : #0f172a (presque noir)
- Texte secondaire : #64748b (gris moyen)
- Accent : #3b82f6 (bleu)
- Badge Client : #dbeafe (bleu clair) / #1e40af (bleu foncé)
- Badge Fournisseur : #fef3c7 (jaune clair) / #92400e (marron)

---

## 📊 Comparaison Avant vs Après

| Critère                    | Version Complexe | Version Simple |
|----------------------------|------------------|----------------|
| **Gestion fournisseurs**   | ❌ Non           | ✅ Oui         |
| **Nombre de champs**       | 12               | 5              |
| **Temps de remplissage**   | 3-4 min          | 30 sec         |
| **Facilité d'usage**       | Difficile        | Très facile    |
| **Design**                 | Surchargé        | Épuré          |
| **Adapté débutants**       | ❌ Non           | ✅ Oui         |
| **Reflète la réalité**     | ❌ Non           | ✅ Oui         |

---

## 🔧 Implémentation Technique

### 1. Renommer l'onglet
```javascript
// Dans app.html, remplacer :
<button class="nav-item" data-screen="screenClients">Clients</button>

// Par :
<button class="nav-item" data-screen="screenTiers">Tiers</button>
```

### 2. Ajouter les sous-onglets
```html
<div class="section-nav">
  <button class="active" onclick="showTierType('clients')">👥 Clients</button>
  <button onclick="showTierType('fournisseurs')">🏭 Fournisseurs</button>
  <button onclick="showTierType('tous')">📋 Tous</button>
</div>
```

### 3. Structure de données

#### Ancien modèle (Customer)
```javascript
{
  id: 1,
  full_name: "Fatou Diop",
  phone: "+22245678901",
  credit_balance: 0,
  credit_limit: 10000
}
```

#### Nouveau modèle (Tier)
```javascript
{
  id: 1,
  type: "client",              // NOUVEAU : "client" ou "fournisseur"
  name: "Fatou Diop",
  phone: "+22245678901",
  address: "Marché central",    // NOUVEAU
  credit_enabled: true,         // NOUVEAU
  credit_limit: 10000,
  payment_terms: 30,            // NOUVEAU : délai en jours
  balance: 0,                   // Montant actuel (créance client ou dette fournisseur)
  notes: ""                     // NOUVEAU
}
```

### 4. Fichiers à modifier

#### A. Renommer customers.js → tiers.js
```bash
mv customers.js tiers.js
```

#### B. Mettre à jour l'objet global
```javascript
// Ancien
const Customers = { ... }

// Nouveau
const Tiers = {
  currentFilter: 'tous',  // 'clients', 'fournisseurs', 'tous'
  
  async loadTiers(type = 'tous') {
    // Charger selon le filtre
  },
  
  renderTiers(tiers, type) {
    // Afficher avec badge CLIENT ou FOURNISSEUR
  },
  
  showAddForm() {
    // Nouveau formulaire simplifié
  },
  
  toggleTierType() {
    // Basculer entre client/fournisseur
  },
  
  // ...
}
```

#### C. Mock data enrichi
```javascript
// Dans mock-data.js
const MOCK_DATA = {
  tiers: [
    // Clients
    {
      id: 1,
      type: "client",
      name: "Fatou Diop",
      phone: "+22245678901",
      address: "Tevragh Zeina",
      credit_enabled: true,
      credit_limit: 10000,
      payment_terms: 30,
      balance: 0
    },
    {
      id: 2,
      type: "client",
      name: "Mamadou Sall",
      phone: "+22245678902",
      address: "Ksar",
      credit_enabled: true,
      credit_limit: 15000,
      payment_terms: 30,
      balance: 5500
    },
    
    // Fournisseurs
    {
      id: 3,
      type: "fournisseur",
      name: "Boulangerie Al Baraka",
      phone: "+22245555555",
      address: "Marché capital",
      credit_enabled: true,
      credit_limit: 50000,
      payment_terms: 30,
      balance: 25000  // Dette de 25,000 MRU
    },
    {
      id: 4,
      type: "fournisseur",
      name: "Grossiste Mauritanien",
      phone: "+22245666666",
      address: "Zone industrielle",
      credit_enabled: false,
      credit_limit: 0,
      payment_terms: 0,
      balance: 0
    }
  ]
}
```

---

## 🎬 User Flow Simplifié

### Scénario 1 : Ajouter un client
1. Cliquer sur "Tiers" dans la navigation
2. Cliquer sur "+ Nouveau"
3. Sélectionner "👤 Client"
4. Remplir nom + téléphone (obligatoires)
5. (Optionnel) Cocher "Autoriser le crédit"
6. Cliquer "Enregistrer le client"
7. ✅ Client ajouté en 30 secondes

### Scénario 2 : Ajouter un fournisseur
1. Cliquer sur "Tiers" dans la navigation
2. Cliquer sur "+ Nouveau"
3. Sélectionner "🏭 Fournisseur"
4. Remplir nom + téléphone (obligatoires)
5. (Optionnel) Cocher "Acheter à crédit chez ce fournisseur"
6. Cliquer "Enregistrer le fournisseur"
7. ✅ Fournisseur ajouté en 30 secondes

### Scénario 3 : Filtrer la liste
1. Dans l'onglet "Tiers"
2. Cliquer sur "👥 Clients" → Voir seulement les clients
3. Cliquer sur "🏭 Fournisseurs" → Voir seulement les fournisseurs
4. Cliquer sur "📋 Tous" → Voir tout le monde

---

## 🚀 Plan d'implémentation

### Phase 1 : Renommer (10 min)
1. ✅ Renommer fichier `customers.js` → `tiers.js`
2. ✅ Renommer objet `Customers` → `Tiers`
3. ✅ Renommer onglet "Clients" → "Tiers" dans `app.html`
4. ✅ Mettre à jour les références dans `main.js`

### Phase 2 : Ajouter sous-onglets (20 min)
1. ✅ Créer la navigation "Clients / Fournisseurs / Tous"
2. ✅ Implémenter le filtre `showTierType(type)`
3. ✅ Adapter `renderTiers()` pour afficher les badges

### Phase 3 : Nouveau formulaire (30 min)
1. ✅ Implémenter radio buttons "Client / Fournisseur"
2. ✅ Formulaire simplifié (5 champs)
3. ✅ Section crédit extensible
4. ✅ Texte dynamique selon type (client vs fournisseur)

### Phase 4 : Mock data (15 min)
1. ✅ Ajouter champ `type` dans mock data
2. ✅ Ajouter quelques fournisseurs
3. ✅ Tester l'affichage

### Phase 5 : Tests (15 min)
1. ✅ Ajouter un client
2. ✅ Ajouter un fournisseur
3. ✅ Filtrer par type
4. ✅ Vérifier l'enregistrement

**Temps total estimé : 1h30**

---

## 📈 Impact Métier

### Avant (sans fournisseurs)
- ❌ Impossible de suivre mes dettes fournisseurs
- ❌ Pas de traçabilité des achats à crédit
- ❌ Vision comptable incomplète
- ❌ Ne reflète pas la réalité du commerce

### Après (avec fournisseurs)
- ✅ Suivi complet : clients + fournisseurs
- ✅ Gestion dettes fournisseurs
- ✅ Vision comptable complète (créances + dettes)
- ✅ Reflète la réalité du commerce mauritanien

---

## 💡 Avantages de cette approche

### 1. Réalisme comptable
- **Créances clients** : "Fatou me doit 5,000 MRU"
- **Dettes fournisseurs** : "Je dois 25,000 MRU à la Boulangerie"
- Vision complète de la trésorerie

### 2. Simplicité d'usage
- 5 champs au lieu de 12
- 30 secondes au lieu de 3 minutes
- Compréhensible par n'importe qui

### 3. Évolutivité
- Base solide pour ajouter plus tard :
  - Historique des transactions
  - Échéances de paiement
  - Rapports comptables
  - Relances automatiques

### 4. Cohérence
- Même structure pour clients et fournisseurs
- Code réutilisable
- Maintenance facilitée

---

## 🎯 Prochaines étapes

### Court terme (cette semaine)
1. Implémenter le nouveau formulaire simplifié
2. Tester avec des utilisateurs réels
3. Recueillir les retours

### Moyen terme (2 semaines)
1. Dashboard "Trésorerie" :
   - Total créances clients
   - Total dettes fournisseurs
   - Solde net
2. Écran "Échéances" :
   - Paiements clients à recevoir
   - Paiements fournisseurs à faire

### Long terme (1 mois)
1. Historique des transactions par tiers
2. Relances automatiques (clients en retard)
3. Rapports comptables (balance âgée)
4. Export Excel/PDF

---

**📁 Fichier de démonstration :** `DESIGN_SIMPLIFIE_TIERS.html`  
**🎯 Objectif :** Rendre TIJARTI accessible à tous, tout en reflétant la vraie comptabilité
