import 'package:drift/drift.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';
import 'cart_provider.dart';

final saleServiceProvider = Provider<SaleService>((ref) {
  return SaleService(ref);
});

class SaleService {
  final Ref _ref;

  SaleService(this._ref);

  Future<String> recordSale({
    required CartState cart,
    required String paymentType,
    String? clientId,
    int? cashReceived,
  }) async {
    final db = _ref.read(databaseProvider);
    final user = _ref.read(sessionProvider);
    final now = DateTime.now().millisecondsSinceEpoch;
    final userId = user?.id ?? 'unknown';

    final todayStart = _todayStartMs();
    final saleCount = await db.saleDao.getTodaySaleCount(todayStart);
    final saleNumber = saleCount + 1;

    final saleId = 'vnt_${now}_$saleNumber';
    final isCredit = paymentType == 'credit';
    final changeGiven = (cashReceived != null && paymentType == 'cash')
        ? (cashReceived - cart.total).clamp(0, 999999)
        : 0;

    final saleCompanion = SalesCompanion(
      id: Value(saleId),
      saleNumber: Value(saleNumber),
      employeeId: Value(userId),
      clientId: Value(clientId),
      subtotal: Value(cart.total),
      discount: const Value(0),
      total: Value(cart.total),
      paymentType: Value(paymentType),
      cashReceived: Value(cashReceived),
      changeGiven: Value(changeGiven),
      isCredit: Value(isCredit ? 1 : 0),
      createdAt: Value(now),
    );

    final items = <SaleItemsCompanion>[];
    final movements = <StockMovementsCompanion>[];
    final stockUpdates = <String, int>{};

    for (final item in cart.items) {
      final itemId = 'si_${now}_${item.productId}';
      items.add(SaleItemsCompanion(
        id: Value(itemId),
        saleId: Value(saleId),
        productId: Value(item.productId),
        productName: Value(item.name),
        quantity: Value(item.quantity),
        unitPrice: Value(item.price),
        buyPrice: const Value(0),
        discount: const Value(0),
      ));

      stockUpdates[item.productId] = item.quantity;

      final product = await db.productDao.getProductById(item.productId);
      final quantityBefore = product?.quantity ?? 0;
      final quantityAfter = quantityBefore - item.quantity;

      movements.add(StockMovementsCompanion(
        id: Value('sm_${now}_${item.productId}'),
        productId: Value(item.productId),
        type: const Value('sale'),
        quantityChange: Value(-item.quantity),
        quantityBefore: Value(quantityBefore),
        quantityAfter: Value(quantityAfter),
        referenceId: Value(saleId),
        createdBy: Value(userId),
        createdAt: Value(now),
      ));
    }

    final logs = [
      AuditLogCompanion(
        id: Value('log_${now}_sale'),
        userId: Value(userId),
        action: const Value('sale_created'),
        entityType: const Value('sale'),
        entityId: Value(saleId),
        details: Value('Vente #$saleNumber - ${cart.total} MRU ($paymentType)'),
        createdAt: Value(now),
      ),
    ];

    await db.saleDao.createSale(
      sale: saleCompanion,
      items: items,
      movements: movements,
      logs: logs,
      stockUpdates: stockUpdates,
      clientId: isCredit ? clientId : null,
      debtIncrease: isCredit ? cart.total : null,
    );

    return saleId;
  }

  int _todayStartMs() {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    return today.millisecondsSinceEpoch;
  }
}
