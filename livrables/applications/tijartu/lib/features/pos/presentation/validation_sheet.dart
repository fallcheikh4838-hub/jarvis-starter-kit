import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/currency.dart';
import '../application/cart_provider.dart';
import '../application/sale_service.dart';
import '../../clients/application/client_providers.dart';
import 'receipt_screen.dart';

class ValidationSheet extends ConsumerStatefulWidget {
  const ValidationSheet({super.key});

  @override
  ConsumerState<ValidationSheet> createState() => _ValidationSheetState();
}

class _ValidationSheetState extends ConsumerState<ValidationSheet> {
  String? _selectedPayment;
  final _amountController = TextEditingController();
  final _clientController = TextEditingController();
  String? _selectedClientId;
  bool _isProcessing = false;

  @override
  void dispose() {
    _amountController.dispose();
    _clientController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final cart = ref.watch(cartProvider);

    return Container(
      height: MediaQuery.of(context).size.height * 0.85,
      decoration: const BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: AppColors.border,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'Validation',
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.w800,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 20),
            _buildSummaryCard(cart),
            const SizedBox(height: 20),
            _buildSectionLabel(
              _selectedPayment == 'credit' ? 'CLIENT (OBLIGATOIRE)' : 'CLIENT (OPTIONNEL)',
            ),
            _buildClientInput(),
            const SizedBox(height: 20),
            _buildSectionLabel('MODE DE PAIEMENT'),
            _buildPaymentGrid(),
            if (_selectedPayment == 'cash') ...[
              const SizedBox(height: 20),
              _buildSectionLabel('MONTANT REÇU'),
              _buildAmountInput(cart.total),
            ],
            const SizedBox(height: 24),
            _buildButtons(context, cart),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionLabel(String label) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: AppColors.textSecondary,
          letterSpacing: 0.8,
        ),
      ),
    );
  }

  Widget _buildSummaryCard(CartState cart) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.background,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'TOTAL',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textSecondary,
                  letterSpacing: 0.6,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                CurrencyUtils.format(cart.total),
                style: const TextStyle(
                  fontSize: 26,
                  fontWeight: FontWeight.w800,
                  color: Colors.black,
                  letterSpacing: -0.5,
                ),
              ),
            ],
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: Colors.black.withValues(alpha: 0.06),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              '${cart.itemCount} article${cart.itemCount > 1 ? 's' : ''}',
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: Colors.black,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildClientInput() {
    final clientsAsync = ref.watch(allClientsProvider);

    return clientsAsync.when(
      loading: () => const SizedBox(height: 48),
      error: (_, _) => const Text('Erreur chargement clients'),
      data: (clients) => Column(
        children: [
          TextField(
            controller: _clientController,
            onChanged: (value) => setState(() {
              if (value.isEmpty) _selectedClientId = null;
            }),
            style: const TextStyle(fontSize: 14),
            decoration: InputDecoration(
              hintText: 'Nom ou tél...',
              hintStyle: const TextStyle(color: AppColors.textSecondary, fontSize: 14),
              filled: true,
              fillColor: AppColors.background,
              suffixIcon: _selectedClientId != null
                  ? IconButton(
                      icon: const Icon(Icons.clear, size: 18),
                      onPressed: () => setState(() {
                        _clientController.clear();
                        _selectedClientId = null;
                      }),
                    )
                  : null,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: BorderSide.none,
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: BorderSide.none,
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: const BorderSide(color: Colors.black, width: 1.5),
              ),
              contentPadding:
                  const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            ),
          ),
          if (_clientController.text.isNotEmpty && _selectedClientId == null)
            Container(
              constraints: const BoxConstraints(maxHeight: 120),
              margin: const EdgeInsets.only(top: 4),
              decoration: BoxDecoration(
                color: AppColors.surface,
                border: Border.all(color: AppColors.border),
                borderRadius: BorderRadius.circular(10),
              ),
              child: ListView(
                shrinkWrap: true,
                children: clients
                    .where((c) =>
                        c.name.toLowerCase().contains(_clientController.text.toLowerCase()) ||
                        (c.phone?.contains(_clientController.text) ?? false))
                    .take(5)
                    .map((c) => ListTile(
                          dense: true,
                          title: Text(c.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                          subtitle: c.phone != null
                              ? Text(c.phone!, style: const TextStyle(fontSize: 11))
                              : null,
                          onTap: () => setState(() {
                            _selectedClientId = c.id;
                            _clientController.text = c.name;
                          }),
                        ))
                    .toList(),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildPaymentGrid() {
    return GridView.count(
      crossAxisCount: 2,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisSpacing: 10,
      mainAxisSpacing: 10,
      childAspectRatio: 2.2,
      children: [
        _buildPaymentButton('cash', Icons.payments_rounded, 'Cash'),
        _buildPaymentButton('credit', Icons.schedule_rounded, 'Crédit'),
        _buildPaymentButton('masrivi', Icons.phone_android_rounded, 'Masrivi'),
        _buildPaymentButton('bankily', Icons.account_balance_rounded, 'Bankily'),
      ],
    );
  }

  Widget _buildPaymentButton(String type, IconData icon, String label) {
    final isSelected = _selectedPayment == type;
    return GestureDetector(
      onTap: () => setState(() => _selectedPayment = type),
      child: Container(
        decoration: BoxDecoration(
          color: isSelected ? Colors.black : AppColors.surface,
          border: Border.all(
            color: isSelected ? Colors.black : AppColors.border,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 22,
              color: isSelected ? Colors.white : AppColors.textSecondary,
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: isSelected ? Colors.white : AppColors.textPrimary,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAmountInput(int total) {
    final change = int.tryParse(_amountController.text) ?? 0;
    final rendu = (change - total).clamp(0, 999999);

    return Column(
      children: [
        TextField(
          controller: _amountController,
          keyboardType: TextInputType.number,
          onChanged: (_) => setState(() {}),
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
          ),
          decoration: InputDecoration(
            hintText: '0',
            hintStyle: const TextStyle(color: AppColors.textMuted),
            filled: true,
            fillColor: AppColors.background,
            suffixText: 'MRU',
            suffixStyle: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: AppColors.textSecondary,
            ),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: BorderSide.none,
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: BorderSide.none,
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: const BorderSide(color: Colors.black, width: 1.5),
            ),
          ),
        ),
        if (rendu > 0) ...[
          const SizedBox(height: 10),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.success.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              children: [
                const Icon(Icons.arrow_back_rounded, size: 14, color: AppColors.success),
                const SizedBox(width: 8),
                Text(
                  'Rendu: $rendu MRU',
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.success,
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildButtons(BuildContext context, CartState cart) {
    return Column(
      children: [
        GestureDetector(
          onTap: _isProcessing ? null : () => _confirmSale(context, cart),
          child: Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 14),
            decoration: BoxDecoration(
              color: _selectedPayment != null ? Colors.black : AppColors.border,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Center(
              child: Text(
                _isProcessing ? 'Enregistrement...' : 'Confirmer la vente',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                  color: _selectedPayment != null ? Colors.white : AppColors.textSecondary,
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 10),
        GestureDetector(
          onTap: () => Navigator.pop(context),
          child: Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 14),
            decoration: BoxDecoration(
              color: AppColors.background,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Center(
              child: Text(
                'Annuler',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textSecondary,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Future<void> _confirmSale(BuildContext context, CartState cart) async {
    if (_selectedPayment == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Choisis un mode de paiement')),
      );
      return;
    }

    if (_selectedPayment == 'credit' && _selectedClientId == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Sélectionne un client pour la vente à crédit')),
      );
      return;
    }

    setState(() => _isProcessing = true);

    try {
      final saleService = ref.read(saleServiceProvider);
      await saleService.recordSale(
        cart: cart,
        paymentType: _selectedPayment!,
        clientId: _selectedClientId,
        cashReceived: int.tryParse(_amountController.text),
      );

      ref.read(cartProvider.notifier).clear();

      if (!context.mounted) return;
      Navigator.pop(context);
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => ReceiptScreen(
            items: cart.items,
            total: cart.total,
            paymentMethod: _selectedPayment!,
            clientName: _clientController.text.isEmpty
                ? null
                : _clientController.text,
            amountReceived: int.tryParse(_amountController.text),
          ),
        ),
      );
    } catch (e) {
      setState(() => _isProcessing = false);
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur: $e')),
      );
    }
  }
}
