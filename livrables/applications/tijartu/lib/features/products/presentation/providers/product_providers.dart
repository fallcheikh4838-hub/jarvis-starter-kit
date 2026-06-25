import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/repositories/product_repository.dart';
import '../../domain/entities/product.dart';

final productRepositoryProvider = Provider<ProductRepository>((ref) {
  return ProductRepository();
});

final productsProvider =
    StateNotifierProvider<ProductsNotifier, AsyncValue<List<Product>>>((ref) {
  return ProductsNotifier(ref.watch(productRepositoryProvider));
});

final productSearchProvider = StateProvider<String>((ref) => '');

final filteredProductsProvider = Provider<AsyncValue<List<Product>>>((ref) {
  final products = ref.watch(productsProvider);
  final search = ref.watch(productSearchProvider);

  return products.whenData((list) {
    if (search.isEmpty) return list;
    final q = search.toLowerCase();
    return list
        .where((p) =>
            p.nameFr.toLowerCase().contains(q) ||
            (p.nameAr?.contains(q) ?? false) ||
            (p.barcode?.contains(q) ?? false))
        .toList();
  });
});

final lowStockProductsProvider =
    FutureProvider<List<Product>>((ref) async {
  final repo = ref.watch(productRepositoryProvider);
  return repo.getLowStock();
});

final totalStockValueProvider = FutureProvider<int>((ref) async {
  final repo = ref.watch(productRepositoryProvider);
  return repo.getTotalStockValue();
});

class ProductsNotifier extends StateNotifier<AsyncValue<List<Product>>> {
  final ProductRepository _repository;

  ProductsNotifier(this._repository) : super(const AsyncValue.loading()) {
    loadProducts();
  }

  Future<void> loadProducts() async {
    state = const AsyncValue.loading();
    try {
      final products = await _repository.getAll();
      state = AsyncValue.data(products);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> addProduct({
    required String nameFr,
    String? nameAr,
    String? barcode,
    required int buyPrice,
    required int sellPrice,
    int? minSellPrice,
    int quantity = 0,
    String? category,
  }) async {
    await _repository.create(
      nameFr: nameFr,
      nameAr: nameAr,
      barcode: barcode,
      buyPrice: buyPrice,
      sellPrice: sellPrice,
      minSellPrice: minSellPrice,
      quantity: quantity,
      category: category,
    );
    await loadProducts();
  }

  Future<void> updateProduct(Product product) async {
    await _repository.updateProduct(product);
    await loadProducts();
  }

  Future<void> deleteProduct(String id) async {
    await _repository.delete(id);
    await loadProducts();
  }

  Future<void> decrementStock(String productId, int qty) async {
    await _repository.decrementStock(productId, qty);
    await loadProducts();
  }
}
