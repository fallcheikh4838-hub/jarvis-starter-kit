import 'package:drift/drift.dart';

class Sales extends Table {
  TextColumn get id => text()();
  IntColumn get saleNumber => integer().named('sale_number').nullable()();
  TextColumn get employeeId => text().named('employee_id')();
  TextColumn get clientId => text().named('client_id').nullable()();
  IntColumn get subtotal => integer()();
  IntColumn get discount => integer().withDefault(const Constant(0))();
  IntColumn get total => integer()();
  TextColumn get paymentType => text().named('payment_type')();
  IntColumn get cashReceived => integer().named('cash_received').nullable()();
  IntColumn get changeGiven => integer().named('change_given').nullable()();
  IntColumn get isCredit => integer().named('is_credit').withDefault(const Constant(0))();
  TextColumn get notes => text().nullable()();
  IntColumn get createdAt => integer().named('created_at')();
  IntColumn get synced => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};
}
