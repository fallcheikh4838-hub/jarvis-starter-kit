import 'package:flutter/material.dart';
import '../../../../core/constants/app_sizes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../shared/utils/currency_formatter.dart';
import '../../domain/entities/product.dart';

class ProductListTile extends StatelessWidget {
  final Product product;
  final VoidCallback onTap;
  final VoidCallback onDelete;

  const ProductListTile({
    super.key,
    required this.product,
    required this.onTap,
    required this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: AppSizes.sm),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppSizes.radiusMd),
        child: Padding(
          padding: const EdgeInsets.all(AppSizes.md),
          child: Row(
            children: [
              // Indicateur stock
              Container(
                width: 4,
                height: 48,
                decoration: BoxDecoration(
                  color: _stockColor,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(width: AppSizes.md),
              // Infos produit
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      product.nameFr,
                      style: const TextStyle(
                        fontSize: AppSizes.textLg,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (product.nameAr != null)
                      Text(
                        product.nameAr!,
                        style: const TextStyle(
                          fontSize: AppSizes.textMd,
                          color: AppColors.textSecondary,
                        ),
                        textDirection: TextDirection.rtl,
                      ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        _buildChip(
                          CurrencyFormatter.format(product.sellPrice),
                          AppColors.primary,
                        ),
                        const SizedBox(width: 8),
                        _buildStockChip(),
                      ],
                    ),
                  ],
                ),
              ),
              // Actions
              IconButton(
                icon: const Icon(Icons.delete_outline, color: AppColors.error),
                onPressed: onDelete,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Color get _stockColor {
    if (product.isOutOfStock) return AppColors.error;
    if (product.isLowStock) return AppColors.warning;
    return AppColors.success;
  }

  Widget _buildStockChip() {
    String label;
    Color color;

    if (product.isOutOfStock) {
      label = 'Rupture';
      color = AppColors.error;
    } else if (product.isLowStock) {
      label = 'Stock: ${product.quantity}';
      color = AppColors.warning;
    } else {
      label = 'Stock: ${product.quantity}';
      color = AppColors.success;
    }

    return _buildChip(label, color);
  }

  Widget _buildChip(String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: AppSizes.textSm,
          color: color,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
