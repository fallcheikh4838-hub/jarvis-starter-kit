// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get appName => 'Tijartu';

  @override
  String get pos => 'Caisse';

  @override
  String get products => 'Produits';

  @override
  String get clients => 'Clients';

  @override
  String get reports => 'Rapports';

  @override
  String get settings => 'Paramètres';

  @override
  String get credits => 'Crédits';

  @override
  String get search => 'Rechercher';

  @override
  String get add => 'Ajouter';

  @override
  String get edit => 'Modifier';

  @override
  String get delete => 'Supprimer';

  @override
  String get save => 'Enregistrer';

  @override
  String get cancel => 'Annuler';

  @override
  String get confirm => 'Confirmer';

  @override
  String get yes => 'Oui';

  @override
  String get no => 'Non';

  @override
  String get ok => 'OK';

  @override
  String get error => 'Erreur';

  @override
  String get success => 'Succès';

  @override
  String get loading => 'Chargement...';

  @override
  String get noData => 'Aucune donnée';

  @override
  String get total => 'Total';

  @override
  String totalAmount(String amount) {
    return 'Total: $amount MRU';
  }

  @override
  String get pinTitle => 'Entrez votre PIN';

  @override
  String get pinCreate => 'Créez votre PIN';

  @override
  String get pinConfirm => 'Confirmez votre PIN';

  @override
  String get pinError => 'PIN incorrect';

  @override
  String get pinMismatch => 'Les PINs ne correspondent pas';

  @override
  String get welcomeOwner => 'Bienvenue, Propriétaire';

  @override
  String get welcomeEmployee => 'Bienvenue, Employé';

  @override
  String get owner => 'Propriétaire';

  @override
  String get employee => 'Employé';

  @override
  String get logout => 'Déconnexion';

  @override
  String get productName => 'Nom du produit';

  @override
  String get productNameAr => 'Nom en arabe';

  @override
  String get barcode => 'Code-barres';

  @override
  String get buyPrice => 'Prix d\'achat';

  @override
  String get sellPrice => 'Prix de vente';

  @override
  String get minSellPrice => 'Prix minimum';

  @override
  String get quantity => 'Quantité';

  @override
  String get stock => 'Stock';

  @override
  String get lowStock => 'Stock bas';

  @override
  String get outOfStock => 'Rupture de stock';

  @override
  String get category => 'Catégorie';

  @override
  String get unit => 'Unité';

  @override
  String get piece => 'Pièce';

  @override
  String get kg => 'Kg';

  @override
  String get litre => 'Litre';

  @override
  String get carton => 'Carton';

  @override
  String get margin => 'Marge';

  @override
  String get addToCart => 'Ajouter au panier';

  @override
  String get cart => 'Panier';

  @override
  String get emptyCart => 'Panier vide';

  @override
  String get checkout => 'Valider';

  @override
  String get paymentType => 'Mode de paiement';

  @override
  String get cash => 'Espèces';

  @override
  String get credit => 'Crédit';

  @override
  String get masrivi => 'Masrivi';

  @override
  String get bankily => 'Bankily';

  @override
  String get cashReceived => 'Montant reçu';

  @override
  String get change => 'Monnaie à rendre';

  @override
  String get saleCompleted => 'Vente enregistrée';

  @override
  String get belowMinPrice => 'Prix inférieur au minimum autorisé';

  @override
  String get clientName => 'Nom du client';

  @override
  String get phone => 'Téléphone';

  @override
  String get address => 'Adresse';

  @override
  String get debt => 'Dette';

  @override
  String get debtLimit => 'Limite de crédit';

  @override
  String get repayment => 'Remboursement';

  @override
  String get partialRepayment => 'Remboursement partiel';

  @override
  String get fullRepayment => 'Remboursement total';

  @override
  String get noDebt => 'Aucune dette';

  @override
  String get today => 'Aujourd\'hui';

  @override
  String get thisWeek => 'Cette semaine';

  @override
  String get thisMonth => 'Ce mois';

  @override
  String get revenue => 'Chiffre d\'affaires';

  @override
  String get profit => 'Bénéfice';

  @override
  String get sales => 'Ventes';

  @override
  String get syncStatus => 'Synchronisation';

  @override
  String get online => 'En ligne';

  @override
  String get offline => 'Hors ligne';

  @override
  String get syncing => 'Synchronisation...';

  @override
  String lastSync(String time) {
    return 'Dernière sync: $time';
  }

  @override
  String get currency => 'MRU';

  @override
  String get scanBarcode => 'Scanner le code-barres';

  @override
  String get manualEntry => 'Saisie manuelle';

  @override
  String get stockMovements => 'Mouvements de stock';

  @override
  String get auditLog => 'Journal d\'audit';

  @override
  String get accessDenied => 'Accès refusé';

  @override
  String get actionNotAllowed => 'Action non autorisée pour votre rôle';

  @override
  String get confirmDelete => 'Voulez-vous vraiment supprimer cet élément ?';

  @override
  String get productAdded => 'Produit ajouté';

  @override
  String get productUpdated => 'Produit mis à jour';

  @override
  String get productDeleted => 'Produit supprimé';

  @override
  String get clientAdded => 'Client ajouté';

  @override
  String get paymentReceived => 'Paiement reçu';

  @override
  String itemCount(int count) {
    return '$count article(s)';
  }
}
