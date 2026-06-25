import 'package:flutter/material.dart';
import '../../../../core/constants/app_sizes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../shared/utils/currency_formatter.dart';
import '../../../products/domain/entities/product.dart';

class ProductGridTile extends StatelessWidget {
  final Product product;
  final VoidCallback onTap;

  const ProductGridTile({
    super.key,
    required this.product,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final isOut = product.isOutOfStock;

    return Material(
      borderRadius: BorderRadius.circular(AppSizes.radiusMd),
      color: isOut ? Colors.grey.shade100 : Colors.white,
      elevation: 1,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppSizes.radiusMd),
        child: Padding(
          padding: const EdgeInsets.all(AppSizes.sm),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.shopping_bag,
                size: 32,
                color: isOut ? Colors.grey : AppColors.primary,
              ),
              const SizedBox(height: 4),
              Text(
                product.nameFr,
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: AppSizes.textMd,
                  fontWeight: FontWeight.w600,
                  color: isOut ? Colors.grey : AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                CurrencyFormatter.format(product.sellPrice),
                style: TextStyle(
                  fontSize: AppSizes.textSm,
                  color: isOut ? Colors.grey : AppColors.primary,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                isOut ? 'Rupture' : 'x${product.quantity}',
                style: TextStyle(
                  fontSize: AppSizes.textSm,
                  color: isOut
                      ? AppColors.error
                      : product.isLowStock
                          ? AppColors.warning
                          : AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
