import 'package:drift/drift.dart';

class Users extends Table {
  TextColumn get id => text()();
  TextColumn get name => text()();
  TextColumn get pinHash => text().named('pin_hash')();
  TextColumn get salt => text()();
  TextColumn get role => text()();
  IntColumn get isActive => integer().named('is_active').withDefault(const Constant(1))();
  IntColumn get createdAt => integer().named('created_at')();
  IntColumn get updatedAt => integer().named('updated_at')();
  IntColumn get synced => integer().withDefault(const Constant(0))();
  IntColumn get deleted => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};
}
