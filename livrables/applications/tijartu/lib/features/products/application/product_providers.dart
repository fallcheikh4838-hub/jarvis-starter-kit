import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';

final allProductsProvider = StreamProvider<List<Product>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.productDao.watchAllProducts();
});

final lowStockProductsProvider = StreamProvider<List<Product>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.productDao.watchLowStockProducts();
});

final productByIdProvider =
    FutureProvider.family<Product?, String>((ref, id) {
  final db = ref.watch(databaseProvider);
  return db.productDao.getProductById(id);
});

final productSearchProvider = StateProvider<String>((ref) => '');

final selectedCategoryProvider = StateProvider<String>((ref) => '');

final categoriesProvider = FutureProvider<List<String>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.productDao.getCategories();
});
