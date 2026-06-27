import 'package:drift/drift.dart';
import '../app_database.dart';
import '../tables/products_table.dart';

part 'product_dao.g.dart';

@DriftAccessor(tables: [Products])
class ProductDao extends DatabaseAccessor<AppDatabase> with _$ProductDaoMixin {
  ProductDao(super.db);

  Stream<List<Product>> watchAllProducts() {
    return (select(products)
          ..where((p) => p.deleted.equals(0))
          ..orderBy([(p) => OrderingTerm.asc(p.nameFr)]))
        .watch();
  }

  Future<List<Product>> getAllProducts() {
    return (select(products)
          ..where((p) => p.deleted.equals(0))
          ..orderBy([(p) => OrderingTerm.asc(p.nameFr)]))
        .get();
  }

  Future<Product?> getProductById(String id) {
    return (select(products)..where((p) => p.id.equals(id))).getSingleOrNull();
  }

  Future<Product?> getProductByBarcode(String barcode) {
    return (select(products)
          ..where((p) => p.barcode.equals(barcode) & p.deleted.equals(0)))
        .getSingleOrNull();
  }

  Stream<List<Product>> watchLowStockProducts() {
    return (select(products)
          ..where((p) =>
              p.deleted.equals(0) &
              p.quantity.isSmallerOrEqualValue(0).not() &
              Expression.and([
                p.quantity.isSmallerOrEqual(p.lowStockThreshold),
              ]))
          ..orderBy([(p) => OrderingTerm.asc(p.quantity)]))
        .watch();
  }

  Stream<List<Product>> watchByCategory(String category) {
    return (select(products)
          ..where((p) => p.deleted.equals(0) & p.category.equals(category))
          ..orderBy([(p) => OrderingTerm.asc(p.nameFr)]))
        .watch();
  }

  Future<void> insertProduct(ProductsCompanion product) {
    return into(products).insert(product);
  }

  Future<void> updateProduct(ProductsCompanion product) {
    return (update(products)..where((p) => p.id.equals(product.id.value)))
        .write(product);
  }

  Future<void> updateStock(String id, int newQuantity, int now) {
    return (update(products)..where((p) => p.id.equals(id))).write(
      ProductsCompanion(
        quantity: Value(newQuantity),
        updatedAt: Value(now),
        synced: const Value(0),
      ),
    );
  }

  Future<void> softDelete(String id, int now) {
    return (update(products)..where((p) => p.id.equals(id))).write(
      ProductsCompanion(
        deleted: const Value(1),
        updatedAt: Value(now),
        synced: const Value(0),
      ),
    );
  }

  Future<List<String>> getCategories() async {
    final query = selectOnly(products, distinct: true)
      ..addColumns([products.category])
      ..where(products.deleted.equals(0) & products.category.isNotNull());
    final results = await query.get();
    return results
        .map((row) => row.read(products.category))
        .whereType<String>()
        .toList();
  }
}
