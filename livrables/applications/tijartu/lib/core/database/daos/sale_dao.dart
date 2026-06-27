import 'package:drift/drift.dart';
import '../app_database.dart';
import '../tables/sales_table.dart';
import '../tables/sale_items_table.dart';
import '../tables/stock_movements_table.dart';
import '../tables/audit_log_table.dart';

part 'sale_dao.g.dart';

@DriftAccessor(tables: [Sales, SaleItems, StockMovements, AuditLog])
class SaleDao extends DatabaseAccessor<AppDatabase> with _$SaleDaoMixin {
  SaleDao(super.db);

  Stream<List<Sale>> watchRecentSales({int limit = 50}) {
    return (select(sales)
          ..orderBy([(s) => OrderingTerm.desc(s.createdAt)])
          ..limit(limit))
        .watch();
  }

  Future<List<Sale>> getSalesByDateRange(int from, int to) {
    return (select(sales)
          ..where((s) => s.createdAt.isBetweenValues(from, to))
          ..orderBy([(s) => OrderingTerm.desc(s.createdAt)]))
        .get();
  }

  Future<List<SaleItem>> getSaleItems(String saleId) {
    return (select(saleItems)..where((i) => i.saleId.equals(saleId))).get();
  }

  Stream<List<SaleItem>> watchSaleItems(String saleId) {
    return (select(saleItems)..where((i) => i.saleId.equals(saleId))).watch();
  }

  Future<void> createSale({
    required SalesCompanion sale,
    required List<SaleItemsCompanion> items,
    required List<StockMovementsCompanion> movements,
    required List<AuditLogCompanion> logs,
    Map<String, int>? stockUpdates,
    String? clientId,
    int? debtIncrease,
  }) {
    return transaction(() async {
      await into(sales).insert(sale);

      for (final item in items) {
        await into(saleItems).insert(item);
      }

      for (final movement in movements) {
        await into(stockMovements).insert(movement);
      }

      if (stockUpdates != null) {
        for (final entry in stockUpdates.entries) {
          await customStatement(
            'UPDATE products SET quantity = quantity - ?, updated_at = ?, synced = 0 WHERE id = ?',
            [entry.value, DateTime.now().millisecondsSinceEpoch, entry.key],
          );
        }
      }

      if (clientId != null && debtIncrease != null) {
        await customStatement(
          'UPDATE clients SET total_debt = total_debt + ?, last_purchase_at = ?, updated_at = ?, synced = 0 WHERE id = ?',
          [debtIncrease, DateTime.now().millisecondsSinceEpoch, DateTime.now().millisecondsSinceEpoch, clientId],
        );
      }

      for (final log in logs) {
        await into(auditLog).insert(log);
      }
    });
  }

  Future<int> getTodaySaleCount(int todayStart) async {
    final count = countAll();
    final query = selectOnly(sales)
      ..addColumns([count])
      ..where(sales.createdAt.isBiggerOrEqualValue(todayStart));
    final result = await query.getSingle();
    return result.read(count) ?? 0;
  }

  Stream<List<StockMovement>> watchStockMovements(String productId) {
    return (select(stockMovements)
          ..where((m) => m.productId.equals(productId))
          ..orderBy([(m) => OrderingTerm.desc(m.createdAt)])
          ..limit(50))
        .watch();
  }

  Stream<List<AuditLogData>> watchAuditLog({int limit = 100}) {
    return (select(auditLog)
          ..orderBy([(a) => OrderingTerm.desc(a.createdAt)])
          ..limit(limit))
        .watch();
  }
}
