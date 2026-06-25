import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_sizes.dart';
import '../../../../core/constants/app_strings.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../shared/utils/currency_formatter.dart';
import '../../../../shared/widgets/big_action_button.dart';
import '../../data/sale_repository.dart';
import '../providers/cart_provider.dart';
import '../../../products/presentation/providers/product_providers.dart';

class CheckoutScreen extends ConsumerStatefulWidget {
  const CheckoutScreen({super.key});

  @override
  ConsumerState<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends ConsumerState<CheckoutScreen> {
  String _selectedPayment = AppStrings.paymentCash;
  bool _isProcessing = false;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final total = ref.watch(cartTotalProvider);
    final cart = ref.watch(cartProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.checkout),
      ),
      body: Padding(
        padding: const EdgeInsets.all(AppSizes.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Résumé
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSizes.md),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${cart.length} article(s)'),
                        Text(
                          CurrencyFormatter.format(total),
                          style: const TextStyle(
                            fontSize: AppSizes.textXxl,
                            fontWeight: FontWeight.bold,
                            color: AppColors.primary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: AppSizes.lg),
            // Modes de paiement
            Text(
              'Mode de paiement',
              style: TextStyle(
                fontSize: AppSizes.textLg,
                fontWeight: FontWeight.w600,
                color: Colors.grey.shade700,
              ),
            ),
            const SizedBox(height: AppSizes.md),
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                _buildPaymentOption(
                  AppStrings.paymentCash,
                  l10n.cash,
                  Icons.payments,
                  AppColors.cashGreen,
                ),
                _buildPaymentOption(
                  AppStrings.paymentCredit,
                  l10n.credit,
                  Icons.access_time,
                  AppColors.creditRed,
                ),
                _buildPaymentOption(
                  AppStrings.paymentMasrivi,
                  l10n.masrivi,
                  Icons.phone_android,
                  AppColors.masriviBlue,
                ),
                _buildPaymentOption(
                  AppStrings.paymentBankily,
                  l10n.bankily,
                  Icons.account_balance_wallet,
                  AppColors.bankilyOrange,
                ),
              ],
            ),
            const Spacer(),
            // Bouton valider
            BigActionButton(
              label: _isProcessing ? '...' : l10n.pay,
              icon: Icons.check_circle,
              color: AppColors.primary,
              onPressed: _isProcessing ? () {} : _processSale,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentOption(
    String value,
    String label,
    IconData icon,
    Color color,
  ) {
    final isSelected = _selectedPayment == value;
    return GestureDetector(
      onTap: () => setState(() => _selectedPayment = value),
      child: Container(
        width: 150,
        padding: const EdgeInsets.symmetric(
          horizontal: AppSizes.md,
          vertical: AppSizes.md,
        ),
        decoration: BoxDecoration(
          color: isSelected ? color.withOpacity(0.1) : Colors.grey.shade50,
          borderRadius: BorderRadius.circular(AppSizes.radiusMd),
          border: Border.all(
            color: isSelected ? color : Colors.grey.shade300,
            width: isSelected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Icon(icon, color: isSelected ? color : Colors.grey),
            const SizedBox(width: 8),
            Text(
              label,
              style: TextStyle(
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                color: isSelected ? color : Colors.grey.shade700,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _processSale() async {
    setState(() => _isProcessing = true);

    try {
      final cart = ref.read(cartProvider);
      final repo = SaleRepository();

      await repo.createSale(
        employeeId: 'current_user',
        items: cart,
        paymentType: _selectedPayment,
      );

      ref.read(cartProvider.notifier).clear();
      ref.invalidate(productsProvider);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Vente enregistrée !'),
            backgroundColor: AppColors.success,
          ),
        );
        Navigator.of(context).pop();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur: $e'),
            backgroundColor: AppColors.error,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }
}
