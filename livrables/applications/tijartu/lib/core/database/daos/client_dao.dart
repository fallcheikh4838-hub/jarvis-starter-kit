import 'package:drift/drift.dart';
import '../app_database.dart';
import '../tables/clients_table.dart';
import '../tables/credit_payments_table.dart';

part 'client_dao.g.dart';

@DriftAccessor(tables: [Clients, CreditPayments])
class ClientDao extends DatabaseAccessor<AppDatabase> with _$ClientDaoMixin {
  ClientDao(super.db);

  Stream<List<Client>> watchAllClients() {
    return (select(clients)
          ..where((c) => c.deleted.equals(0))
          ..orderBy([(c) => OrderingTerm.asc(c.name)]))
        .watch();
  }

  Stream<List<Client>> watchClientsWithDebt() {
    return (select(clients)
          ..where((c) => c.deleted.equals(0) & c.totalDebt.isBiggerThanValue(0))
          ..orderBy([(c) => OrderingTerm.desc(c.totalDebt)]))
        .watch();
  }

  Future<Client?> getClientById(String id) {
    return (select(clients)..where((c) => c.id.equals(id))).getSingleOrNull();
  }

  Future<void> insertClient(ClientsCompanion client) {
    return into(clients).insert(client);
  }

  Future<void> updateClient(ClientsCompanion client) {
    return (update(clients)..where((c) => c.id.equals(client.id.value)))
        .write(client);
  }

  Future<void> updateDebt(String id, int newDebt, int now) {
    return (update(clients)..where((c) => c.id.equals(id))).write(
      ClientsCompanion(
        totalDebt: Value(newDebt),
        updatedAt: Value(now),
        synced: const Value(0),
      ),
    );
  }

  Future<void> insertCreditPayment(CreditPaymentsCompanion payment) {
    return into(creditPayments).insert(payment);
  }

  Stream<List<CreditPayment>> watchPaymentsByClient(String clientId) {
    return (select(creditPayments)
          ..where((p) => p.clientId.equals(clientId))
          ..orderBy([(p) => OrderingTerm.desc(p.createdAt)]))
        .watch();
  }

  Future<void> softDelete(String id, int now) {
    return (update(clients)..where((c) => c.id.equals(id))).write(
      ClientsCompanion(
        deleted: const Value(1),
        updatedAt: Value(now),
        synced: const Value(0),
      ),
    );
  }

  Future<List<CreditPayment>> getCreditPaymentsByDateRange(int from, int to) {
    return (select(creditPayments)
          ..where((p) => p.createdAt.isBetweenValues(from, to))
          ..orderBy([(p) => OrderingTerm.desc(p.createdAt)]))
        .get();
  }
}
