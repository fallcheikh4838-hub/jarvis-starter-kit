import 'package:drift/drift.dart';
import 'package:uuid/uuid.dart';
import '../auth/auth_service.dart';
import 'app_database.dart';

class SeedData {
  SeedData._();

  static const _uuid = Uuid();

  static Future<void> seedIfEmpty(AppDatabase db) async {
    final hasOwner = await db.userDao.hasOwner();
    if (hasOwner) return;

    final now = DateTime.now().millisecondsSinceEpoch;

    await _seedUser(db, now);
    await _seedProducts(db, now);
    await _seedClients(db, now);
  }

  static Future<void> _seedUser(AppDatabase db, int now) async {
    final salt = AuthService.generateSalt();
    final hash = AuthService.hashPin('1234', salt);

    await db.userDao.insertUser(UsersCompanion(
      id: Value(_uuid.v4()),
      name: const Value('Cheikh'),
      pinHash: Value(hash),
      salt: Value(salt),
      role: const Value('owner'),
      isActive: const Value(1),
      createdAt: Value(now),
      updatedAt: Value(now),
    ));
  }

  static Future<void> _seedProducts(AppDatabase db, int now) async {
    final products = [
      _product('Lait en poudre Nido 400g', 'حليب نيدو', 1200, 1500, 1400, 25, 5, 'Alimentaire', now),
      _product('Sucre 1kg', 'سكر', 300, 400, 350, 50, 10, 'Alimentaire', now),
      _product('Thé vert Gunpowder 250g', 'أتاي', 500, 700, 600, 30, 5, 'Alimentaire', now),
      _product('Riz Oncle Ben 5kg', 'أرز', 2500, 3200, 3000, 15, 5, 'Alimentaire', now),
      _product('Huile végétale 1L', 'زيت', 600, 800, 750, 20, 5, 'Alimentaire', now),
      _product('Pâtes Spaghetti 500g', 'مكرونة', 200, 300, 250, 40, 10, 'Alimentaire', now),
      _product('Savon OMO 1kg', 'صابون أومو', 800, 1100, 1000, 18, 5, 'Hygiène', now),
      _product('Dentifrice Signal', 'سينيال', 400, 600, 550, 12, 3, 'Hygiène', now),
      _product('Eau minérale 1.5L', 'ماء', 100, 150, 130, 60, 10, 'Boissons', now),
      _product('Jus Rouiba 1L', 'عصير رويبة', 350, 500, 450, 8, 5, 'Boissons', now),
      _product('Biscuits Bimo', 'بسكويت بيمو', 150, 250, 200, 35, 10, 'Snacks', now),
      _product('Sardines conserve', 'سردين', 300, 450, 400, 22, 5, 'Alimentaire', now),
      _product('Tomate concentrée 400g', 'طماطم', 250, 350, 300, 28, 5, 'Alimentaire', now),
      _product('Farine de blé 1kg', 'دقيق', 200, 300, 270, 3, 5, 'Alimentaire', now),
      _product('Charbon 5kg', 'فحم', 1000, 1500, 1300, 2, 3, 'Divers', now),
      _product('Allumettes (paquet)', 'كبريت', 20, 50, 40, 100, 20, 'Divers', now),
      _product('Bougie (lot de 6)', 'شمع', 150, 250, 200, 15, 5, 'Divers', now),
      _product('Café Nescafé sachet', 'قهوة', 50, 100, 80, 45, 10, 'Boissons', now),
    ];

    for (final p in products) {
      await db.productDao.insertProduct(p);
    }
  }

  static ProductsCompanion _product(
    String nameFr,
    String nameAr,
    int buyPrice,
    int sellPrice,
    int minSellPrice,
    int quantity,
    int lowStockThreshold,
    String category,
    int now,
  ) {
    return ProductsCompanion(
      id: Value(_uuid.v4()),
      nameFr: Value(nameFr),
      nameAr: Value(nameAr),
      buyPrice: Value(buyPrice),
      sellPrice: Value(sellPrice),
      minSellPrice: Value(minSellPrice),
      quantity: Value(quantity),
      lowStockThreshold: Value(lowStockThreshold),
      category: Value(category),
      unit: const Value('piece'),
      createdAt: Value(now),
      updatedAt: Value(now),
    );
  }

  static Future<void> _seedClients(AppDatabase db, int now) async {
    final clients = [
      _client('Oumar Ba', '22334455', 'Tevragh Zeina', 5000, 20000, now),
      _client('Fatimata Mint Ahmed', '33445566', 'Ksar', 12000, 15000, now),
      _client('Mohamed Ould Sidi', '44556677', 'Sebkha', 0, 10000, now),
      _client('Aissata Diallo', '55667788', 'El Mina', 3500, 8000, now),
      _client('Abdallahi Ould Cheikh', '66778899', 'Arafat', 25000, 30000, now),
      _client('Mariem Mint Moussa', null, 'Dar Naim', 0, 5000, now),
      _client('Ibrahima Sy', '77889900', 'Toujounine', 8000, 12000, now),
      _client('Aminetou Mint Vall', '88990011', 'Teyarett', 1500, 10000, now),
    ];

    for (final c in clients) {
      await db.clientDao.insertClient(c);
    }
  }

  static ClientsCompanion _client(
    String name,
    String? phone,
    String? address,
    int totalDebt,
    int debtLimit,
    int now,
  ) {
    return ClientsCompanion(
      id: Value(_uuid.v4()),
      name: Value(name),
      phone: Value(phone),
      address: Value(address),
      totalDebt: Value(totalDebt),
      debtLimit: Value(debtLimit),
      createdAt: Value(now),
      updatedAt: Value(now),
    );
  }
}
