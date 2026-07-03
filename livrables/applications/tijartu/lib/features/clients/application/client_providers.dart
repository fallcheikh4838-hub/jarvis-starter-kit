import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';

final allClientsProvider = StreamProvider<List<Client>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.clientDao.watchAllClients();
});

final clientsWithDebtProvider = StreamProvider<List<Client>>((ref) {
  final db = ref.watch(databaseProvider);
  return db.clientDao.watchClientsWithDebt();
});

final clientByIdProvider =
    FutureProvider.family<Client?, String>((ref, id) {
  final db = ref.watch(databaseProvider);
  return db.clientDao.getClientById(id);
});

final clientPaymentsProvider =
    StreamProvider.family<List<CreditPayment>, String>((ref, clientId) {
  final db = ref.watch(databaseProvider);
  return db.clientDao.watchPaymentsByClient(clientId);
});

final clientSearchProvider = StateProvider<String>((ref) => '');

enum ClientFilter { all, withDebt, noDebt }

final clientFilterProvider = StateProvider<ClientFilter>((ref) => ClientFilter.all);

final filteredClientsProvider = Provider<AsyncValue<List<Client>>>((ref) {
  final filter = ref.watch(clientFilterProvider);
  final search = ref.watch(clientSearchProvider).toLowerCase();

  final AsyncValue<List<Client>> clientsAsync;
  switch (filter) {
    case ClientFilter.all:
      clientsAsync = ref.watch(allClientsProvider);
      break;
    case ClientFilter.withDebt:
      clientsAsync = ref.watch(clientsWithDebtProvider);
      break;
    case ClientFilter.noDebt:
      clientsAsync = ref.watch(allClientsProvider).whenData(
        (clients) => clients.where((c) => c.totalDebt == 0).toList(),
      );
      break;
  }

  if (search.isEmpty) return clientsAsync;

  return clientsAsync.whenData(
    (clients) => clients.where((c) {
      return c.name.toLowerCase().contains(search) ||
          (c.phone?.toLowerCase().contains(search) ?? false);
    }).toList(),
  );
});
