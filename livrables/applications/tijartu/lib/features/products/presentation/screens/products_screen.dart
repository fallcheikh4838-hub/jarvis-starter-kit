import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/constants/app_sizes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../shared/utils/currency_formatter.dart';
import '../../domain/entities/product.dart';
import '../providers/product_providers.dart';
import '../widgets/product_list_tile.dart';

class ProductsScreen extends ConsumerWidget {
  const ProductsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final productsAsync = ref.watch(filteredProductsProvider);
    final totalValue = ref.watch(totalStockValueProvider);

    return Scaffold(
      body: Column(
        children: [
          // En-tête avec valeur du stock
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(AppSizes.md),
            color: AppColors.primary.withOpacity(0.05),
            child: Row(
              children: [
                const Icon(Icons.inventory, color: AppColors.primary),
                const SizedBox(width: AppSizes.sm),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l10n.stockValue,
                      style: const TextStyle(
                        fontSize: AppSizes.textSm,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    totalValue.when(
                      data: (value) => Text(
                        CurrencyFormatter.format(value),
                        style: const TextStyle(
                          fontSize: AppSizes.textXl,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primary,
                        ),
                      ),
                      loading: () => const Text('...'),
                      error: (_, __) => const Text('--'),
                    ),
                  ],
                ),
              ],
            ),
          ),
          // Barre de recherche
          Padding(
            padding: const EdgeInsets.all(AppSizes.md),
            child: TextField(
              onChanged: (v) =>
                  ref.read(productSearchProvider.notifier).state = v,
              decoration: InputDecoration(
                hintText: l10n.search,
                prefixIcon: const Icon(Icons.search),
                suffixIcon: IconButton(
                  icon: const Icon(Icons.qr_code_scanner),
                  onPressed: () {
                    // TODO: Scanner
                  },
                ),
              ),
            ),
          ),
          // Liste des produits
          Expanded(
            child: productsAsync.when(
              data: (products) {
                if (products.isEmpty) {
                  return Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.inventory_2_outlined,
                          size: 64,
                          color: Colors.grey.shade300,
                        ),
                        const SizedBox(height: AppSizes.md),
                        Text(l10n.noProducts),
                        const SizedBox(height: AppSizes.sm),
                        Text(l10n.addFirstProduct),
                      ],
                    ),
                  );
                }
                return ListView.builder(
                  itemCount: products.length,
                  padding:
                      const EdgeInsets.symmetric(horizontal: AppSizes.md),
                  itemBuilder: (context, index) {
                    return ProductListTile(
                      product: products[index],
                      onTap: () => context
                          .go('/products/edit/${products[index].id}'),
                      onDelete: () => _confirmDelete(
                          context, ref, products[index]),
                    );
                  },
                );
              },
              loading: () =>
                  const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Erreur: $e')),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.go('/products/add'),
        icon: const Icon(Icons.add),
        label: Text(l10n.add),
      ),
    );
  }

  void _confirmDelete(
      BuildContext context, WidgetRef ref, Product product) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Supprimer ?'),
        content: Text('Supprimer "${product.nameFr}" ?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(AppLocalizations.of(context).cancel),
          ),
          FilledButton(
            onPressed: () {
              ref
                  .read(productsProvider.notifier)
                  .deleteProduct(product.id);
              Navigator.pop(ctx);
            },
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.error,
            ),
            child: Text(AppLocalizations.of(context).delete),
          ),
        ],
      ),
    );
  }
}
