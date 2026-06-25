import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_sizes.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/utils/currency_formatter.dart';
import '../data/client_repository.dart';
import '../domain/client.dart';
import 'client_detail_screen.dart';
import 'client_form_dialog.dart';

final clientRepositoryProvider = Provider((ref) => ClientRepository());

final clientsProvider = FutureProvider<List<Client>>((ref) {
  return ref.watch(clientRepositoryProvider).getAll();
});

final totalDebtProvider = FutureProvider<int>((ref) {
  return ref.watch(clientRepositoryProvider).getTotalDebtAllClients();
});

class ClientsScreen extends ConsumerWidget {
  const ClientsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final clientsAsync = ref.watch(clientsProvider);
    final totalDebtAsync = ref.watch(totalDebtProvider);

    return Scaffold(
      body: Column(
        children: [
          // En-tête dette totale
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(AppSizes.md),
            color: AppColors.creditRed.withOpacity(0.05),
            child: Row(
              children: [
                const Icon(Icons.account_balance_wallet,
                    color: AppColors.creditRed),
                const SizedBox(width: AppSizes.sm),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l10n.totalDebt,
                      style: const TextStyle(
                        fontSize: AppSizes.textSm,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    totalDebtAsync.when(
                      data: (value) => Text(
                        CurrencyFormatter.format(value),
                        style: const TextStyle(
                          fontSize: AppSizes.textXl,
                          fontWeight: FontWeight.bold,
                          color: AppColors.creditRed,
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
          // Liste clients
          Expanded(
            child: clientsAsync.when(
              data: (clients) {
                if (clients.isEmpty) {
                  return Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.people_outline,
                            size: 64, color: Colors.grey.shade300),
                        const SizedBox(height: AppSizes.md),
                        Text(l10n.clients),
                      ],
                    ),
                  );
                }
                return ListView.builder(
                  itemCount: clients.length,
                  padding: const EdgeInsets.all(AppSizes.md),
                  itemBuilder: (context, index) {
                    final client = clients[index];
                    return Card(
                      margin: const EdgeInsets.only(bottom: AppSizes.sm),
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: client.hasDebt
                              ? AppColors.creditRed.withOpacity(0.1)
                              : AppColors.success.withOpacity(0.1),
                          child: Icon(
                            Icons.person,
                            color: client.hasDebt
                                ? AppColors.creditRed
                                : AppColors.success,
                          ),
                        ),
                        title: Text(
                          client.name,
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                        subtitle: client.phone != null
                            ? Text(client.phone!)
                            : null,
                        trailing: client.hasDebt
                            ? Text(
                                CurrencyFormatter.format(client.totalDebt),
                                style: const TextStyle(
                                  color: AppColors.creditRed,
                                  fontWeight: FontWeight.bold,
                                ),
                              )
                            : const Icon(Icons.check_circle,
                                color: AppColors.success),
                        onTap: () => Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) =>
                                ClientDetailScreen(clientId: client.id),
                          ),
                        ),
                      ),
                    );
                  },
                );
              },
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Erreur: $e')),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _addClient(context, ref),
        icon: const Icon(Icons.person_add),
        label: Text(l10n.add),
      ),
    );
  }

  void _addClient(BuildContext context, WidgetRef ref) async {
    final result = await showDialog<bool>(
      context: context,
      builder: (_) => const ClientFormDialog(),
    );
    if (result == true) {
      ref.invalidate(clientsProvider);
      ref.invalidate(totalDebtProvider);
    }
  }
}
