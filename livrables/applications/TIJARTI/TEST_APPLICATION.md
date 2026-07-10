# Test de l'Application TIJARTI - Mode Démo

> Date: 2026-07-10 (Mise à jour)
> Mode: Démonstration avec données mockées  
> Serveur: http://localhost:9000

---

## 🔧 Corrections Appliquées (2026-07-10)

### Problèmes résolus :
1. ✅ **Erreur "Erreur lors du chargement"** sur l'écran Caisse (suppression de l'appel à une fonction inexistante `renderCustomers()`)
2. ✅ **Modes de paiement** :
   - Retiré "Carte bancaire" de l'écran Caisse
   - Retiré "Virement bancaire" de la modale Nouvelle vente
   - Modes restants : **Espèces, Mobile Money, À crédit**
3. ✅ **Affichage des boutons de paiement** :
   - Grille en 3 colonnes (au lieu de 2×2)
   - Cartes plus grandes et mieux espacées
   - Meilleur contraste et lisibilité

---

## ✅ Serveur Lancé

L'application web TIJARTI est maintenant accessible sur :

**http://localhost:9000**

Le serveur tourne en arrière-plan avec des données de démonstration pré-chargées.

---

## 🎯 Checklist de Test

### 1. Page de Connexion

**URL:** http://localhost:9000/index.html

**Actions à tester:**
- [x] La page s'affiche correctement
- [ ] Le formulaire de connexion est visible
- [ ] En mode démo, on peut se connecter avec n'importe quel email/mot de passe
- [ ] Après connexion, redirection vers app.html

**Test rapide:**
- Email: `demo@tijarti.com`
- Mot de passe: `demo`
- Cliquer "Se connecter"

---

### 2. Dashboard (Page Principale)

**URL:** http://localhost:9000/app.html

**Éléments à vérifier:**

#### Header
- [x] Logo "TIJARTI" visible
- [x] Nom de la boutique "Boutique du Marché"
- [x] Statut de synchronisation affiché

#### KPIs (Cartes de statistiques)
- [ ] Chiffre d'affaires: 45 000 MRU
- [ ] Ventes: 12 transactions
- [ ] Crédit en cours: 8 500 MRU
- [ ] Stock bas: 3 produits

#### Actions Rapides
- [ ] Bouton "Nouvelle vente" visible
- [ ] Bouton "Ajuster stock" visible
- [ ] Bouton "Nouveau client" visible
- [ ] Bouton "Rapports" visible

#### Activité Récente
- [ ] Liste des 5 dernières ventes affichée
- [ ] Noms des clients visibles
- [ ] Montants des ventes visibles
- [ ] Timestamps relatifs ("Il y a X min")

---

### 3. Test Modale Nouvelle Vente

**Comment ouvrir:**
- Cliquer sur "Nouvelle vente" dans les actions rapides

**À tester:**

1. **Ouverture de la modale**
   - [ ] La modale s'affiche en overlay
   - [ ] Titre "Nouvelle Vente" visible
   - [ ] Bouton "×" de fermeture en haut à droite

2. **Sélection Client**
   - [ ] Liste déroulante des clients chargée
   - [ ] Option "Client anonyme" par défaut
   - [ ] 6 clients dans la liste (Fatou Diop, Mamadou Sall, etc.)

3. **Ajout de Produits**
   - [ ] Liste déroulante des produits chargée
   - [ ] 8 produits disponibles
   - [ ] Sélectionner "Pain complet" → Cliquer "+"
   - [ ] Le produit apparaît dans le panier
   - [ ] Prix unitaire 500 MRU affiché
   - [ ] Quantité = 1

4. **Gestion du Panier**
   - [ ] Bouton "+" augmente la quantité
   - [ ] Bouton "−" diminue la quantité
   - [ ] Bouton "×" rouge retire le produit
   - [ ] Total se calcule automatiquement
   - [ ] Ajouter plusieurs produits différents
   - [ ] Total = somme correcte

5. **Mode de Paiement**
   - [ ] 4 options disponibles :
     - Espèces
     - À crédit
     - Mobile Money
     - Virement bancaire

6. **Validation**
   - [ ] Cliquer "Enregistrer la vente"
   - [ ] Toast de confirmation s'affiche
   - [ ] Modale se ferme
   - [ ] Dashboard se rafraîchit
   - [ ] Nouvelle vente apparaît dans l'activité récente
   - [ ] Stats mises à jour (CA augmente)

**Test Cas Limite:**
- [ ] Panier vide → Bouton bloqué avec message d'erreur
- [ ] Quantité > stock → Message "Stock insuffisant"

---

### 4. Test Modale Nouveau Produit

**Comment ouvrir:**
- Aller sur l'écran "Produits" (navigation en bas)
- Cliquer sur "+ Nouveau" en haut à droite

**À tester:**

1. **Formulaire**
   - [ ] Champ "Nom du produit" (obligatoire)
   - [ ] Sélection "Catégorie" (5 options)
   - [ ] Champ "Prix de vente" (obligatoire)
   - [ ] Champ "Prix d'achat" (optionnel)
   - [ ] Sélection "Unité" (unité, kg, litre, mètre, boîte)
   - [ ] Champ "Stock initial" (optionnel)
   - [ ] Zone "Description" (optionnel)

2. **Création Produit**
   - [ ] Remplir nom: "Yaourt"
   - [ ] Prix vente: 400
   - [ ] Stock initial: 30
   - [ ] Cliquer "Créer le produit"
   - [ ] Toast de confirmation
   - [ ] Modale se ferme
   - [ ] Nouveau produit apparaît dans la liste

3. **Validation**
   - [ ] Champs obligatoires vides → Message d'erreur
   - [ ] Prix négatif → Bloqué par navigateur (input type="number")

---

### 5. Test Modale Nouveau Client

**Comment ouvrir:**
- Aller sur l'écran "Clients" (navigation en bas)
- Cliquer sur "+ Nouveau" en haut à droite

**À tester:**

1. **Formulaire**
   - [ ] Champ "Nom complet" (obligatoire)
   - [ ] Champ "Téléphone" (obligatoire)
   - [ ] Champ "Email" (optionnel)
   - [ ] Champ "Adresse" (optionnel)
   - [ ] Champ "Limite de crédit" (optionnel, défaut 0)
   - [ ] Zone "Notes" (optionnel)

2. **Création Client**
   - [ ] Remplir nom: "Khadija Mint"
   - [ ] Téléphone: "+22245678999"
   - [ ] Limite crédit: 15000
   - [ ] Cliquer "Créer le client"
   - [ ] Toast de confirmation
   - [ ] Modale se ferme
   - [ ] Nouveau client dans la liste

3. **Badge Crédit**
   - [ ] Solde 0 MRU → Badge vert "ok"
   - [ ] Vérifier les autres clients :
     - Mamadou (5500/15000) → Badge vert
     - Aminata (12000/10000) → Badge rouge "critical"
     - Ibrahima (7500/10000) → Badge jaune "warning"

---

### 6. Test Modale Ajustement Stock

**Comment ouvrir:**
- Depuis le dashboard, cliquer "Ajuster stock"

**À tester:**

1. **Formulaire**
   - [ ] Liste déroulante produits chargée
   - [ ] Stock actuel affiché à côté du nom
   - [ ] Sélection type de mouvement :
     - Achat (entrée)
     - Ajustement inventaire
     - Retour client
     - Perte/Casse

2. **Ajustement**
   - [ ] Sélectionner "Lait 1L" (stock actuel: 12)
   - [ ] Type: "Achat"
   - [ ] Quantité: 20
   - [ ] Prix unitaire: 600
   - [ ] Raison: "Réapprovisionnement 9 juillet"
   - [ ] Cliquer "Enregistrer"
   - [ ] Toast de confirmation
   - [ ] Modale se ferme

3. **Vérification Stock**
   - [ ] Aller sur écran "Stock"
   - [ ] Lait 1L devrait avoir 32 unités (12 + 20)
   - [ ] Valeur totale mise à jour

---

### 7. Navigation et Écrans

**Navigation Bas de Page:**
- [ ] 5 boutons : Accueil, Produits, Clients, Stock, Paramètres
- [ ] Bouton actif surligné en bleu
- [ ] Clic change d'écran sans rechargement

**Écran Produits:**
- [ ] 8 produits affichés
- [ ] Nom, catégorie, stock, prix visibles
- [ ] Barre de recherche fonctionnelle (taper "pain")
- [ ] Bouton "+ Nouveau" en haut

**Écran Clients:**
- [ ] 6 clients affichés
- [ ] Nom, téléphone, solde crédit visibles
- [ ] Badges de couleur selon le crédit
- [ ] Barre de recherche fonctionnelle
- [ ] Bouton "+ Nouveau" en haut

**Écran Stock:**
- [ ] 8 produits avec quantités
- [ ] Valeur totale du stock affichée
- [ ] Badges "OK", "Bas", "Critical" selon seuils
- [ ] Barre de recherche fonctionnelle

**Écran Paramètres:**
- [ ] Bouton "Se déconnecter" visible
- [ ] Clic → Confirmation → Retour à index.html

---

### 8. Responsive Design

**Test Mobile (réduire fenêtre < 768px):**
- [ ] Modales passent en plein écran
- [ ] Navigation reste en bas
- [ ] KPIs en 2 colonnes
- [ ] Actions rapides en 2 colonnes
- [ ] Textes lisibles
- [ ] Boutons tactiles assez grands

**Test Desktop (> 1024px):**
- [ ] KPIs en 4 colonnes
- [ ] Actions rapides en 4 colonnes
- [ ] Modales centrées max-width 600px
- [ ] Contenu centré max-width 1000px

---

### 9. Animations et UX

**Transitions:**
- [ ] Modales apparaissent avec fade + slide-up
- [ ] Cartes ont un effet hover (shadow + translateY)
- [ ] Boutons changent de couleur au survol
- [ ] Changements d'écran fluides

**Toast Notifications:**
- [ ] Apparaissent après actions
- [ ] Disparaissent automatiquement après 3s
- [ ] Couleurs selon type (succès vert, erreur rouge, info bleu)

**Loading States:**
- [ ] "Chargement..." affiché pendant fetch données
- [ ] Pas de blocage de l'interface

---

### 10. Mode Démo - Persistance

**Données en Mémoire:**
- [ ] Créer un produit → Apparaît immédiatement
- [ ] Faire une vente → Stats mises à jour
- [ ] Ajuster stock → Quantités changent
- [ ] Actualiser la page (F5) → Tout revient aux données initiales

**Limitations Mode Démo:**
- Données perdues au refresh
- Pas de sauvegarde sur serveur
- Pas d'authentification réelle
- Tous les emails/mots de passe fonctionnent

---

## 🐛 Bugs Connus à Signaler

Si tu trouves un problème, note :
1. **Écran** : Quel écran / modale
2. **Action** : Ce que tu as fait
3. **Résultat attendu** : Ce qui devrait se passer
4. **Résultat réel** : Ce qui se passe vraiment
5. **Console** : Ouvrir F12 → Onglet Console → Copier les erreurs

---

## 🎨 Points d'Attention Design

**Palette:**
- Bleu accent : #3b82f6
- Arrière-plan : #f8fafc
- Texte : #0f172a
- Bordures : #e2e8f0

**Typographie:**
- Police : Inter (Google Fonts)
- Tailles : 11px → 42px selon contexte

**Ombres:**
- Cartes : Shadow subtiles pour profondeur
- Modales : Shadow forte pour détachement

---

## 📱 Test Complet Recommandé

### Scénario 1 : Première Utilisation
1. Ouvrir http://localhost:9000
2. Se connecter (demo@tijarti.com / demo)
3. Explorer le dashboard
4. Naviguer entre les 4 écrans
5. Tester chaque modale une fois

### Scénario 2 : Workflow Complet
1. Créer un nouveau produit "Jus d'orange" (2000 MRU)
2. Ajuster son stock : Achat de 50 unités
3. Créer un nouveau client "Mohamed Fall"
4. Faire une vente :
   - Client: Mohamed Fall
   - Produits: Pain × 2, Lait × 1, Jus d'orange × 3
   - Paiement: Espèces
5. Vérifier que tout se met à jour

### Scénario 3 : Cas Limites
1. Essayer de vendre plus que le stock disponible
2. Essayer de valider une vente avec panier vide
3. Créer un produit sans remplir les champs obligatoires
4. Créer un client sans nom/téléphone

---

## ⚙️ Arrêter le Serveur

Pour arrêter le serveur quand tu as fini :

```bash
# Trouver le processus Node sur port 9000
netstat -ano | findstr ":9000"

# Tuer le processus (remplace PID par le numéro trouvé)
taskkill /PID <PID> /F
```

Ou simplement fermer le terminal si le serveur y tourne.

---

## 🚀 Prochaines Étapes

Après validation de ces tests :

1. **Installer PostgreSQL + Redis** pour tester avec vraies données
2. **Déployer en ligne** (Railway, Vercel, Netlify)
3. **Ajouter édition/suppression** des produits/clients
4. **Impression factures** PDF
5. **Mode offline complet** avec IndexedDB

---

**Status:** Serveur actif sur http://localhost:9000  
**Mode:** Démonstration avec données mockées  
**Date:** 2026-07-09  
**Prêt pour test:** ✅
