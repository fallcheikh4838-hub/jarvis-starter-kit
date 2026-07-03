import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';

class DashboardStats {
  final int todayRevenue;
  final int todaySaleCount;
  final int todayProfit;
  final int totalCredit;
  final int clientsWithDebt;
  final int lowStockCount;
  final int totalProducts;
  final List<Sale> recentSales;

  const DashboardStats({
    required this.todayRevenue,
    required this.todaySaleCount,
    required this.todayProfit,
    required this.totalCredit,
    required this.clientsWithDebt,
    required this.lowStockCount,
    required this.totalProducts,
    required this.recentSales,
  });
}

final dashboardStatsProvider = StreamProvider<DashboardStats>((ref) {
  final db = ref.watch(databaseProvider);
  final now = DateTime.now();
  final todayStart = DateTime(now.year, now.month, now.day).millisecondsSinceEpoch;

  return db.saleDao.watchRecentSales(limit: 50).asyncMap((allRecent) async {
    final todaySales = allRecent.where((s) => s.createdAt >= todayStart).toList();
    final todayRevenue = todaySales.fold<int>(0, (sum, s) => sum + s.total);

    int todayProfit = 0;
    for (final sale in todaySales) {
      final items = await db.saleDao.getSaleItems(sale.id);
      for (final item in items) {
        todayProfit += (item.unitPrice - item.buyPrice) * item.quantity;
      }
    }

    final clients = await db.clientDao.watchAllClients().first;
    final totalCredit = clients.fold<int>(0, (sum, c) => sum + c.totalDebt);
    final clientsWithDebt = clients.where((c) => c.totalDebt > 0).length;

    final products = await db.productDao.watchAllProducts().first;
    final lowStockCount = products.where((p) => p.quantity <= p.lowStockThreshold).length;

    return DashboardStats(
      todayRevenue: todayRevenue,
      todaySaleCount: todaySales.length,
      todayProfit: todayProfit,
      totalCredit: totalCredit,
      clientsWithDebt: clientsWithDebt,
      lowStockCount: lowStockCount,
      totalProducts: products.length,
      recentSales: todaySales.take(5).toList(),
    );
  });
});

final recentSalesProvider = StreamProvider<List<Sale>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.saleDao.watchRecentSales(limit: 10);
});

final allSalesProvider = StreamProvider<List<Sale>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.saleDao.watchRecentSales(limit: 200);
});

final lowStockProductsProvider = StreamProvider<List<Product>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.productDao.watchLowStockProducts();
});

class TopProduct {
  final String name;
  final int totalQuantity;
  final int totalRevenue;

  const TopProduct({
    required this.name,
    required this.totalQuantity,
    required this.totalRevenue,
  });
}

final topProductsProvider = FutureProvider<List<TopProduct>>((ref) async {
  final db = ref.watch(databaseProvider);
  final now = DateTime.now();
  final weekStart = DateTime(now.year, now.month, now.day)
      .subtract(const Duration(days: 7))
      .millisecondsSinceEpoch;

  final sales = await db.saleDao.getSalesByDateRange(weekStart, now.millisecondsSinceEpoch);

  final Map<String, _ProductAccum> accum = {};

  for (final sale in sales) {
    final items = await db.saleDao.getSaleItems(sale.id);
    for (final item in items) {
      final existing = accum[item.productId];
      if (existing != null) {
        existing.totalQty += item.quantity;
        existing.totalRevenue += item.unitPrice * item.quantity;
      } else {
        accum[item.productId] = _ProductAccum(
          name: item.productName,
          totalQty: item.quantity,
          totalRevenue: item.unitPrice * item.quantity,
        );
      }
    }
  }

  final sorted = accum.values.toList()
    ..sort((a, b) => b.totalQty.compareTo(a.totalQty));

  return sorted.take(5).map((a) => TopProduct(
    name: a.name,
    totalQuantity: a.totalQty,
    totalRevenue: a.totalRevenue,
  )).toList();
});

class _ProductAccum {
  final String name;
  int totalQty;
  int totalRevenue;

  _ProductAccum({
    required this.name,
    required this.totalQty,
    required this.totalRevenue,
  });
}
