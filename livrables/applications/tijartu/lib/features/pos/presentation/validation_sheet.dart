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
              'Validation de vente',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w800,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 20),
            _buildSectionLabel('RÉSUMÉ'),
            _buildSummaryCard(cart),
            const SizedBox(height: 20),
            _buildSectionLabel(_selectedPayment == 'credit' ? 'CLIENT (OBLIGATOIRE)' : 'CLIENT (OPTIONNEL)'),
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
        style: TextStyle(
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
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          _buildSummaryRow('Articles', '${cart.itemCount}'),
          const SizedBox(height: 8),
          Container(height: 1, color: AppColors.border),
          const SizedBox(height: 8),
          _buildSummaryRow('Total', '${CurrencyUtils.formatRaw(cart.total)} MRU',
              bold: true),
        ],
      ),
    );
  }

  Widget _buildSummaryRow(String label, String value, {bool bold = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label,
            style: TextStyle(
                fontSize: 14,
                fontWeight: bold ? FontWeight.w800 : FontWeight.w700)),
        Text(value,
            style: TextStyle(
                fontSize: 14,
                fontWeight: bold ? FontWeight.w800 : FontWeight.w700)),
      ],
    );
  }

  Widget _buildClientInput() {
    final clientsAsync = ref.watch(allClientsProvider);

    return clientsAsync.when(
      loading: () => const SizedBox(height: 48),
      error: (_, __) => const Text('Erreur chargement clients'),
      data: (clients) => Column(
        children: [
          TextField(
            controller: _clientController,
            onChanged: (value) => setState(() {
              if (value.isEmpty) _selectedClientId = null;
            }),
            decoration: InputDecoration(
              hintText: 'Nom ou tél...',
              hintStyle: TextStyle(color: AppColors.textSecondary, fontSize: 14),
              filled: true,
              fillColor: AppColors.surface,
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
                borderRadius: BorderRadius.circular(12),
                borderSide: BorderSide(color: AppColors.border),
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: BorderSide(color: AppColors.border),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: const BorderSide(color: AppColors.primary, width: 2),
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
                borderRadius: BorderRadius.circular(12),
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
                          title: Text(c.name, style: const TextStyle(fontSize: 13)),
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
        _buildPaymentButton('cash', '💵', 'Cash'),
        _buildPaymentButton('credit', '📝', 'Crédit'),
        _buildPaymentButton('masrivi', '📱', 'Masrivi'),
        _buildPaymentButton('bankily', '🏦', 'Bankily'),
      ],
    );
  }

  Widget _buildPaymentButton(String type, String icon, String label) {
    final isSelected = _selectedPayment == type;
    return GestureDetector(
      onTap: () => setState(() => _selectedPayment = type),
      child: Container(
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : AppColors.surface,
          border: Border.all(
            color: isSelected ? AppColors.primary : AppColors.border,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(icon, style: const TextStyle(fontSize: 20)),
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
            fontSize: 16,
            fontWeight: FontWeight.w700,
          ),
          decoration: InputDecoration(
            hintText: 'Montant',
            filled: true,
            fillColor: AppColors.surface,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: AppColors.border),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: AppColors.border),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: AppColors.primary, width: 2),
            ),
          ),
        ),
        const SizedBox(height: 12),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppColors.secondary,
            borderRadius: BorderRadius.circular(12),
            border: const Border(left: BorderSide(color: AppColors.primary, width: 4)),
          ),
          child: Text(
            'Rendu: $rendu MRU',
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
          ),
        ),
      ],
    );
  }

  Widget _buildButtons(BuildContext context, CartState cart) {
    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: _buildActionButton('Annuler', false, () {
                Navigator.pop(context);
              }),
            ),
          ],
        ),
        const SizedBox(height: 10),
        SizedBox(
          width: double.infinity,
          child: _buildActionButton(
            _isProcessing ? 'Enregistrement...' : 'Confirmer',
            true,
            _isProcessing ? null : () => _confirmSale(context, cart),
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

  Widget _buildActionButton(String label, bool isPrimary, VoidCallback? onTap) {
    return GestureDetector(
      onTap: onTap ?? () {},
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 14),
        decoration: BoxDecoration(
          color: isPrimary ? AppColors.primary : AppColors.surface,
          border: Border.all(
            color: isPrimary ? AppColors.primary : AppColors.border,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Center(
          child: Text(
            label,
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w800,
              color: isPrimary ? Colors.white : AppColors.textPrimary,
            ),
          ),
        ),
      ),
    );
  }

}
