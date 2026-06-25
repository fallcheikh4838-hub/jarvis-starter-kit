import 'package:uuid/uuid.dart';
import '../../../../core/sync/sync_queue.dart';
import '../../../../core/database/tables.dart';
import '../../domain/entities/product.dart';
import '../datasources/product_local_datasource.dart';

class ProductRepository {
  final ProductLocalDatasource _local = ProductLocalDatasource();
  final SyncQueue _syncQueue = SyncQueue();
  final _uuid = const Uuid();

  Future<List<Product>> getAll() => _local.getAll();

  Future<Product?> getById(String id) => _local.getById(id);

  Future<Product?> getByBarcode(String barcode) => _local.getByBarcode(barcode);

  Future<List<Product>> search(String query) => _local.search(query);

  Future<List<Product>> getLowStock() => _local.getLowStock();

  Future<Product> create({
    required String nameFr,
    String? nameAr,
    String? barcode,
    required int buyPrice,
    required int sellPrice,
    int? minSellPrice,
    int quantity = 0,
    int lowStockThreshold = 5,
    String? category,
  }) async {
    final now = DateTime.now().millisecondsSinceEpoch;
    final product = Product(
      id: _uuid.v4(),
      nameFr: nameFr,
      nameAr: nameAr,
      barcode: barcode,
      buyPrice: buyPrice,
      sellPrice: sellPrice,
      minSellPrice: minSellPrice ?? buyPrice,
      quantity: quantity,
      lowStockThreshold: lowStockThreshold,
      category: category,
      createdAt: now,
      updatedAt: now,
    );

    await _local.insert(product);
    await _syncQueue.enqueue(
      tableName: Tables.products,
      recordId: product.id,
      operation: 'insert',
      payload: product.toMap(),
    );

    return product;
  }

  Future<Product> updateProduct(Product product) async {
    final updated = product.copyWith(
      updatedAt: DateTime.now().millisecondsSinceEpoch,
      synced: false,
    );

    await _local.update(updated);
    await _syncQueue.enqueue(
      tableName: Tables.products,
      recordId: updated.id,
      operation: 'update',
      payload: updated.toMap(),
    );

    return updated;
  }

  Future<void> decrementStock(String productId, int quantity) async {
    final product = await _local.getById(productId);
    if (product == null) return;

    final newQty = product.quantity - quantity;
    await _local.updateQuantity(productId, newQty < 0 ? 0 : newQty);
    await _syncQueue.enqueue(
      tableName: Tables.products,
      recordId: productId,
      operation: 'update',
      payload: {'quantity': newQty < 0 ? 0 : newQty},
    );
  }

  Future<void> incrementStock(String productId, int quantity) async {
    final product = await _local.getById(productId);
    if (product == null) return;

    final newQty = product.quantity + quantity;
    await _local.updateQuantity(productId, newQty);
    await _syncQueue.enqueue(
      tableName: Tables.products,
      recordId: productId,
      operation: 'update',
      payload: {'quantity': newQty},
    );
  }

  Future<void> delete(String id) async {
    await _local.softDelete(id);
    await _syncQueue.enqueue(
      tableName: Tables.products,
      recordId: id,
      operation: 'delete',
      payload: {'id': id},
    );
  }

  Future<int> getTotalStockValue() => _local.getTotalStockValue();

  Future<int> getProductCount() => _local.getProductCount();
}
