import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/currency.dart';
import '../application/cart_provider.dart';

class ReceiptScreen extends StatelessWidget {
  final List<CartItem> items;
  final int total;
  final String paymentMethod;
  final String? clientName;
  final int? amountReceived;

  const ReceiptScreen({
    super.key,
    required this.items,
    required this.total,
    required this.paymentMethod,
    this.clientName,
    this.amountReceived,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            Expanded(child: _buildTicket()),
            _buildActionButtons(context),
          ],
        ),
      ),
    );
  }

  Widget _buildTicket() {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        boxShadow: const [
          BoxShadow(color: Color(0x0A000000), blurRadius: 6, offset: Offset(0, 2)),
        ],
      ),
      child: SingleChildScrollView(
        child: Column(
          children: [
            _buildHeader(),
            const SizedBox(height: 16),
            _buildItemsTable(),
            _buildSeparator(),
            _buildTotal(),
            const SizedBox(height: 12),
            _buildPaymentInfo(),
            if (clientName != null) ...[
              const SizedBox(height: 8),
              _buildClientInfo(),
            ],
            const SizedBox(height: 16),
            _buildFooter(),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      children: [
        const Text(
          'BOUTIQUE TIJARTI',
          style: TextStyle(
            fontFamily: 'monospace',
            fontSize: 16,
            fontWeight: FontWeight.w800,
            letterSpacing: 1,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          'Nouakchott, Mauritanie',
          style: TextStyle(
            fontFamily: 'monospace',
            fontSize: 11,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 8),
        Text(
          DateTime.now().toString().substring(0, 16),
          style: TextStyle(
            fontFamily: 'monospace',
            fontSize: 11,
            color: AppColors.textSecondary,
          ),
        ),
        Text(
          'N° VNT-${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}',
          style: const TextStyle(
            fontFamily: 'monospace',
            fontSize: 11,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: 12),
        _buildSeparator(),
      ],
    );
  }

  Widget _buildItemsTable() {
    return Column(
      children: [
        Row(
          children: [
            Expanded(
              flex: 4,
              child: Text('Article',
                  style: _headerStyle()),
            ),
            Expanded(
              child: Text('Qté', style: _headerStyle(), textAlign: TextAlign.right),
            ),
            Expanded(
              flex: 2,
              child: Text('Prix', style: _headerStyle(), textAlign: TextAlign.right),
            ),
            Expanded(
              flex: 2,
              child: Text('Total', style: _headerStyle(), textAlign: TextAlign.right),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Container(height: 1, color: AppColors.border),
        const SizedBox(height: 8),
        ...items.map((item) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  Expanded(
                    flex: 4,
                    child: Text(item.name,
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 12)),
                  ),
                  Expanded(
                    child: Text('${item.quantity}',
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 12),
                        textAlign: TextAlign.right),
                  ),
                  Expanded(
                    flex: 2,
                    child: Text('${item.price}',
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 12),
                        textAlign: TextAlign.right),
                  ),
                  Expanded(
                    flex: 2,
                    child: Text('${item.subtotal}',
                        style: const TextStyle(
                            fontFamily: 'monospace',
                            fontSize: 12,
                            fontWeight: FontWeight.w700),
                        textAlign: TextAlign.right),
                  ),
                ],
              ),
            )),
      ],
    );
  }

  Widget _buildSeparator() {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Row(
        children: List.generate(
          30,
          (_) => Expanded(
            child: Container(
              height: 2,
              margin: const EdgeInsets.symmetric(horizontal: 1),
              color: AppColors.border,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTotal() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        const Text(
          'TOTAL',
          style: TextStyle(
            fontFamily: 'monospace',
            fontSize: 16,
            fontWeight: FontWeight.w800,
          ),
        ),
        Text(
          '${CurrencyUtils.formatRaw(total)} MRU',
          style: const TextStyle(
            fontFamily: 'monospace',
            fontSize: 16,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }

  Widget _buildPaymentInfo() {
    final method = switch (paymentMethod) {
      'cash' => 'Cash',
      'credit' => 'Crédit',
      'masrivi' => 'Masrivi',
      'bankily' => 'Bankily',
      _ => paymentMethod,
    };

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Paiement : $method',
          style: const TextStyle(
            fontFamily: 'monospace',
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
        ),
        if (paymentMethod == 'cash' && amountReceived != null) ...[
          const SizedBox(height: 4),
          Text(
            'Reçu : ${CurrencyUtils.formatRaw(amountReceived!)} MRU | Rendu : ${CurrencyUtils.formatRaw((amountReceived! - total).clamp(0, 999999))} MRU',
            style: TextStyle(
              fontFamily: 'monospace',
              fontSize: 12,
              color: AppColors.textSecondary,
            ),
          ),
        ],
        if (paymentMethod == 'credit')
          Container(
            margin: const EdgeInsets.only(top: 12),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: AppColors.danger,
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Center(
              child: Text(
                'À CRÉDIT',
                style: TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                  letterSpacing: 1,
                ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildClientInfo() {
    return Container(
      padding: const EdgeInsets.only(top: 8),
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Text(
        'Client : $clientName',
        style: TextStyle(
          fontFamily: 'monospace',
          fontSize: 12,
          color: AppColors.textSecondary,
        ),
      ),
    );
  }

  Widget _buildFooter() {
    return Column(
      children: [
        _buildSeparator(),
        Text(
          'Merci pour votre achat !',
          style: TextStyle(
            fontFamily: 'monospace',
            fontSize: 11,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          'TIJARTI - Gestion de boutique',
          style: TextStyle(
            fontFamily: 'monospace',
            fontSize: 11,
            color: AppColors.textSecondary,
          ),
        ),
      ],
    );
  }

  Widget _buildActionButtons(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      child: Row(
        children: [
          Expanded(
            child: GestureDetector(
              onTap: () => Navigator.pop(context),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 16),
                decoration: BoxDecoration(
                  border: Border(right: BorderSide(color: AppColors.border)),
                ),
                child: const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text('✕ ', style: TextStyle(fontSize: 16)),
                    Text(
                      'Fermer',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800),
                    ),
                  ],
                ),
              ),
            ),
          ),
          Expanded(
            child: GestureDetector(
              onTap: () => _shareWhatsApp(context),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 16),
                color: AppColors.primary,
                child: const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text('📤 ',
                        style: TextStyle(fontSize: 16, color: Colors.white)),
                    Text(
                      'WhatsApp',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  TextStyle _headerStyle() {
    return TextStyle(
      fontFamily: 'monospace',
      fontSize: 10,
      fontWeight: FontWeight.w700,
      color: AppColors.textSecondary,
      letterSpacing: 0.5,
    );
  }

  Future<void> _shareWhatsApp(BuildContext context) async {
    final buffer = StringBuffer();
    buffer.writeln('*BOUTIQUE TIJARTI*');
    buffer.writeln('Nouakchott, Mauritanie');
    buffer.writeln('---');
    for (final item in items) {
      buffer.writeln('${item.name} x${item.quantity} = ${CurrencyUtils.formatRaw(item.subtotal)} MRU');
    }
    buffer.writeln('---');
    buffer.writeln('*TOTAL: ${CurrencyUtils.formatRaw(total)} MRU*');

    final method = switch (paymentMethod) {
      'cash' => 'Cash',
      'credit' => 'Crédit',
      'masrivi' => 'Masrivi',
      'bankily' => 'Bankily',
      _ => paymentMethod,
    };
    buffer.writeln('Paiement: $method');
    if (clientName != null) buffer.writeln('Client: $clientName');
    buffer.writeln('Merci pour votre achat !');

    final text = Uri.encodeComponent(buffer.toString());
    final url = Uri.parse('https://wa.me/?text=$text');

    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    } else if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Impossible d\'ouvrir WhatsApp')),
      );
    }
  }
}
