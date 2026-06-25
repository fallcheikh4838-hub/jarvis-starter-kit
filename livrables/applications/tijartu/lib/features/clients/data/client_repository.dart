import 'package:uuid/uuid.dart';
import '../../../core/database/database_helper.dart';
import '../../../core/database/tables.dart';
import '../../../core/sync/sync_queue.dart';
import '../domain/client.dart';
import '../../credit/domain/credit_payment.dart';

class ClientRepository {
  final SyncQueue _syncQueue = SyncQueue();
  final _uuid = const Uuid();

  Future<List<Client>> getAll() async {
    final db = await DatabaseHelper.instance.database;
    final results = await db.query(
      Tables.clients,
      orderBy: 'name ASC',
    );
    return results.map((r) => Client.fromMap(r)).toList();
  }

  Future<List<Client>> getWithDebt() async {
    final db = await DatabaseHelper.instance.database;
    final results = await db.query(
      Tables.clients,
      where: 'total_debt > 0',
      orderBy: 'total_debt DESC',
    );
    return results.map((r) => Client.fromMap(r)).toList();
  }

  Future<Client?> getById(String id) async {
    final db = await DatabaseHelper.instance.database;
    final results = await db.query(
      Tables.clients,
      where: 'id = ?',
      whereArgs: [id],
    );
    if (results.isEmpty) return null;
    return Client.fromMap(results.first);
  }

  Future<Client> create({
    required String name,
    String? phone,
  }) async {
    final db = await DatabaseHelper.instance.database;
    final now = DateTime.now().millisecondsSinceEpoch;

    final client = Client(
      id: _uuid.v4(),
      name: name,
      phone: phone,
      createdAt: now,
      updatedAt: now,
    );

    await db.insert(Tables.clients, client.toMap());
    await _syncQueue.enqueue(
      tableName: Tables.clients,
      recordId: client.id,
      operation: 'insert',
      payload: client.toMap(),
    );

    return client;
  }

  Future<void> update(Client client) async {
    final db = await DatabaseHelper.instance.database;
    final updated = client.copyWith(
      updatedAt: DateTime.now().millisecondsSinceEpoch,
      synced: false,
    );
    await db.update(
      Tables.clients,
      updated.toMap(),
      where: 'id = ?',
      whereArgs: [client.id],
    );
    await _syncQueue.enqueue(
      tableName: Tables.clients,
      recordId: client.id,
      operation: 'update',
      payload: updated.toMap(),
    );
  }

  Future<void> recordPayment({
    required String clientId,
    required int amount,
    String? saleId,
  }) async {
    final db = await DatabaseHelper.instance.database;
    final now = DateTime.now().millisecondsSinceEpoch;
    final paymentId = _uuid.v4();

    final payment = CreditPayment(
      id: paymentId,
      clientId: clientId,
      saleId: saleId,
      amount: amount,
      createdAt: now,
    );

    await db.transaction((txn) async {
      await txn.insert(Tables.creditPayments, payment.toMap());
      await txn.rawUpdate(
        'UPDATE ${Tables.clients} SET total_debt = total_debt - ?, updated_at = ?, synced = 0 WHERE id = ?',
        [amount, now, clientId],
      );
    });

    await _syncQueue.enqueue(
      tableName: Tables.creditPayments,
      recordId: paymentId,
      operation: 'insert',
      payload: payment.toMap(),
    );
  }

  Future<List<CreditPayment>> getPaymentHistory(String clientId) async {
    final db = await DatabaseHelper.instance.database;
    final results = await db.query(
      Tables.creditPayments,
      where: 'client_id = ?',
      whereArgs: [clientId],
      orderBy: 'created_at DESC',
    );
    return results.map((r) => CreditPayment.fromMap(r)).toList();
  }

  Future<int> getTotalDebtAllClients() async {
    final db = await DatabaseHelper.instance.database;
    final result = await db.rawQuery(
      'SELECT SUM(total_debt) as total FROM ${Tables.clients}',
    );
    return (result.first['total'] as int?) ?? 0;
  }
}
