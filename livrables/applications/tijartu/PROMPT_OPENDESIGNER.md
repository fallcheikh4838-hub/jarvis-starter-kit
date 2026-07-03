# Prompt OpenDesigner - TIJARTI MVP

> Copie ce prompt dans OpenDesigner pour generer les designs UI de l'application.

---

## Le Prompt

Conçois l'interface mobile complète d'une application de gestion de boutique appelée **TIJARTI**, destinée aux commerçants mauritaniens. L'app est en Flutter, mobile-first (Android principalement). La devise est le MRU (Ouguiya mauritanien).

### Contexte utilisateur

Les utilisateurs sont des commerçants de quartier à Nouakchott (Mauritanie). Ils vendent des produits alimentaires, ménagers et divers. Ils ont besoin d'un outil simple pour :
- Enregistrer leurs ventes rapidement
- Suivre les crédits (dettes) de leurs clients
- Voir leur chiffre d'affaires du jour
- Gérer leur stock

Contraintes importantes :
- Interface SIMPLE, pas de complexité inutile. Ces commerçants ne sont pas forcément à l'aise avec la technologie
- Gros boutons, texte lisible, actions en 1-2 taps maximum
- Support bilingue Français / Arabe (prévoir l'espace pour le RTL)
- Mode sombre non nécessaire pour le MVP
- Couleur principale : vert (#2E7D32 ou similaire, couleur de confiance pour le commerce)
- Style moderne mais sobre, inspiré des meilleures apps fintech africaines (Wave, Orange Money)

---

### Ecrans à designer (7 ecrans)

#### Ecran 1 : Dashboard (Accueil)

L'ecran principal quand le commerçant ouvre l'app.

Contenu :
- En haut : salutation "Bonjour, [Prenom]" + date du jour
- Carte principale : Chiffre d'affaires du jour (gros chiffre en MRU)
- 3 mini-cartes en ligne : Nombre de ventes aujourd'hui | Total credits en cours | Produits en stock faible
- Section "Actions rapides" : 4 boutons carres (Nouvelle vente, Ajouter produit, Nouveau client, Encaisser credit)
- Section "Ventes recentes" : liste des 3-5 dernieres ventes avec heure, montant, et si c'est un credit

Navigation : Bottom bar avec 5 onglets (Accueil, Produits, Caisse, Clients, Plus)

#### Ecran 2 : POS / Caisse (Point de Vente)

L'ecran principal de vente. C'est LE coeur de l'app.

Layout en 2 zones :
- Zone haute (60%) : Panier en cours
  - Liste des articles ajoutes (nom, quantite, prix unitaire, sous-total par ligne)
  - Boutons +/- pour ajuster la quantite de chaque ligne
  - Bouton supprimer (icone poubelle) par ligne
  - En bas de la zone : Total du panier (gros, bien visible)

- Zone basse (40%) : Ajout de produits
  - Barre de recherche en haut ("Chercher un produit...")
  - Grille de produits les plus vendus (6-8 boutons carres avec nom + prix)
  - Bouton "Scanner" pour code-barres

En bas fixe : Bouton "Valider la vente" (pleine largeur, vert, gros)

#### Ecran 3 : Validation de vente (Bottom Sheet ou modal)

S'affiche quand le commercant appuie sur "Valider la vente".

Contenu :
- Resume : nombre d'articles, total
- Selection client (optionnel) : champ avec suggestion/recherche
- Type de paiement : 4 boutons (Cash | Credit | Masrivi | Bankily)
- Si Cash : champ "Montant recu" + calcul automatique du rendu monnaie
- Si Credit : affichage dette actuelle du client + avertissement si limite atteinte
- Bouton "Confirmer" en bas

#### Ecran 4 : Liste des clients

Contenu :
- Barre de recherche en haut
- Liste de clients, chaque carte affiche :
  - Nom du client
  - Telephone (si renseigne)
  - Badge colore avec le montant de la dette (vert si 0, orange si dette, rouge si limite atteinte)
  - Derniere visite (date)
- Bouton flottant "+" pour ajouter un client
- Filtre rapide en haut : "Tous | Avec dette | Sans dette"

#### Ecran 5 : Fiche client (detail)

Quand on tape sur un client dans la liste.

Contenu :
- En-tete : Nom, telephone, adresse
- Carte dette : montant total du, limite, barre de progression visuelle
- Bouton "Encaisser un paiement" (vert, proéminent)
- Historique : liste chronologique mixte des achats et paiements du client
  - Achats : date, montant, nombre articles, type paiement
  - Paiements : date, montant encaisse, mode

#### Ecran 6 : Encaissement credit (modal ou page)

Quand le commerçant encaisse un remboursement de dette.

Contenu :
- Nom du client + dette actuelle en gros
- Champ montant a encaisser (clavier numerique)
- Boutons rapides : "Tout payer" | "Moitie" | montant libre
- Mode de paiement : Cash | Masrivi | Bankily
- Note optionnelle
- Bouton "Confirmer l'encaissement"

#### Ecran 7 : Ticket / Recu de vente (apercu)

Affiche apres une vente confirmee, ou accessible depuis l'historique.

Contenu style ticket de caisse :
- Nom de la boutique en haut
- Date et heure
- Numero de vente
- Liste articles (nom, qte, prix, sous-total)
- Ligne de separation
- Total
- Type de paiement
- Si cash : montant recu + rendu
- Si credit : mention "A CREDIT" bien visible
- Nom du client (si renseigne)
- En bas : boutons "Partager" (WhatsApp) et "Fermer"

---

### Specifications design

- **Style** : Clean, minimal, cards avec ombres legeres, coins arrondis (12-16px)
- **Typographie** : Sans-serif moderne, tailles generously large (minimum 14sp pour le corps, 24sp+ pour les montants)
- **Couleurs** :
  - Primaire : Vert commerce (#2E7D32 ou equivalent)
  - Secondaire : Bleu confiance pour les actions secondaires
  - Danger/Dette : Rouge doux pour les alertes et dettes
  - Succes : Vert clair pour les confirmations
  - Fond : Gris tres clair (#F5F5F5) ou blanc
  - Cartes : Blanc avec ombre legere
- **Icones** : Material Design ou equivalent, remplies (filled), pas outline
- **Espacement** : Genereux, minimum 16px de padding partout
- **Bottom Navigation** : 5 onglets avec icones + labels (Accueil, Produits, Caisse, Clients, Plus)
- **Format** : Mobile (375x812 ou equivalent iPhone/Android standard)
- **Langue affichee** : Français

### Ce que je NE veux PAS

- Pas de design trop "corporate" ou complexe
- Pas de menus hamburger caches
- Pas de features avancées (rapports, graphiques complexes, multi-boutique)
- Pas de mode sombre
- Pas de onboarding/tutorial (l'app doit etre intuitive sans)
- Pas d'animations complexes dans les maquettes

### Livrables attendus

Genere les 7 ecrans decrits ci-dessus dans un style coherent, prets a etre implementes en Flutter. Chaque ecran doit etre sur un artboard separe, en resolution mobile standard.
