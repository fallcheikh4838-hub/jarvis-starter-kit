import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_sizes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../shared/utils/currency_formatter.dart';
import '../providers/cart_provider.dart';

class CartBottomSheet extends ConsumerWidget {
  const CartBottomSheet({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cart = ref.watch(cartProvider);
    final total = ref.watch(cartTotalProvider);

    return DraggableScrollableSheet(
      initialChildSize: 0.6,
      minChildSize: 0.3,
      maxChildSize: 0.9,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          padding: const EdgeInsets.all(AppSizes.md),
          child: Column(
            children: [
              // Poignée
              Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: AppSizes.md),
                decoration: BoxDecoration(
                  color: Colors.grey.shade300,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              // En-tête
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Panier',
                    style: TextStyle(
                      fontSize: AppSizes.textXl,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () {
                      ref.read(cartProvider.notifier).clear();
                      Navigator.pop(context);
                    },
                    icon: const Icon(Icons.delete_sweep, color: AppColors.error),
                    label: const Text('Vider',
                        style: TextStyle(color: AppColors.error)),
                  ),
                ],
              ),
              const Divider(),
              // Liste articles
              Expanded(
                child: ListView.builder(
                  controller: scrollController,
                  itemCount: cart.length,
                  itemBuilder: (context, index) {
                    final item = cart[index];
                    return ListTile(
                      title: Text(
                        item.product.nameFr,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      subtitle: Text(
                        CurrencyFormatter.format(item.unitPrice),
                        style: const TextStyle(color: AppColors.textSecondary),
                      ),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          IconButton(
                            icon: const Icon(Icons.remove_circle_outline),
                            onPressed: () => ref
                                .read(cartProvider.notifier)
                                .decrementQuantity(item.product.id),
                            iconSize: 28,
                          ),
                          Text(
                            '${item.quantity}',
                            style: const TextStyle(
                              fontSize: AppSizes.textLg,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.add_circle_outline),
                            onPressed: () => ref
                                .read(cartProvider.notifier)
                                .incrementQuantity(item.product.id),
                            iconSize: 28,
                          ),
                          IconButton(
                            icon: const Icon(Icons.close, color: AppColors.error),
                            onPressed: () => ref
                                .read(cartProvider.notifier)
                                .removeProduct(item.product.id),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
              // Total
              const Divider(),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Total',
                    style: TextStyle(
                      fontSize: AppSizes.textXl,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    CurrencyFormatter.format(total),
                    style: const TextStyle(
                      fontSize: AppSizes.textXl,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}
