import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_sizes.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/utils/currency_formatter.dart';
import '../../../shared/utils/date_formatter.dart';
import '../data/client_repository.dart';
import '../domain/client.dart';
import '../../credit/domain/credit_payment.dart';
import 'clients_screen.dart';

class ClientDetailScreen extends ConsumerStatefulWidget {
  final String clientId;

  const ClientDetailScreen({super.key, required this.clientId});

  @override
  ConsumerState<ClientDetailScreen> createState() => _ClientDetailScreenState();
}

class _ClientDetailScreenState extends ConsumerState<ClientDetailScreen> {
  Client? _client;
  List<CreditPayment> _payments = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final repo = ref.read(clientRepositoryProvider);
    final client = await repo.getById(widget.clientId);
    final payments = await repo.getPaymentHistory(widget.clientId);
    setState(() {
      _client = client;
      _payments = payments;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    if (_loading) {
      return Scaffold(
        appBar: AppBar(),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    if (_client == null) {
      return Scaffold(
        appBar: AppBar(),
        body: const Center(child: Text('Client introuvable')),
      );
    }

    final client = _client!;

    return Scaffold(
      appBar: AppBar(
        title: Text(client.name),
      ),
      body: Column(
        children: [
          // En-tête dette
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(AppSizes.lg),
            color: client.hasDebt
                ? AppColors.creditRed.withOpacity(0.05)
                : AppColors.success.withOpacity(0.05),
            child: Column(
              children: [
                Text(
                  l10n.totalDebt,
                  style: const TextStyle(color: AppColors.textSecondary),
                ),
                const SizedBox(height: 4),
                Text(
                  CurrencyFormatter.format(client.totalDebt),
                  style: TextStyle(
                    fontSize: AppSizes.textDisplay,
                    fontWeight: FontWeight.bold,
                    color: client.hasDebt
                        ? AppColors.creditRed
                        : AppColors.success,
                  ),
                ),
                if (client.phone != null) ...[
                  const SizedBox(height: 8),
                  Text(client.phone!,
                      style: const TextStyle(color: AppColors.textSecondary)),
                ],
              ],
            ),
          ),
          // Bouton remboursement
          if (client.hasDebt)
            Padding(
              padding: const EdgeInsets.all(AppSizes.md),
              child: FilledButton.icon(
                onPressed: () => _showPaymentDialog(context),
                icon: const Icon(Icons.payments),
                label: Text(l10n.repayment),
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.success,
                ),
              ),
            ),
          // Historique
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: AppSizes.md),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text(
                l10n.creditHistory,
                style: const TextStyle(
                  fontSize: AppSizes.textLg,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
          Expanded(
            child: _payments.isEmpty
                ? Center(
                    child: Text(
                      'Aucun remboursement',
                      style: TextStyle(color: Colors.grey.shade400),
                    ),
                  )
                : ListView.builder(
                    itemCount: _payments.length,
                    padding: const EdgeInsets.all(AppSizes.md),
                    itemBuilder: (context, index) {
                      final payment = _payments[index];
                      return ListTile(
                        leading: const CircleAvatar(
                          backgroundColor: Color(0xFFE8F5E9),
                          child: Icon(Icons.arrow_downward,
                              color: AppColors.success),
                        ),
                        title: Text(
                          CurrencyFormatter.format(payment.amount),
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            color: AppColors.success,
                          ),
                        ),
                        subtitle: Text(
                          DateFormatter.formatDateTime(payment.createdAt),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  void _showPaymentDialog(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final controller = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.repayment),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Dette actuelle: ${CurrencyFormatter.format(_client!.totalDebt)}',
              style: const TextStyle(color: AppColors.textSecondary),
            ),
            const SizedBox(height: AppSizes.md),
            TextField(
              controller: controller,
              decoration: InputDecoration(
                labelText: 'Montant (${l10n.mru})',
                prefixIcon: const Icon(Icons.payments),
              ),
              keyboardType: TextInputType.number,
              inputFormatters: [FilteringTextInputFormatter.digitsOnly],
              autofocus: true,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(l10n.cancel),
          ),
          // Paiement total
          TextButton(
            onPressed: () {
              Navigator.pop(ctx);
              _processPayment(_client!.totalDebt);
            },
            child: Text(l10n.fullPayment),
          ),
          // Paiement partiel
          FilledButton(
            onPressed: () {
              final amount = CurrencyFormatter.parseMru(controller.text);
              if (amount <= 0) return;
              Navigator.pop(ctx);
              _processPayment(amount);
            },
            child: Text(l10n.confirm),
          ),
        ],
      ),
    );
  }

  Future<void> _processPayment(int amount) async {
    final repo = ref.read(clientRepositoryProvider);
    await repo.recordPayment(
      clientId: widget.clientId,
      amount: amount,
    );
    ref.invalidate(clientsProvider);
    ref.invalidate(totalDebtProvider);
    _load();
  }
}
