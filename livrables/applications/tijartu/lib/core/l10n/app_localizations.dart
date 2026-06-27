import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ar.dart';
import 'app_localizations_fr.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('ar'),
    Locale('fr'),
  ];

  /// No description provided for @appName.
  ///
  /// In fr, this message translates to:
  /// **'Tijartu'**
  String get appName;

  /// No description provided for @pos.
  ///
  /// In fr, this message translates to:
  /// **'Caisse'**
  String get pos;

  /// No description provided for @products.
  ///
  /// In fr, this message translates to:
  /// **'Produits'**
  String get products;

  /// No description provided for @clients.
  ///
  /// In fr, this message translates to:
  /// **'Clients'**
  String get clients;

  /// No description provided for @reports.
  ///
  /// In fr, this message translates to:
  /// **'Rapports'**
  String get reports;

  /// No description provided for @settings.
  ///
  /// In fr, this message translates to:
  /// **'Paramètres'**
  String get settings;

  /// No description provided for @credits.
  ///
  /// In fr, this message translates to:
  /// **'Crédits'**
  String get credits;

  /// No description provided for @search.
  ///
  /// In fr, this message translates to:
  /// **'Rechercher'**
  String get search;

  /// No description provided for @add.
  ///
  /// In fr, this message translates to:
  /// **'Ajouter'**
  String get add;

  /// No description provided for @edit.
  ///
  /// In fr, this message translates to:
  /// **'Modifier'**
  String get edit;

  /// No description provided for @delete.
  ///
  /// In fr, this message translates to:
  /// **'Supprimer'**
  String get delete;

  /// No description provided for @save.
  ///
  /// In fr, this message translates to:
  /// **'Enregistrer'**
  String get save;

  /// No description provided for @cancel.
  ///
  /// In fr, this message translates to:
  /// **'Annuler'**
  String get cancel;

  /// No description provided for @confirm.
  ///
  /// In fr, this message translates to:
  /// **'Confirmer'**
  String get confirm;

  /// No description provided for @yes.
  ///
  /// In fr, this message translates to:
  /// **'Oui'**
  String get yes;

  /// No description provided for @no.
  ///
  /// In fr, this message translates to:
  /// **'Non'**
  String get no;

  /// No description provided for @ok.
  ///
  /// In fr, this message translates to:
  /// **'OK'**
  String get ok;

  /// No description provided for @error.
  ///
  /// In fr, this message translates to:
  /// **'Erreur'**
  String get error;

  /// No description provided for @success.
  ///
  /// In fr, this message translates to:
  /// **'Succès'**
  String get success;

  /// No description provided for @loading.
  ///
  /// In fr, this message translates to:
  /// **'Chargement...'**
  String get loading;

  /// No description provided for @noData.
  ///
  /// In fr, this message translates to:
  /// **'Aucune donnée'**
  String get noData;

  /// No description provided for @total.
  ///
  /// In fr, this message translates to:
  /// **'Total'**
  String get total;

  /// No description provided for @totalAmount.
  ///
  /// In fr, this message translates to:
  /// **'Total: {amount} MRU'**
  String totalAmount(String amount);

  /// No description provided for @pinTitle.
  ///
  /// In fr, this message translates to:
  /// **'Entrez votre PIN'**
  String get pinTitle;

  /// No description provided for @pinCreate.
  ///
  /// In fr, this message translates to:
  /// **'Créez votre PIN'**
  String get pinCreate;

  /// No description provided for @pinConfirm.
  ///
  /// In fr, this message translates to:
  /// **'Confirmez votre PIN'**
  String get pinConfirm;

  /// No description provided for @pinError.
  ///
  /// In fr, this message translates to:
  /// **'PIN incorrect'**
  String get pinError;

  /// No description provided for @pinMismatch.
  ///
  /// In fr, this message translates to:
  /// **'Les PINs ne correspondent pas'**
  String get pinMismatch;

  /// No description provided for @welcomeOwner.
  ///
  /// In fr, this message translates to:
  /// **'Bienvenue, Propriétaire'**
  String get welcomeOwner;

  /// No description provided for @welcomeEmployee.
  ///
  /// In fr, this message translates to:
  /// **'Bienvenue, Employé'**
  String get welcomeEmployee;

  /// No description provided for @owner.
  ///
  /// In fr, this message translates to:
  /// **'Propriétaire'**
  String get owner;

  /// No description provided for @employee.
  ///
  /// In fr, this message translates to:
  /// **'Employé'**
  String get employee;

  /// No description provided for @logout.
  ///
  /// In fr, this message translates to:
  /// **'Déconnexion'**
  String get logout;

  /// No description provided for @productName.
  ///
  /// In fr, this message translates to:
  /// **'Nom du produit'**
  String get productName;

  /// No description provided for @productNameAr.
  ///
  /// In fr, this message translates to:
  /// **'Nom en arabe'**
  String get productNameAr;

  /// No description provided for @barcode.
  ///
  /// In fr, this message translates to:
  /// **'Code-barres'**
  String get barcode;

  /// No description provided for @buyPrice.
  ///
  /// In fr, this message translates to:
  /// **'Prix d\'achat'**
  String get buyPrice;

  /// No description provided for @sellPrice.
  ///
  /// In fr, this message translates to:
  /// **'Prix de vente'**
  String get sellPrice;

  /// No description provided for @minSellPrice.
  ///
  /// In fr, this message translates to:
  /// **'Prix minimum'**
  String get minSellPrice;

  /// No description provided for @quantity.
  ///
  /// In fr, this message translates to:
  /// **'Quantité'**
  String get quantity;

  /// No description provided for @stock.
  ///
  /// In fr, this message translates to:
  /// **'Stock'**
  String get stock;

  /// No description provided for @lowStock.
  ///
  /// In fr, this message translates to:
  /// **'Stock bas'**
  String get lowStock;

  /// No description provided for @outOfStock.
  ///
  /// In fr, this message translates to:
  /// **'Rupture de stock'**
  String get outOfStock;

  /// No description provided for @category.
  ///
  /// In fr, this message translates to:
  /// **'Catégorie'**
  String get category;

  /// No description provided for @unit.
  ///
  /// In fr, this message translates to:
  /// **'Unité'**
  String get unit;

  /// No description provided for @piece.
  ///
  /// In fr, this message translates to:
  /// **'Pièce'**
  String get piece;

  /// No description provided for @kg.
  ///
  /// In fr, this message translates to:
  /// **'Kg'**
  String get kg;

  /// No description provided for @litre.
  ///
  /// In fr, this message translates to:
  /// **'Litre'**
  String get litre;

  /// No description provided for @carton.
  ///
  /// In fr, this message translates to:
  /// **'Carton'**
  String get carton;

  /// No description provided for @margin.
  ///
  /// In fr, this message translates to:
  /// **'Marge'**
  String get margin;

  /// No description provided for @addToCart.
  ///
  /// In fr, this message translates to:
  /// **'Ajouter au panier'**
  String get addToCart;

  /// No description provided for @cart.
  ///
  /// In fr, this message translates to:
  /// **'Panier'**
  String get cart;

  /// No description provided for @emptyCart.
  ///
  /// In fr, this message translates to:
  /// **'Panier vide'**
  String get emptyCart;

  /// No description provided for @checkout.
  ///
  /// In fr, this message translates to:
  /// **'Valider'**
  String get checkout;

  /// No description provided for @paymentType.
  ///
  /// In fr, this message translates to:
  /// **'Mode de paiement'**
  String get paymentType;

  /// No description provided for @cash.
  ///
  /// In fr, this message translates to:
  /// **'Espèces'**
  String get cash;

  /// No description provided for @credit.
  ///
  /// In fr, this message translates to:
  /// **'Crédit'**
  String get credit;

  /// No description provided for @masrivi.
  ///
  /// In fr, this message translates to:
  /// **'Masrivi'**
  String get masrivi;

  /// No description provided for @bankily.
  ///
  /// In fr, this message translates to:
  /// **'Bankily'**
  String get bankily;

  /// No description provided for @cashReceived.
  ///
  /// In fr, this message translates to:
  /// **'Montant reçu'**
  String get cashReceived;

  /// No description provided for @change.
  ///
  /// In fr, this message translates to:
  /// **'Monnaie à rendre'**
  String get change;

  /// No description provided for @saleCompleted.
  ///
  /// In fr, this message translates to:
  /// **'Vente enregistrée'**
  String get saleCompleted;

  /// No description provided for @belowMinPrice.
  ///
  /// In fr, this message translates to:
  /// **'Prix inférieur au minimum autorisé'**
  String get belowMinPrice;

  /// No description provided for @clientName.
  ///
  /// In fr, this message translates to:
  /// **'Nom du client'**
  String get clientName;

  /// No description provided for @phone.
  ///
  /// In fr, this message translates to:
  /// **'Téléphone'**
  String get phone;

  /// No description provided for @address.
  ///
  /// In fr, this message translates to:
  /// **'Adresse'**
  String get address;

  /// No description provided for @debt.
  ///
  /// In fr, this message translates to:
  /// **'Dette'**
  String get debt;

  /// No description provided for @debtLimit.
  ///
  /// In fr, this message translates to:
  /// **'Limite de crédit'**
  String get debtLimit;

  /// No description provided for @repayment.
  ///
  /// In fr, this message translates to:
  /// **'Remboursement'**
  String get repayment;

  /// No description provided for @partialRepayment.
  ///
  /// In fr, this message translates to:
  /// **'Remboursement partiel'**
  String get partialRepayment;

  /// No description provided for @fullRepayment.
  ///
  /// In fr, this message translates to:
  /// **'Remboursement total'**
  String get fullRepayment;

  /// No description provided for @noDebt.
  ///
  /// In fr, this message translates to:
  /// **'Aucune dette'**
  String get noDebt;

  /// No description provided for @today.
  ///
  /// In fr, this message translates to:
  /// **'Aujourd\'hui'**
  String get today;

  /// No description provided for @thisWeek.
  ///
  /// In fr, this message translates to:
  /// **'Cette semaine'**
  String get thisWeek;

  /// No description provided for @thisMonth.
  ///
  /// In fr, this message translates to:
  /// **'Ce mois'**
  String get thisMonth;

  /// No description provided for @revenue.
  ///
  /// In fr, this message translates to:
  /// **'Chiffre d\'affaires'**
  String get revenue;

  /// No description provided for @profit.
  ///
  /// In fr, this message translates to:
  /// **'Bénéfice'**
  String get profit;

  /// No description provided for @sales.
  ///
  /// In fr, this message translates to:
  /// **'Ventes'**
  String get sales;

  /// No description provided for @syncStatus.
  ///
  /// In fr, this message translates to:
  /// **'Synchronisation'**
  String get syncStatus;

  /// No description provided for @online.
  ///
  /// In fr, this message translates to:
  /// **'En ligne'**
  String get online;

  /// No description provided for @offline.
  ///
  /// In fr, this message translates to:
  /// **'Hors ligne'**
  String get offline;

  /// No description provided for @syncing.
  ///
  /// In fr, this message translates to:
  /// **'Synchronisation...'**
  String get syncing;

  /// No description provided for @lastSync.
  ///
  /// In fr, this message translates to:
  /// **'Dernière sync: {time}'**
  String lastSync(String time);

  /// No description provided for @currency.
  ///
  /// In fr, this message translates to:
  /// **'MRU'**
  String get currency;

  /// No description provided for @scanBarcode.
  ///
  /// In fr, this message translates to:
  /// **'Scanner le code-barres'**
  String get scanBarcode;

  /// No description provided for @manualEntry.
  ///
  /// In fr, this message translates to:
  /// **'Saisie manuelle'**
  String get manualEntry;

  /// No description provided for @stockMovements.
  ///
  /// In fr, this message translates to:
  /// **'Mouvements de stock'**
  String get stockMovements;

  /// No description provided for @auditLog.
  ///
  /// In fr, this message translates to:
  /// **'Journal d\'audit'**
  String get auditLog;

  /// No description provided for @accessDenied.
  ///
  /// In fr, this message translates to:
  /// **'Accès refusé'**
  String get accessDenied;

  /// No description provided for @actionNotAllowed.
  ///
  /// In fr, this message translates to:
  /// **'Action non autorisée pour votre rôle'**
  String get actionNotAllowed;

  /// No description provided for @confirmDelete.
  ///
  /// In fr, this message translates to:
  /// **'Voulez-vous vraiment supprimer cet élément ?'**
  String get confirmDelete;

  /// No description provided for @productAdded.
  ///
  /// In fr, this message translates to:
  /// **'Produit ajouté'**
  String get productAdded;

  /// No description provided for @productUpdated.
  ///
  /// In fr, this message translates to:
  /// **'Produit mis à jour'**
  String get productUpdated;

  /// No description provided for @productDeleted.
  ///
  /// In fr, this message translates to:
  /// **'Produit supprimé'**
  String get productDeleted;

  /// No description provided for @clientAdded.
  ///
  /// In fr, this message translates to:
  /// **'Client ajouté'**
  String get clientAdded;

  /// No description provided for @paymentReceived.
  ///
  /// In fr, this message translates to:
  /// **'Paiement reçu'**
  String get paymentReceived;

  /// No description provided for @itemCount.
  ///
  /// In fr, this message translates to:
  /// **'{count} article(s)'**
  String itemCount(int count);
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['ar', 'fr'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ar':
      return AppLocalizationsAr();
    case 'fr':
      return AppLocalizationsFr();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
