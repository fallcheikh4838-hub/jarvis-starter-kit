// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Arabic (`ar`).
class AppLocalizationsAr extends AppLocalizations {
  AppLocalizationsAr([String locale = 'ar']) : super(locale);

  @override
  String get appName => 'تجارتي';

  @override
  String get pos => 'الصندوق';

  @override
  String get products => 'المنتجات';

  @override
  String get clients => 'الزبائن';

  @override
  String get reports => 'التقارير';

  @override
  String get settings => 'الإعدادات';

  @override
  String get credits => 'الديون';

  @override
  String get search => 'بحث';

  @override
  String get add => 'إضافة';

  @override
  String get edit => 'تعديل';

  @override
  String get delete => 'حذف';

  @override
  String get save => 'حفظ';

  @override
  String get cancel => 'إلغاء';

  @override
  String get confirm => 'تأكيد';

  @override
  String get yes => 'نعم';

  @override
  String get no => 'لا';

  @override
  String get ok => 'حسنا';

  @override
  String get error => 'خطأ';

  @override
  String get success => 'نجاح';

  @override
  String get loading => 'جاري التحميل...';

  @override
  String get noData => 'لا توجد بيانات';

  @override
  String get total => 'المجموع';

  @override
  String totalAmount(String amount) {
    return 'المجموع: $amount أوقية';
  }

  @override
  String get pinTitle => 'أدخل رمز PIN';

  @override
  String get pinCreate => 'أنشئ رمز PIN';

  @override
  String get pinConfirm => 'أكد رمز PIN';

  @override
  String get pinError => 'رمز PIN خاطئ';

  @override
  String get pinMismatch => 'رمز PIN غير متطابق';

  @override
  String get welcomeOwner => 'مرحبا، المالك';

  @override
  String get welcomeEmployee => 'مرحبا، الموظف';

  @override
  String get owner => 'المالك';

  @override
  String get employee => 'موظف';

  @override
  String get logout => 'تسجيل الخروج';

  @override
  String get productName => 'اسم المنتج';

  @override
  String get productNameAr => 'الاسم بالعربية';

  @override
  String get barcode => 'الباركود';

  @override
  String get buyPrice => 'سعر الشراء';

  @override
  String get sellPrice => 'سعر البيع';

  @override
  String get minSellPrice => 'السعر الأدنى';

  @override
  String get quantity => 'الكمية';

  @override
  String get stock => 'المخزون';

  @override
  String get lowStock => 'مخزون منخفض';

  @override
  String get outOfStock => 'نفاد المخزون';

  @override
  String get category => 'الفئة';

  @override
  String get unit => 'الوحدة';

  @override
  String get piece => 'قطعة';

  @override
  String get kg => 'كغ';

  @override
  String get litre => 'لتر';

  @override
  String get carton => 'كرتون';

  @override
  String get margin => 'الهامش';

  @override
  String get addToCart => 'إضافة للسلة';

  @override
  String get cart => 'السلة';

  @override
  String get emptyCart => 'السلة فارغة';

  @override
  String get checkout => 'تأكيد البيع';

  @override
  String get paymentType => 'طريقة الدفع';

  @override
  String get cash => 'نقدا';

  @override
  String get credit => 'دين';

  @override
  String get masrivi => 'مصريفي';

  @override
  String get bankily => 'بنكيلي';

  @override
  String get cashReceived => 'المبلغ المستلم';

  @override
  String get change => 'الباقي';

  @override
  String get saleCompleted => 'تم تسجيل البيع';

  @override
  String get belowMinPrice => 'السعر أقل من الحد المسموح';

  @override
  String get clientName => 'اسم الزبون';

  @override
  String get phone => 'الهاتف';

  @override
  String get address => 'العنوان';

  @override
  String get debt => 'الدين';

  @override
  String get debtLimit => 'حد الدين';

  @override
  String get repayment => 'السداد';

  @override
  String get partialRepayment => 'سداد جزئي';

  @override
  String get fullRepayment => 'سداد كامل';

  @override
  String get noDebt => 'لا يوجد دين';

  @override
  String get today => 'اليوم';

  @override
  String get thisWeek => 'هذا الأسبوع';

  @override
  String get thisMonth => 'هذا الشهر';

  @override
  String get revenue => 'الإيرادات';

  @override
  String get profit => 'الربح';

  @override
  String get sales => 'المبيعات';

  @override
  String get syncStatus => 'المزامنة';

  @override
  String get online => 'متصل';

  @override
  String get offline => 'غير متصل';

  @override
  String get syncing => 'جاري المزامنة...';

  @override
  String lastSync(String time) {
    return 'آخر مزامنة: $time';
  }

  @override
  String get currency => 'أوقية';

  @override
  String get scanBarcode => 'مسح الباركود';

  @override
  String get manualEntry => 'إدخال يدوي';

  @override
  String get stockMovements => 'حركات المخزون';

  @override
  String get auditLog => 'سجل المراجعة';

  @override
  String get accessDenied => 'الوصول مرفوض';

  @override
  String get actionNotAllowed => 'هذا الإجراء غير مسموح لدورك';

  @override
  String get confirmDelete => 'هل تريد حذف هذا العنصر؟';

  @override
  String get productAdded => 'تمت إضافة المنتج';

  @override
  String get productUpdated => 'تم تحديث المنتج';

  @override
  String get productDeleted => 'تم حذف المنتج';

  @override
  String get clientAdded => 'تمت إضافة الزبون';

  @override
  String get paymentReceived => 'تم استلام الدفع';

  @override
  String itemCount(int count) {
    return '$count عنصر';
  }
}
