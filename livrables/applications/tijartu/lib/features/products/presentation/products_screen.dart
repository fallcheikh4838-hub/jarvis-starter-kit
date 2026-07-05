import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/currency.dart';
import '../application/product_providers.dart';

class ProductsScreen extends ConsumerWidget {
  const ProductsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final productsAsync = ref.watch(allProductsProvider);
    final isOwner = ref.watch(isOwnerProvider);
    final searchQuery = ref.watch(productSearchProvider);
    final selectedCategory = ref.watch(selectedCategoryProvider);
    final categoriesAsync = ref.watch(categoriesProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          _buildHeader(),
          _buildSearchBar(ref),
          _buildCategoryFilter(ref, categoriesAsync, selectedCategory),
          Expanded(
            child: productsAsync.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Erreur: $e')),
              data: (products) {
                var filtered = products;

                if (searchQuery.isNotEmpty) {
                  final query = searchQuery.toLowerCase();
                  filtered = filtered.where((p) {
                    return p.nameFr.toLowerCase().contains(query) ||
                        (p.nameAr?.contains(query) ?? false) ||
                        (p.barcode?.contains(query) ?? false);
                  }).toList();
                }

                if (selectedCategory.isNotEmpty) {
                  filtered = filtered
                      .where((p) => p.category == selectedCategory)
                      .toList();
                }

                if (filtered.isEmpty) {
                  return _buildEmptyState(searchQuery);
                }

                return _buildProductsList(filtered, isOwner, context);
              },
            ),
          ),
        ],
      ),
      floatingActionButton: isOwner
          ? FloatingActionButton(
              onPressed: () => context.go('/products/add'),
              backgroundColor: Colors.black,
              child: const Icon(Icons.add, color: Colors.white),
            )
          : null,
    );
  }

  Widget _buildHeader() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.only(top: 44, left: 16, right: 16, bottom: 20),
      color: Colors.black,
      child: const Text(
        'Produits',
        style: TextStyle(
          color: Colors.white,
          fontSize: 16,
          fontWeight: FontWeight.w700,
        ),
      ),
    );
  }

  Widget _buildSearchBar(WidgetRef ref) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(bottom: BorderSide(color: AppColors.border)),
      ),
      child: TextField(
        onChanged: (value) =>
            ref.read(productSearchProvider.notifier).state = value,
        decoration: InputDecoration(
          hintText: 'Rechercher un produit...',
          hintStyle: const TextStyle(
            color: AppColors.textMuted,
            fontSize: 14,
          ),
          prefixIcon: const Icon(Icons.search, color: AppColors.textSecondary),
          filled: true,
          fillColor: AppColors.background,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: BorderSide.none,
          ),
          contentPadding: const EdgeInsets.symmetric(vertical: 12),
        ),
      ),
    );
  }

  Widget _buildCategoryFilter(
    WidgetRef ref,
    AsyncValue<List<String>> categoriesAsync,
    String selectedCategory,
  ) {
    return categoriesAsync.when(
      loading: () => const SizedBox.shrink(),
      error: (_, _) => const SizedBox.shrink(),
      data: (categories) {
        if (categories.isEmpty) return const SizedBox.shrink();

        return Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          decoration: const BoxDecoration(
            color: AppColors.surface,
            border: Border(bottom: BorderSide(color: AppColors.border)),
          ),
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildFilterChip(
                  label: 'Tous',
                  isSelected: selectedCategory.isEmpty,
                  onTap: () => ref
                      .read(selectedCategoryProvider.notifier)
                      .state = '',
                ),
                const SizedBox(width: 8),
                ...categories.map((cat) => Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: _buildFilterChip(
                        label: cat,
                        isSelected: selectedCategory == cat,
                        onTap: () => ref
                            .read(selectedCategoryProvider.notifier)
                            .state = cat,
                      ),
                    )),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildFilterChip({
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(
          color: isSelected ? Colors.black : AppColors.background,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? Colors.black : AppColors.border,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: isSelected ? Colors.white : AppColors.textSecondary,
          ),
        ),
      ),
    );
  }

  Widget _buildEmptyState(String searchQuery) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: AppColors.background,
              borderRadius: BorderRadius.circular(20),
            ),
            child: const Icon(
              Icons.inventory_2_outlined,
              size: 40,
              color: AppColors.textMuted,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            searchQuery.isEmpty ? 'Aucun produit' : 'Aucun résultat',
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w600,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            searchQuery.isEmpty
                ? 'Ajoutez votre premier produit'
                : 'Essayez un autre terme',
            style: const TextStyle(
              fontSize: 13,
              color: AppColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProductsList(
      List<Product> products, bool isOwner, BuildContext context) {
    final stockOk =
        products.where((p) => p.quantity > p.lowStockThreshold).length;
    final stockLow = products
        .where((p) => p.quantity > 0 && p.quantity <= p.lowStockThreshold)
        .length;
    final stockOut = products.where((p) => p.quantity <= 0).length;

    return ListView(
      padding: EdgeInsets.zero,
      children: [
        _buildStockSummary(products.length, stockOk, stockLow, stockOut),
        ...products.map((product) => _ProductCard(
              product: product,
              isOwner: isOwner,
            )),
        const SizedBox(height: 80),
      ],
    );
  }

  Widget _buildStockSummary(
      int total, int stockOk, int stockLow, int stockOut) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: _buildMiniStat(
              value: '$total',
              label: 'TOTAL',
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: _buildMiniStat(
              value: '$stockOk',
              label: 'EN STOCK',
              color: AppColors.success,
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: _buildMiniStat(
              value: '$stockLow',
              label: 'FAIBLE',
              color: AppColors.warning,
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: _buildMiniStat(
              value: '$stockOut',
              label: 'RUPTURE',
              color: AppColors.danger,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMiniStat({
    required String value,
    required String label,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(10),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0A000000),
            blurRadius: 6,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        children: [
          Text(
            value,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: const TextStyle(
              fontSize: 9,
              fontWeight: FontWeight.w700,
              color: AppColors.textSecondary,
              letterSpacing: 0.5,
            ),
          ),
        ],
      ),
    );
  }
}

class _ProductCard extends StatelessWidget {
  final Product product;
  final bool isOwner;

  const _ProductCard({required this.product, required this.isOwner});

  Color _stockColor() {
    if (product.quantity <= 0) return AppColors.danger;
    if (product.quantity <= product.lowStockThreshold) return AppColors.warning;
    return AppColors.success;
  }

  String _stockLabel() {
    if (product.quantity <= 0) return 'Rupture';
    if (product.quantity <= product.lowStockThreshold) return 'Stock faible';
    return 'En stock';
  }

  String _unitLabel() {
    switch (product.unit) {
      case 'kg':
        return 'kg';
      case 'litre':
        return 'L';
      case 'carton':
        return 'cart.';
      default:
        return 'pcs';
    }
  }

  @override
  Widget build(BuildContext context) {
    final margin = product.sellPrice - product.buyPrice;
    final marginPercent = product.buyPrice > 0
        ? ((margin / product.buyPrice) * 100).round()
        : 0;

    return GestureDetector(
      onTap: isOwner ? () => context.go('/products/edit/${product.id}') : null,
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 5),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppColors.surface,
          border: Border.all(color: AppColors.border),
          borderRadius: BorderRadius.circular(12),
          boxShadow: const [
            BoxShadow(
              color: Color(0x0A000000),
              blurRadius: 6,
              offset: Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: _stockColor().withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                Icons.inventory_2_rounded,
                color: _stockColor(),
                size: 22,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.nameFr,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Text(
                        CurrencyUtils.format(product.sellPrice),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      if (isOwner) ...[
                        const SizedBox(width: 8),
                        Text(
                          '+$marginPercent%',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: AppColors.success,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: _stockColor().withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    '${product.quantity} ${_unitLabel()}',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: _stockColor(),
                    ),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  _stockLabel(),
                  style: TextStyle(
                    fontSize: 10,
                    color: _stockColor(),
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
            if (isOwner) ...[
              const SizedBox(width: 8),
              const Icon(
                Icons.chevron_right,
                color: AppColors.textMuted,
                size: 20,
              ),
            ],
          ],
        ),
      ),
    );
  }
}
