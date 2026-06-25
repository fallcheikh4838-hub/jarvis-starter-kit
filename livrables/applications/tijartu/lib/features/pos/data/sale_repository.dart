import 'package:uuid/uuid.dart';
import '../../../core/database/database_helper.dart';
import '../../../core/database/tables.dart';
import '../../../core/sync/sync_queue.dart';
import '../../products/data/repositories/product_repository.dart';
import '../domain/cart_item.dart';
import '../domain/sale.dart';

class SaleRepository {
  final ProductRepository _productRepo = ProductRepository();
  final SyncQueue _syncQueue = SyncQueue();
  final _uuid = const Uuid();

  Future<Sale> createSale({
    required String employeeId,
    required List<CartItem> items,
    required String paymentType,
    String? clientId,
    int discount = 0,
  }) async {
    final db = await DatabaseHelper.instance.database;
    final now = DateTime.now().millisecondsSinceEpoch;
    final saleId = _uuid.v4();

    final total = items.fold<int>(0, (sum, item) => sum + item.subtotal);
    final isCredit = paymentType == 'credit';

    final sale = Sale(
      id: saleId,
      employeeId: employeeId,
      clientId: clientId,
      total: total - discount,
      discount: discount,
      paymentType: paymentType,
      isCredit: isCredit,
      createdAt: now,
    );

    await db.transaction((txn) async {
      await txn.insert(Tables.sales, sale.toMap());

      for (final item in items) {
        final saleItem = SaleItem(
          id: _uuid.v4(),
          saleId: saleId,
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        );
        await txn.insert(Tables.saleItems, saleItem.toMap());
      }
    });

    // Décrémenter le stock après la transaction
    for (final item in items) {
      await _productRepo.decrementStock(item.product.id, item.quantity);
    }

    // Mettre à jour la dette client si crédit
    if (isCredit && clientId != null) {
      await _updateClientDebt(clientId, total - discount);
    }

    await _syncQueue.enqueue(
      tableName: Tables.sales,
      recordId: saleId,
      operation: 'insert',
      payload: sale.toMap(),
    );

    return sale;
  }

  Future<void> _updateClientDebt(String clientId, int amount) async {
    final db = await DatabaseHelper.instance.database;
    await db.rawUpdate(
      'UPDATE ${Tables.clients} SET total_debt = total_debt + ?, updated_at = ?, synced = 0 WHERE id = ?',
      [amount, DateTime.now().millisecondsSinceEpoch, clientId],
    );
  }

  Future<List<Sale>> getTodaySales() async {
    final db = await DatabaseHelper.instance.database;
    final todayStart = DateTime.now().copyWith(
      hour: 0, minute: 0, second: 0, millisecond: 0,
    ).millisecondsSinceEpoch;

    final results = await db.query(
      Tables.sales,
      where: 'created_at >= ?',
      whereArgs: [todayStart],
      orderBy: 'created_at DESC',
    );
    return results.map((r) => Sale.fromMap(r)).toList();
  }

  Future<int> getTodayRevenue() async {
    final db = await DatabaseHelper.instance.database;
    final todayStart = DateTime.now().copyWith(
      hour: 0, minute: 0, second: 0, millisecond: 0,
    ).millisecondsSinceEpoch;

    final result = await db.rawQuery(
      'SELECT SUM(total) as revenue FROM ${Tables.sales} WHERE created_at >= ?',
      [todayStart],
    );
    return (result.first['revenue'] as int?) ?? 0;
  }

  Future<int> getTodaySalesCount() async {
    final db = await DatabaseHelper.instance.database;
    final todayStart = DateTime.now().copyWith(
      hour: 0, minute: 0, second: 0, millisecond: 0,
    ).millisecondsSinceEpoch;

    final result = await db.rawQuery(
      'SELECT COUNT(*) as count FROM ${Tables.sales} WHERE created_at >= ?',
      [todayStart],
    );
    return (result.first['count'] as int?) ?? 0;
  }
}
