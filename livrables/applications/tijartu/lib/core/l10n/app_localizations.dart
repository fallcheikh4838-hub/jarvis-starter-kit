import 'package:flutter/material.dart';

class AppLocalizations {
  final Locale locale;

  AppLocalizations(this.locale);

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  static final Map<String, Map<String, String>> _localizedValues = {
    'fr': _fr,
    'ar': _ar,
  };

  String get(String key) {
    return _localizedValues[locale.languageCode]?[key] ?? key;
  }

  // Getters pour accès facile
  String get appName => get('app_name');
  String get pos => get('pos');
  String get products => get('products');
  String get clients => get('clients');
  String get reports => get('reports');
  String get settings => get('settings');
  String get search => get('search');
  String get add => get('add');
  String get edit => get('edit');
  String get delete => get('delete');
  String get save => get('save');
  String get cancel => get('cancel');
  String get confirm => get('confirm');
  String get total => get('total');
  String get quantity => get('quantity');
  String get price => get('price');
  String get buyPrice => get('buy_price');
  String get sellPrice => get('sell_price');
  String get minSellPrice => get('min_sell_price');
  String get stock => get('stock');
  String get lowStock => get('low_stock');
  String get outOfStock => get('out_of_stock');
  String get barcode => get('barcode');
  String get scanBarcode => get('scan_barcode');
  String get productName => get('product_name');
  String get category => get('category');
  String get cash => get('cash');
  String get credit => get('credit');
  String get masrivi => get('masrivi');
  String get bankily => get('bankily');
  String get pay => get('pay');
  String get checkout => get('checkout');
  String get cart => get('cart');
  String get emptyCart => get('empty_cart');
  String get clientName => get('client_name');
  String get phone => get('phone');
  String get debt => get('debt');
  String get totalDebt => get('total_debt');
  String get repayment => get('repayment');
  String get partialPayment => get('partial_payment');
  String get fullPayment => get('full_payment');
  String get creditHistory => get('credit_history');
  String get today => get('today');
  String get thisWeek => get('this_week');
  String get thisMonth => get('this_month');
  String get revenue => get('revenue');
  String get profit => get('profit');
  String get margin => get('margin');
  String get salesCount => get('sales_count');
  String get owner => get('owner');
  String get employee => get('employee');
  String get enterPin => get('enter_pin');
  String get wrongPin => get('wrong_pin');
  String get offline => get('offline');
  String get syncing => get('syncing');
  String get synced => get('synced');
  String get mru => get('mru');
  String get addToCart => get('add_to_cart');
  String get noProducts => get('no_products');
  String get addFirstProduct => get('add_first_product');
  String get stockValue => get('stock_value');
  String get alertLowStock => get('alert_low_stock');
  String get oldCredit => get('old_credit');

  static const Map<String, String> _fr = {
    'app_name': 'Tijartu',
    'pos': 'Caisse',
    'products': 'Produits',
    'clients': 'Clients',
    'reports': 'Rapports',
    'settings': 'Paramètres',
    'search': 'Rechercher',
    'add': 'Ajouter',
    'edit': 'Modifier',
    'delete': 'Supprimer',
    'save': 'Enregistrer',
    'cancel': 'Annuler',
    'confirm': 'Confirmer',
    'total': 'Total',
    'quantity': 'Quantité',
    'price': 'Prix',
    'buy_price': 'Prix d\'achat',
    'sell_price': 'Prix de vente',
    'min_sell_price': 'Prix minimum',
    'stock': 'Stock',
    'low_stock': 'Stock faible',
    'out_of_stock': 'Rupture',
    'barcode': 'Code-barres',
    'scan_barcode': 'Scanner',
    'product_name': 'Nom du produit',
    'category': 'Catégorie',
    'cash': 'Espèces',
    'credit': 'Crédit (Dine)',
    'masrivi': 'Masrivi',
    'bankily': 'Bankily',
    'pay': 'Payer',
    'checkout': 'Encaisser',
    'cart': 'Panier',
    'empty_cart': 'Panier vide',
    'client_name': 'Nom du client',
    'phone': 'Téléphone',
    'debt': 'Dette',
    'total_debt': 'Dette totale',
    'repayment': 'Remboursement',
    'partial_payment': 'Paiement partiel',
    'full_payment': 'Paiement total',
    'credit_history': 'Historique crédit',
    'today': 'Aujourd\'hui',
    'this_week': 'Cette semaine',
    'this_month': 'Ce mois',
    'revenue': 'Chiffre d\'affaires',
    'profit': 'Bénéfice',
    'margin': 'Marge',
    'sales_count': 'Nombre de ventes',
    'owner': 'Propriétaire',
    'employee': 'Employé',
    'enter_pin': 'Entrez votre PIN',
    'wrong_pin': 'PIN incorrect',
    'offline': 'Hors ligne',
    'syncing': 'Synchronisation...',
    'synced': 'Synchronisé',
    'mru': 'MRU',
    'add_to_cart': 'Ajouter au panier',
    'no_products': 'Aucun produit',
    'add_first_product': 'Ajoutez votre premier produit',
    'stock_value': 'Valeur du stock',
    'alert_low_stock': 'Stock faible !',
    'old_credit': 'Crédit ancien',
  };

  static const Map<String, String> _ar = {
    'app_name': 'تجارتو',
    'pos': 'الصندوق',
    'products': 'المنتجات',
    'clients': 'العملاء',
    'reports': 'التقارير',
    'settings': 'الإعدادات',
    'search': 'بحث',
    'add': 'إضافة',
    'edit': 'تعديل',
    'delete': 'حذف',
    'save': 'حفظ',
    'cancel': 'إلغاء',
    'confirm': 'تأكيد',
    'total': 'المجموع',
    'quantity': 'الكمية',
    'price': 'السعر',
    'buy_price': 'سعر الشراء',
    'sell_price': 'سعر البيع',
    'min_sell_price': 'أقل سعر',
    'stock': 'المخزون',
    'low_stock': 'مخزون منخفض',
    'out_of_stock': 'نفذ المخزون',
    'barcode': 'الباركود',
    'scan_barcode': 'مسح',
    'product_name': 'اسم المنتج',
    'category': 'الفئة',
    'cash': 'نقداً',
    'credit': 'دين',
    'masrivi': 'مصريفي',
    'bankily': 'بنكيلي',
    'pay': 'دفع',
    'checkout': 'تحصيل',
    'cart': 'السلة',
    'empty_cart': 'السلة فارغة',
    'client_name': 'اسم العميل',
    'phone': 'الهاتف',
    'debt': 'الدين',
    'total_debt': 'إجمالي الدين',
    'repayment': 'سداد',
    'partial_payment': 'دفع جزئي',
    'full_payment': 'دفع كامل',
    'credit_history': 'سجل الديون',
    'today': 'اليوم',
    'this_week': 'هذا الأسبوع',
    'this_month': 'هذا الشهر',
    'revenue': 'الإيرادات',
    'profit': 'الربح',
    'margin': 'الهامش',
    'sales_count': 'عدد المبيعات',
    'owner': 'المالك',
    'employee': 'الموظف',
    'enter_pin': 'أدخل رمز PIN',
    'wrong_pin': 'رمز PIN خاطئ',
    'offline': 'غير متصل',
    'syncing': 'جاري المزامنة...',
    'synced': 'تمت المزامنة',
    'mru': 'أوقية',
    'add_to_cart': 'أضف للسلة',
    'no_products': 'لا توجد منتجات',
    'add_first_product': 'أضف أول منتج',
    'stock_value': 'قيمة المخزون',
    'alert_low_stock': 'مخزون منخفض!',
    'old_credit': 'دين قديم',
  };
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) {
    return ['fr', 'ar'].contains(locale.languageCode);
  }

  @override
  Future<AppLocalizations> load(Locale locale) async {
    return AppLocalizations(locale);
  }

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}
