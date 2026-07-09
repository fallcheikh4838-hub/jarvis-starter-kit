# Prompt OpenDesigner - TIJARTI Frontend Design

> Prompt complet pour calibrer le design UI/UX de TIJARTI avec OpenDesigner

**Date:** 2026-07-09  
**Projet:** TIJARTI - Application de gestion généraliste pour petites activités économiques  
**Cible:** OpenDesigner (ou tout outil de design UI/UX)

---

## 📋 PROMPT POUR OPENDESIGNER

Copie-colle ce prompt directement dans OpenDesigner:

---

### CONTEXTE DU PROJET

Je travaille sur **TIJARTI**, une application web de gestion pour petites activités économiques (boutiques, ateliers, artisans) en Afrique francophone, spécifiquement en Mauritanie et au Sénégal.

**Problèmes adressés:**
- Valorisation du stock invisible (stock non suivi)
- Prix d'achat oubliés au fil du temps
- Ventes à crédit non tracées
- Impossibilité de suivre l'activité à distance

**Utilisateurs cibles:**
- Commerçants mauritaniens et sénégalais
- Âge: 25-55 ans
- Niveau tech: Moyen (utilisent WhatsApp, mobile money)
- Appareils: Smartphones Android bas de gamme (2-4GB RAM), connexion instable
- Langues: Français (principal), Arabe, Wolof

---

### ARCHITECTURE TECHNIQUE EXISTANTE

**Backend déjà implémenté (100%):**
- API REST Node.js + Express
- Base de données PostgreSQL (11 modèles)
- Authentification JWT
- Multi-tenant (SaaS)

**Stack Frontend à implémenter:**
- Framework: Next.js 14 (App Router)
- UI Library: React 18 + TypeScript
- Styling: Tailwind CSS + shadcn/ui
- PWA: Offline-first avec IndexedDB
- Responsive: Mobile-first design

**Modules fonctionnels:**
1. Auth (Login, Register)
2. Dashboard (KPIs, graphiques)
3. Produits (CRUD, catégories, recherche)
4. Stock (Mouvements, état actuel, alertes)
5. Ventes (Création facture, paiements, historique)
6. Clients (CRUD, crédit, historique achats)
7. Rapports (Ventes, stock, CA, marges)

---

### CONTRAINTES DE DESIGN CRITIQUES

**1. Connectivité Instable:**
- L'app DOIT fonctionner offline
- Indicateur de statut connexion visible
- Sync automatique quand connexion revient
- Feedback clair "Sauvegardé localement" vs "Synchronisé"

**2. Appareils Bas de Gamme:**
- Design léger (pas d'animations lourdes)
- Optimisé pour petits écrans (320px min)
- Touch-friendly (boutons min 44x44px)
- Pas de librairies JS lourdes

**3. Accessibilité:**
- Contraste élevé (WCAG AA minimum)
- Textes lisibles en plein soleil
- Icônes claires avec labels
- Support clavier complet

**4. Multilinguisme:**
- Interface en Français (priorité 1)
- Support futur Arabe (RTL) et Wolof
- Pas de texte hardcodé dans les images
- Place suffisante pour textes longs (Arabe verbeux)

**5. Contexte Mobile:**
- 80% des utilisateurs sur mobile
- Mode portrait prioritaire
- Navigation avec une main
- Bottom navigation bar

---

### PAGES À DESIGNER

#### 1. PAGE LOGIN / REGISTER

**URL:** `/login`, `/register`

**Éléments:**
- Logo TIJARTI (sobre, professionnel)
- Formulaire login: Email, Password
- Bouton "Se connecter" (CTA principal)
- Lien "Pas de compte? S'inscrire"
- Formulaire register: Nom complet, Email, Téléphone, Password, Nom boutique
- Checkbox "J'accepte les conditions"
- Indicateur de force du mot de passe

**Contraintes:**
- Formulaire simple, pas de distraction
- Erreurs de validation claires (en français)
- Pas de CAPTCHA (friction)
- Fonctionne offline après première connexion

**Inspiration:**
- Stripe Login (simple, épuré)
- Notion Login (moderne, minimal)

---

#### 2. DASHBOARD (PAGE D'ACCUEIL)

**URL:** `/dashboard`

**Sections:**

**A. Header (sticky top)**
- Logo + Nom boutique
- Indicateur sync (icône nuage)
- Notifications (icône cloche)
- Profil utilisateur (avatar + menu dropdown)

**B. KPIs (cards en haut)**
```
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ CA du jour  │ Ventes      │ Crédit      │ Stock bas   │
│ 45 000 MRU │ 12 ventes   │ 8 500 MRU   │ 3 produits  │
│ +12% ↑      │ +2 vs hier  │ 2 clients   │ ⚠️ Urgent    │
└─────────────┴─────────────┴─────────────┴─────────────┘
```

**C. Graphiques (2 colonnes sur desktop, 1 sur mobile)**
- Ventes des 7 derniers jours (line chart)
- Top 5 produits vendus (bar chart horizontal)
- Répartition paiements (donut chart: cash, crédit, mobile money)

**D. Actions rapides (boutons CTA)**
- ➕ Nouvelle vente (bouton principal, couleur accent)
- 📦 Ajuster stock
- 👤 Nouveau client
- 📊 Voir rapports

**E. Activité récente (liste)**
- Dernières ventes (5 max)
- Format: "Pain × 2 - 1 000 MRU - Client X - il y a 5 min"
- Lien "Voir tout"

**Contraintes:**
- Chargement rapide (<2s sur 3G)
- KPIs visibles sans scroll
- Graphiques simples (pas de librairies lourdes)
- Responsive (mobile = stack vertical)

**Inspiration:**
- Shopify Dashboard (KPIs clairs)
- Stripe Dashboard (graphiques élégants)
- Linear Dashboard (moderne, rapide)

---

#### 3. PAGE PRODUITS

**URL:** `/products`

**Sections:**

**A. Header page**
- Titre "Produits"
- Barre de recherche (icon search + placeholder "Rechercher un produit...")
- Filtres: Catégorie (dropdown), Stock (Tous/En stock/Rupture)
- Bouton "➕ Nouveau produit" (top-right)

**B. Table produits (responsive)**

**Desktop (table):**
```
┌─────────────┬──────────┬──────────┬────────────┬──────────┬─────────┐
│ Produit     │ Catégorie│ Prix     │ Stock      │ Valeur   │ Actions │
├─────────────┼──────────┼──────────┼────────────┼──────────┼─────────┤
│ 🍞 Pain     │ Aliments │ 500 MRU  │ 45 unités  │ 22500MRU│ ⋮ Menu  │
│ 🥛 Lait 1L │ Boissons │ 800 MRU  │ 12 L       │ 9600 MRU│ ⋮ Menu  │
│ 🧹 Balai    │ Ménage   │ 1500 MRU │ ⚠️ 2 (bas) │ 3000 MRU│ ⋮ Menu  │
└─────────────┴──────────┴──────────┴────────────┴──────────┴─────────┘
```

**Mobile (cards):**
```
┌──────────────────────────────────────┐
│ 🍞 Pain                        ⋮ Menu│
│ Aliments • 500 MRU                   │
│ Stock: 45 unités • Valeur: 22500 MRU│
└──────────────────────────────────────┘
```

**C. Menu actions (dropdown sur ⋮)**
- ✏️ Modifier
- 👁️ Voir détails
- 📊 Voir mouvements stock
- 🗑️ Supprimer

**D. Modal "Nouveau produit" (slide-over right)**
- Formulaire:
  - Nom produit *
  - SKU (optionnel)
  - Catégorie (dropdown + "Créer nouvelle")
  - Unité (dropdown: unité, kg, litre, mètre, boîte)
  - Prix de vente suggéré
  - Gérer le stock? (toggle)
  - Photo (upload optionnel)
- Boutons: "Annuler" (secondary) + "Créer" (primary)

**Contraintes:**
- Table responsive (cards sur mobile)
- Recherche instantanée (pas de bouton "chercher")
- Alertes stock bas visibles (⚠️ rouge)
- Pagination (20 par page) ou infinite scroll
- Images produits lazy-loaded

**Inspiration:**
- Notion Table View (filtres puissants)
- Airtable Grid (responsive élégant)
- Shopify Products (actions rapides)

---

#### 4. PAGE STOCK / INVENTAIRE

**URL:** `/inventory`

**Sections:**

**A. Header**
- Titre "Inventaire"
- Onglets: "État actuel" | "Mouvements" | "Alertes"
- Bouton "➕ Enregistrer mouvement"

**B. Onglet "État actuel"**
- Liste produits avec quantité actuelle
- Tri: Nom, Stock (croissant/décroissant), Valeur
- Affichage valeur totale stock en haut
- Couleurs: Vert (stock OK), Orange (bas), Rouge (rupture)

**C. Onglet "Mouvements"**
- Historique chronologique
- Filtres: Type (Achat/Vente/Ajustement/Perte), Produit, Dates
- Format ligne: "📥 Achat - Pain × 50 - 500 MRU/u - il y a 2h"
- Icônes: 📥 Achat, 📤 Vente, ⚙️ Ajustement, 🗑️ Perte

**D. Onglet "Alertes"**
- Produits en rupture (rouge)
- Produits stock bas (orange)
- Suggestion commande automatique
- Bouton action rapide "Enregistrer achat"

**E. Modal "Enregistrer mouvement"**
- Type de mouvement (radio: Achat/Ajustement/Perte)
- Produit (search dropdown)
- Quantité
- Prix unitaire (si achat)
- Notes (optionnel)

**Contraintes:**
- Mouvements en temps réel
- Calcul stock automatique
- Historique complet traçable
- Export CSV possible

**Inspiration:**
- Square Inventory (simple, clair)
- Toast POS (mouvements visuels)

---

#### 5. PAGE VENTES

**URL:** `/sales`

**Sections:**

**A. Deux vues: Liste | Nouvelle vente**

**Vue "Liste des ventes"**

**Header:**
- Titre "Ventes"
- Filtres: Période (Aujourd'hui/Semaine/Mois/Custom), Statut (Payé/Crédit/Annulé), Client
- Stats: CA période, Nb ventes, Marge moyenne

**Table ventes:**
```
┌────────────┬──────────┬──────────┬──────────┬───────────┬─────────┐
│ Facture    │ Client   │ Montant  │ Payé     │ Statut    │ Actions │
├────────────┼──────────┼──────────┼──────────┼───────────┼─────────┤
│ #FAC-001   │ Mamadou  │ 5500 MRU │ 5500 MRU │ ✅ Payé   │ 👁️ 🖨️  │
│ #FAC-002   │ Fatou    │ 3000 MRU │ 0 MRU    │ 💳 Crédit│ 💰 👁️  │
│ #FAC-003   │ -        │ 1200 MRU │ 1200 MRU │ ✅ Payé   │ 👁️ 🖨️  │
└────────────┴──────────┴──────────┴──────────┴───────────┴─────────┘
```

**Vue "Nouvelle vente"** (page séparée ou modal fullscreen)

**Layout:**
```
┌────────────────────────────────────────────────────────┐
│ Nouvelle vente                               [✕] Fermer│
├─────────────────────────────────┬──────────────────────┤
│                                 │                      │
│ PRODUITS                        │ RÉSUMÉ               │
│                                 │                      │
│ [Rechercher produit...]         │ Client: [Choisir]    │
│                                 │                      │
│ Produits ajoutés:               │ ─────────────────    │
│ ┌───────────────────────────┐  │ Pain × 2             │
│ │ Pain                      │  │ 1 000 MRU            │
│ │ 500 MRU × [2] = 1000 MRU │  │                      │
│ │              [🗑️ Retirer]│  │ Lait × 1             │
│ └───────────────────────────┘  │ 800 MRU              │
│                                 │                      │
│ ┌───────────────────────────┐  │ ─────────────────    │
│ │ Lait 1L                   │  │ Sous-total           │
│ │ 800 MRU × [1] = 800 MRU  │  │ 1 800 MRU            │
│ │              [🗑️ Retirer]│  │                      │
│ └───────────────────────────┘  │ TOTAL                │
│                                 │ 1 800 MRU            │
│ [➕ Ajouter un produit]         │                      │
│                                 │ Paiement:            │
│                                 │ ○ Cash               │
│                                 │ ● Crédit             │
│                                 │ ○ Mobile Money       │
│                                 │                      │
│                                 │ Montant reçu:        │
│                                 │ [0] MRU              │
│                                 │                      │
│                                 │ [Enregistrer vente]  │
│                                 │                      │
└─────────────────────────────────┴──────────────────────┘
```

**Contraintes:**
- Recherche produit ultra-rapide (autocomplete)
- Calcul total automatique
- Gérer paiement partiel (crédit)
- Impression facture (PDF)
- Mode offline complet
- Validation stock disponible

**Inspiration:**
- Square POS (interface vente)
- Toast POS (simplicité)
- Shopify POS (moderne)

---

#### 6. PAGE CLIENTS

**URL:** `/customers`

**Sections:**

**A. Header**
- Titre "Clients"
- Recherche (nom, téléphone)
- Filtre: Avec crédit | Tous
- Stats: Total clients, Crédit total en cours
- Bouton "➕ Nouveau client"

**B. Table clients**
```
┌─────────────────┬─────────────┬──────────────┬──────────┬─────────┐
│ Client          │ Téléphone   │ Crédit       │ Limite   │ Actions │
├─────────────────┼─────────────┼──────────────┼──────────┼─────────┤
│ Mamadou Diallo  │ +222 XX XX │ 0 MRU        │ 10000MRU │ 👁️ ✏️  │
│ Fatou Ba        │ +221 XX XX │ ⚠️ 8500 MRU  │ 10000MRU │ 💰 👁️  │
│ Cheikh Fall     │ +222 XX XX │ 2000 MRU     │ 15000MRU │ 💰 👁️  │
└─────────────────┴─────────────┴──────────────┴──────────┴─────────┘
```

**C. Détails client (modal ou page)**
- Infos: Nom, Téléphone, Email, Adresse
- Crédit actuel / Limite
- Liste des ventes non payées
- Historique paiements
- Bouton "Enregistrer paiement"

**D. Modal "Nouveau client"**
- Nom complet *
- Téléphone *
- Email (optionnel)
- Adresse (optionnel)
- Limite de crédit (par défaut 10000 MRU)
- Notes

**Contraintes:**
- Alerte visuelle si crédit proche de la limite
- Historique complet par client
- Export liste clients CSV
- Relance SMS (futur)

**Inspiration:**
- Notion Database (fiches détaillées)
- HubSpot CRM (infos client)

---

#### 7. PAGE RAPPORTS

**URL:** `/reports`

**Sections:**

**A. Onglets**
- Ventes
- Stock
- Clients
- Comptabilité (OHADA - futur)

**B. Onglet "Ventes"**
- Sélection période (date picker)
- Métriques:
  - CA total
  - Nombre de ventes
  - Panier moyen
  - Marge totale
- Graphiques:
  - Évolution CA (line chart)
  - Top produits (bar chart)
  - Répartition paiements (pie chart)
- Export Excel/PDF

**C. Onglet "Stock"**
- Valeur totale stock
- Produits en rupture
- Produits à faible rotation
- Prévisions réassort (futur)
- Export Excel

**D. Onglet "Clients"**
- Top clients (CA)
- Crédit en cours par client
- Taux de recouvrement
- Nouveaux clients période

**Contraintes:**
- Calculs exacts (pas d'approximation)
- Export formats multiples (Excel, PDF, CSV)
- Graphiques imprimables
- Filtres avancés dates

**Inspiration:**
- Tableau (visualisations)
- Google Analytics (dashboards)
- Stripe Reports (exports)

---

### DESIGN SYSTEM À CRÉER

#### Palette de Couleurs

**Primaires:**
- Primary (CTA): `#0EA5E9` (bleu ciel) - Actions principales
- Success: `#10B981` (vert) - Confirmations, stock OK
- Warning: `#F59E0B` (orange) - Alertes, stock bas
- Danger: `#EF4444` (rouge) - Erreurs, rupture stock
- Info: `#6366F1` (indigo) - Informations

**Neutres:**
- Background: `#FFFFFF` (blanc)
- Surface: `#F9FAFB` (gris très clair)
- Border: `#E5E7EB` (gris clair)
- Text Primary: `#111827` (noir profond)
- Text Secondary: `#6B7280` (gris moyen)
- Text Disabled: `#9CA3AF` (gris clair)

**Mode Sombre (futur):**
- Background: `#0F172A`
- Surface: `#1E293B`
- Etc.

**Contexte Afrique:**
- Couleurs vives OK (culture africaine)
- Éviter orange/vert ensemble (daltonisme)
- Contraste élevé (luminosité soleil)

#### Typographie

**Fonte:**
- Primary: `Inter` (clean, moderne, lisible)
- Fallback: `system-ui, sans-serif`
- Pas de serif (moins lisible sur mobile)

**Échelle:**
- H1: 32px (bold) - Titres pages
- H2: 24px (semibold) - Sections
- H3: 20px (semibold) - Sous-sections
- Body: 16px (regular) - Texte standard
- Small: 14px (regular) - Labels, captions
- Tiny: 12px (regular) - Notes, timestamps

**Line Height:**
- Headings: 1.2
- Body: 1.5 (lisibilité)
- Tight: 1.25 (KPIs, chiffres)

#### Espacement

**Base:** 4px (0.25rem)

**Échelle:**
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px
- 3xl: 64px

#### Composants UI (shadcn/ui)

**À utiliser:**
- Button (primary, secondary, ghost, outline)
- Input (text, number, search)
- Select / Dropdown
- Modal / Dialog
- Sheet (slide-over)
- Table
- Card
- Badge (statut)
- Tabs
- Toast (notifications)
- Alert
- Skeleton (loading states)

**Exemples:**

**Button Primary:**
```css
bg-primary (bleu)
text-white
rounded-md
px-4 py-2
hover:bg-primary-dark
shadow-sm
```

**Card:**
```css
bg-white
border border-gray-200
rounded-lg
shadow-sm
p-4
```

**Badge Statut:**
```css
Payé: bg-green-100 text-green-800
Crédit: bg-orange-100 text-orange-800
Annulé: bg-gray-100 text-gray-800
```

#### Iconographie

**Librairie:** Lucide React (légère, cohérente)

**Icônes principales:**
- 🏠 Home
- 📦 Package (produits)
- 📊 BarChart (inventaire)
- 💰 DollarSign (ventes)
- 👤 User (clients)
- 📄 FileText (rapports)
- ⚙️ Settings
- 🔔 Bell (notifications)
- ☁️ Cloud (sync)
- ➕ Plus (ajouter)
- ✏️ Edit
- 🗑️ Trash
- 👁️ Eye
- 📥 Download
- 🖨️ Printer

**Taille:** 20px (défaut), 16px (small), 24px (large)

#### Responsive Breakpoints

```
Mobile:  320px - 767px   (design par défaut)
Tablet:  768px - 1023px
Desktop: 1024px+
```

**Mobile-first:** Design d'abord pour mobile, puis adapter desktop

#### États Visuels

**Loading:**
- Skeleton screens (pas de spinners génériques)
- Shimmer effect sur cards
- Boutons: disabled + spinner icon

**Empty States:**
- Illustration + message + CTA
- Ex: "Aucun produit. Ajoutez votre premier produit"

**Error States:**
- Message clair en français
- Action de résolution proposée
- Ex: "Connexion perdue. Vos données sont sauvegardées localement."

**Offline Mode:**
- Banner top: "Mode hors ligne. Vos modifications seront synchronisées."
- Icône nuage barré
- Fonctionnalités limitées désactivées

---

### FLUX UTILISATEUR CRITIQUES

#### 1. Flux Vente Complète (Cas Standard)

```
1. Dashboard
   ↓ [Clic "Nouvelle vente"]
2. Page Nouvelle Vente
   ↓ [Recherche "Pain"]
   ↓ [Sélectionne Pain, quantité 2]
   ↓ [Ajoute au panier]
   ↓ [Recherche "Lait"]
   ↓ [Sélectionne Lait, quantité 1]
   ↓ [Choix client: "Mamadou"]
   ↓ [Choix paiement: "Cash"]
   ↓ [Montant reçu: 2000 MRU]
   ↓ [Clic "Enregistrer"]
3. Confirmation
   ↓ Toast: "Vente enregistrée! Total: 1800 MRU"
   ↓ Proposition: "Imprimer facture?"
4. Retour Dashboard
```

**Temps cible:** <30 secondes pour utilisateur habitué

#### 2. Flux Vente à Crédit

```
1-2. (Même que ci-dessus jusqu'à paiement)
   ↓ [Choix paiement: "Crédit"]
   ↓ [Montant reçu: 0 MRU]
   ↓ Alerte: "Client a 5000 MRU de crédit. Limite: 10000 MRU. OK?"
   ↓ [Confirme]
3. Confirmation
   ↓ Toast: "Vente à crédit enregistrée. Client doit: 6800 MRU"
```

#### 3. Flux Ajout Produit

```
1. Page Produits
   ↓ [Clic "Nouveau produit"]
2. Modal Nouveau Produit
   ↓ [Nom: "Huile 1L"]
   ↓ [Catégorie: "Aliments"]
   ↓ [Unité: "litre"]
   ↓ [Prix: 2500 MRU]
   ↓ [Toggle "Gérer stock": ON]
   ↓ [Clic "Créer"]
3. Confirmation
   ↓ Toast: "Produit créé!"
   ↓ Produit apparaît dans liste
   ↓ Badge "Nouveau" (3 sec)
```

---

### MAQUETTES ATTENDUES

**Demande à OpenDesigner de créer:**

1. **Maquette page Login (mobile + desktop)**
2. **Maquette Dashboard complet (mobile + desktop)**
3. **Maquette page Produits (table + modal nouveau produit)**
4. **Maquette page Nouvelle Vente (layout split + responsive)**
5. **Maquette page Clients (liste + détail client)**
6. **Design System complet:**
   - Palette couleurs (avec codes hex)
   - Typographie (échelle + exemples)
   - Composants UI (boutons, inputs, cards, badges)
   - Icônes principales
   - Espacement/grille
7. **États visuels:**
   - Loading (skeleton)
   - Empty states
   - Error states
   - Offline mode
8. **Navigation mobile:** Bottom tab bar + header
9. **Composants réutilisables:**
   - KPI card
   - Product card
   - Sale card
   - Chart containers

---

### INSPIRATIONS VISUELLES

**Style global:** Moderne, épuré, professionnel mais accessible

**Références:**
- **Stripe Dashboard:** Élégance, clarté, KPIs bien présentés
- **Linear:** Moderne, rapide, typographie soignée
- **Notion:** Simplicité, hiérarchie visuelle claire
- **Shopify POS:** Interface vente intuitive
- **Square Dashboard:** Graphiques lisibles, actions rapides

**Éviter:**
- Design trop "corporate" (trop sérieux)
- Illustrations enfantines (pas professionnel)
- Couleurs criardes (fatigue visuelle)
- Animations lourdes (perf mobile)
- Skeuomorphisme (démodé)

---

### CHECKLIST VALIDATION DESIGN

Avant de finaliser, vérifie que:

**Accessibilité:**
- [ ] Contraste texte/fond >= 4.5:1 (WCAG AA)
- [ ] Touch targets >= 44x44px
- [ ] Focus states visibles (navigation clavier)
- [ ] Textes zoomables (pas en images)

**Performance:**
- [ ] Images optimisées (<100KB par image)
- [ ] Pas d'animations CSS lourdes (transform/opacity seulement)
- [ ] Police max 2 poids (regular + bold)
- [ ] SVG pour icônes (pas PNG)

**Mobile:**
- [ ] Testable sur 320px de large
- [ ] Navigation une main possible
- [ ] Formulaires avec bon type clavier (tel, email, number)
- [ ] Bottom navigation visible

**Offline:**
- [ ] Indicateur statut connexion
- [ ] Messages erreur clairs
- [ ] Actions offline désactivées (grisées)
- [ ] Sync automatique au retour connexion

**Multilinguisme:**
- [ ] Labels courts mais explicites
- [ ] Place pour textes 30% plus longs (Arabe)
- [ ] Pas de texte dans images
- [ ] Layout flexible (pas fixed width)

---

### LIVRABLES ATTENDUS

**Fichiers Figma (ou équivalent):**
1. `TIJARTI_DesignSystem.fig` - Composants réutilisables
2. `TIJARTI_Maquettes_Mobile.fig` - Toutes pages mobile
3. `TIJARTI_Maquettes_Desktop.fig` - Toutes pages desktop
4. `TIJARTI_Prototypes.fig` - Flux interactifs

**Exports:**
- PNG haute résolution (2x) pour chaque écran
- SVG pour icônes customs
- Codes couleurs (hex)
- Spécifications CSS (espacements, tailles)

**Documentation:**
- Guide de style (PDF 5-10 pages)
- Spécifications composants
- Guide d'implémentation pour développeur

---

### NOTES TECHNIQUES POUR L'IMPLÉMENTATION

**Stack utilisée par les devs:**
- Next.js 14 (App Router)
- TypeScript strict
- Tailwind CSS (utility-first)
- shadcn/ui (composants de base)
- Lucide React (icônes)
- Recharts (graphiques)
- Zustand (state management)
- IndexedDB (via Dexie.js) pour offline

**Contraintes d'implémentation:**
- Responsive avec Tailwind breakpoints
- Dark mode via `dark:` classes (futur)
- Animations via Tailwind (`transition-*`)
- Composants shadcn/ui customisables

**Le design doit être facilement traduisible en code Tailwind/shadcn/ui.**

---

## 🎯 OBJECTIF FINAL

Créer un design UI/UX pour TIJARTI qui soit:

✅ **Professionnel:** Inspire confiance, adapté au commerce  
✅ **Simple:** Utilisable par un commerçant non-tech  
✅ **Rapide:** Optimisé pour connexions lentes et appareils bas de gamme  
✅ **Offline-first:** Fonctionne sans internet  
✅ **Mobile-first:** 80% des utilisateurs sur smartphone  
✅ **Accessible:** Lisible en plein soleil, contraste élevé  
✅ **Moderne:** Pas daté, mais pas trop tendance (intemporel)  
✅ **Cohérent:** Design system réutilisable sur toute l'app  

---

**CE PROMPT EST PRÊT À ÊTRE UTILISÉ AVEC OPENDESIGNER OU TOUT OUTIL DE DESIGN UI/UX.**

Copie-colle la section "PROMPT POUR OPENDESIGNER" directement dans l'outil.

---

**Date:** 2026-07-09  
**Version:** 1.0  
**Auteur:** Claude pour Cheikh (TIJARTI)
