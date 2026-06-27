import 'package:drift/drift.dart';

class StockMovements extends Table {
  TextColumn get id => text()();
  TextColumn get productId => text().named('product_id')();
  TextColumn get type => text()();
  IntColumn get quantityChange => integer().named('quantity_change')();
  IntColumn get quantityBefore => integer().named('quantity_before')();
  IntColumn get quantityAfter => integer().named('quantity_after')();
  TextColumn get referenceId => text().named('reference_id').nullable()();
  TextColumn get notes => text().nullable()();
  TextColumn get createdBy => text().named('created_by')();
  IntColumn get createdAt => integer().named('created_at')();
  IntColumn get synced => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};

  @override
  String get tableName => 'stock_movements';
}
