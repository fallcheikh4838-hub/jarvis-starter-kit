# Guide d'Utilisation des Modales - TIJARTI

> Guide rapide pour utiliser les nouvelles fonctionnalités

---

## 🛒 Nouvelle Vente (Caisse/POS)

### Comment faire une vente ?

**1. Ouvrir la caisse**
- Depuis le dashboard, cliquer sur "Nouvelle vente"

**2. Choisir le client (optionnel)**
- Sélectionner un client existant dans la liste déroulante
- Ou laisser "Client anonyme" pour une vente sans compte client

**3. Ajouter des produits**
- Dans le menu déroulant "Ajouter un produit", choisir un produit
- Cliquer sur le bouton "+"
- Le produit s'ajoute au panier

**4. Gérer le panier**
- Augmenter la quantité : bouton "+"
- Diminuer la quantité : bouton "−"
- Retirer un produit : bouton "×" rouge
- Le total se calcule automatiquement

**5. Choisir le mode de paiement**
- Espèces (par défaut)
- À crédit (si le client a une limite de crédit)
- Mobile Money
- Virement bancaire

**6. Enregistrer**
- Cliquer "Enregistrer la vente"
- Un message de confirmation apparaît
- La vente est enregistrée dans l'historique
- Le stock est automatiquement mis à jour

### ⚠️ Limitations
- Impossible d'ajouter plus que le stock disponible
- Le panier ne peut pas être vide
- Les ventes à crédit vérifient la limite du client

---

## 📦 Nouveau Produit

### Comment ajouter un produit ?

**1. Accès**
- Aller sur l'écran "Produits" (navigation en bas)
- Cliquer sur le bouton "+ Nouveau" en haut à droite

**2. Informations obligatoires**
- **Nom du produit** : Ex: "Pain complet"
- **Prix de vente** : Le prix auquel vous vendez (en MRU)

**3. Informations optionnelles**
- **Catégorie** : Épicerie, Boulangerie, Boissons, Hygiène, Fruits & Légumes
- **Prix d'achat** : Ce que vous avez payé (pour calculer la marge)
- **Unité** : Unité, Kilogramme, Litre, Mètre, Boîte
- **Stock initial** : Si vous avez déjà du stock
- **Description** : Notes supplémentaires

**4. Enregistrer**
- Cliquer "Créer le produit"
- Le produit apparaît immédiatement dans la liste

### 💡 Astuce
Si vous entrez un stock initial > 0, un mouvement d'inventaire de type "Achat" est automatiquement créé avec ce stock.

---

## 👥 Nouveau Client

### Comment ajouter un client ?

**1. Accès**
- Aller sur l'écran "Clients" (navigation en bas)
- Cliquer sur le bouton "+ Nouveau" en haut à droite

**2. Informations obligatoires**
- **Nom complet** : Ex: "Fatou Diop"
- **Téléphone** : Ex: "+222 XX XX XX XX"

**3. Informations optionnelles**
- **Email** : Adresse email du client
- **Adresse** : Adresse physique
- **Limite de crédit** : Montant maximum que le client peut acheter à crédit (en MRU)
- **Notes** : Informations supplémentaires (ex: "Client fidèle depuis 2020")

**4. Enregistrer**
- Cliquer "Créer le client"
- Le client apparaît dans la liste avec son solde crédit (0 MRU au départ)

### 💡 Gestion du Crédit
- La limite de crédit définit combien le client peut devoir maximum
- À chaque vente à crédit, le solde augmente
- À chaque paiement, le solde diminue
- Si le solde dépasse 80% de la limite : badge jaune "warning"
- Si le solde dépasse 100% de la limite : badge rouge "critical"

---

## 📊 Ajustement Stock

### Quand ajuster le stock ?

- **Achat** : Vous avez reçu une nouvelle livraison de produits
- **Ajustement inventaire** : Après un inventaire physique, corriger le stock informatique
- **Retour client** : Un client ramène un produit défectueux
- **Perte/Casse** : Produit périmé, cassé, volé

### Comment ajuster ?

**1. Accès**
- Depuis le dashboard, cliquer sur "Ajuster stock"

**2. Sélectionner le produit**
- Choisir le produit dans la liste déroulante
- Le stock actuel est affiché à côté du nom

**3. Type de mouvement**
- **Achat (entrée)** : Augmente le stock
- **Ajustement inventaire** : Peut augmenter ou diminuer
- **Retour client** : Augmente le stock
- **Perte/Casse** : Diminue le stock

**4. Quantité**
- Entrer la quantité (toujours en valeur positive)
- Le système sait automatiquement si c'est une entrée ou sortie selon le type

**5. Prix unitaire (optionnel)**
- Pour les achats, entrer le prix d'achat unitaire
- Permet de suivre la valeur du stock

**6. Raison (optionnel)**
- Note explicative : "Livraison du 9 juillet", "Inventaire mensuel", etc.

**7. Enregistrer**
- Cliquer "Enregistrer"
- Le stock est mis à jour immédiatement
- L'ajustement apparaît dans l'historique des mouvements

---

## 🎨 Navigation entre les Modales

### Raccourcis Utiles

**Fermer une modale :**
- Cliquer sur le "×" en haut à droite
- Cliquer sur "Annuler"
- (Bientôt : touche Échap)

**Enregistrer rapidement :**
- (Bientôt : touche Entrée pour valider)

### Workflow Typique

**Scénario 1 : Premier stock**
1. Créer les produits (Modale Nouveau Produit)
2. Ajouter le stock initial via "Stock initial" dans la modale
3. Ou utiliser "Ajuster stock" après création

**Scénario 2 : Nouvelle vente**
1. Ouvrir "Nouvelle vente"
2. Si client inconnu : fermer et aller créer le client d'abord
3. Retourner à "Nouvelle vente"
4. Sélectionner le client et faire la vente

**Scénario 3 : Réapprovisionnement**
1. Ouvrir "Ajuster stock"
2. Sélectionner chaque produit reçu
3. Type "Achat"
4. Entrer quantité + prix d'achat
5. Répéter pour tous les produits

---

## ⚡ Astuces Pro

### Ventes Rapides
- Les clients les plus fréquents apparaissent en haut de la liste
- Les produits gardent leur ordre pour faciliter la sélection répétée

### Gestion Stock
- Vérifier régulièrement l'écran "Stock" (navigation en bas)
- Les produits avec stock bas ont un badge jaune "Bas"
- Prévoir le réapprovisionnement avant la rupture

### Crédit Client
- Définir des limites de crédit raisonnables selon la confiance
- Suivre le solde dans l'écran "Clients"
- Badge rouge = urgent, recouvrer le crédit

### Organisation
- Utiliser les catégories de produits pour s'y retrouver
- Ajouter des descriptions aux produits similaires
- Noter les informations importantes dans "Notes" client

---

## 🐛 Problèmes Courants

### "Erreur lors de l'enregistrement"
- Vérifier que le backend API est bien démarré
- Vérifier la connexion internet
- Regarder la console du navigateur (F12)

### "Stock insuffisant"
- Le produit n'a plus assez de stock pour la quantité demandée
- Vérifier le stock actuel dans l'écran "Stock"
- Réapprovisionner si nécessaire

### "Veuillez remplir les champs obligatoires"
- Les champs marqués avec * sont obligatoires
- Remplir au minimum le nom et le prix (produit) ou nom et téléphone (client)

### Le panier ne calcule pas bien
- Actualiser la page (F5)
- Vider le panier et recommencer
- Signaler le bug avec détails

---

## 📱 Mode Mobile

Toutes les modales sont optimisées pour mobile :
- Plein écran sur smartphone
- Clavier adapté (numérique pour les prix/quantités)
- Boutons tactiles larges
- Scroll fluide dans les longs formulaires

---

## 🎯 Prochainement

Fonctionnalités en développement :
- Édition de produits/clients existants (double-clic)
- Suppression avec confirmation
- Historique complet des ventes par client
- Impression de reçu/facture
- Scan de code-barres pour ajouter produits rapidement
- Recherche intelligente dans les listes déroulantes

---

**Date:** 2026-07-09  
**Version:** 1.0.0  
**Application:** TIJARTI Web PWA
