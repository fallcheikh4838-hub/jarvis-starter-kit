import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';
import '../../../core/utils/currency.dart';
import '../application/product_providers.dart';

class ProductsScreen extends ConsumerWidget {
  const ProductsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final productsAsync = ref.watch(allProductsProvider);
    final isOwner = ref.watch(isOwnerProvider);
    final searchQuery = ref.watch(productSearchProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Produits'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(56),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: TextField(
              onChanged: (value) =>
                  ref.read(productSearchProvider.notifier).state = value,
              decoration: InputDecoration(
                hintText: 'Rechercher un produit...',
                prefixIcon: const Icon(Icons.search),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: BorderSide.none,
                ),
                contentPadding: const EdgeInsets.symmetric(vertical: 0),
              ),
            ),
          ),
        ),
      ),
      body: productsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Erreur: $e')),
        data: (products) {
          final filtered = searchQuery.isEmpty
              ? products
              : products.where((p) {
                  final query = searchQuery.toLowerCase();
                  return p.nameFr.toLowerCase().contains(query) ||
                      (p.nameAr?.contains(query) ?? false) ||
                      (p.barcode?.contains(query) ?? false);
                }).toList();

          if (filtered.isEmpty) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.inventory_2_outlined,
                      size: 64, color: Colors.grey),
                  const SizedBox(height: 16),
                  Text(
                    searchQuery.isEmpty
                        ? 'Aucun produit'
                        : 'Aucun résultat',
                    style: const TextStyle(fontSize: 16, color: Colors.grey),
                  ),
                ],
              ),
            );
          }

          return ListView.builder(
            padding: const EdgeInsets.all(8),
            itemCount: filtered.length,
            itemBuilder: (context, index) {
              final product = filtered[index];
              return _ProductTile(product: product, isOwner: isOwner);
            },
          );
        },
      ),
      floatingActionButton: isOwner
          ? FloatingActionButton.extended(
              onPressed: () => context.go('/products/add'),
              icon: const Icon(Icons.add),
              label: const Text('Produit'),
            )
          : null,
    );
  }
}

class _ProductTile extends StatelessWidget {
  final Product product;
  final bool isOwner;

  const _ProductTile({required this.product, required this.isOwner});

  Color _stockColor() {
    if (product.quantity <= 0) return Colors.red;
    if (product.quantity <= product.lowStockThreshold) return Colors.orange;
    return Colors.green;
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: _stockColor().withValues(alpha: 0.1),
          child: Icon(Icons.inventory, color: _stockColor()),
        ),
        title: Text(
          product.nameFr,
          style: const TextStyle(fontWeight: FontWeight.w600),
        ),
        subtitle: Text(
          '${CurrencyUtils.format(product.sellPrice)} · Stock: ${product.quantity}',
        ),
        trailing: isOwner
            ? IconButton(
                icon: const Icon(Icons.edit_outlined),
                onPressed: () => context.go('/products/edit/${product.id}'),
              )
            : _StockBadge(quantity: product.quantity),
        onTap: isOwner
            ? () => context.go('/products/edit/${product.id}')
            : null,
      ),
    );
  }
}

class _StockBadge extends StatelessWidget {
  final int quantity;

  const _StockBadge({required this.quantity});

  @override
  Widget build(BuildContext context) {
    final color = quantity <= 0
        ? Colors.red
        : quantity <= 5
            ? Colors.orange
            : Colors.green;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        '$quantity',
        style: TextStyle(color: color, fontWeight: FontWeight.bold),
      ),
    );
  }
}
