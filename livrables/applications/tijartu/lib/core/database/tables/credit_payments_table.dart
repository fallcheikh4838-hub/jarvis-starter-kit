import 'package:drift/drift.dart';

class CreditPayments extends Table {
  TextColumn get id => text()();
  TextColumn get clientId => text().named('client_id')();
  TextColumn get saleId => text().named('sale_id').nullable()();
  IntColumn get amount => integer()();
  TextColumn get paymentType => text().named('payment_type').withDefault(const Constant('cash'))();
  TextColumn get receivedBy => text().named('received_by')();
  TextColumn get notes => text().nullable()();
  IntColumn get createdAt => integer().named('created_at')();
  IntColumn get synced => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};

  @override
  String get tableName => 'credit_payments';
}
