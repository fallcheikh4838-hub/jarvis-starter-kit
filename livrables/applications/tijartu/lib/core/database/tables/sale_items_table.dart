import 'package:drift/drift.dart';

class SaleItems extends Table {
  TextColumn get id => text()();
  TextColumn get saleId => text().named('sale_id')();
  TextColumn get productId => text().named('product_id')();
  TextColumn get productName => text().named('product_name')();
  IntColumn get quantity => integer()();
  IntColumn get unitPrice => integer().named('unit_price')();
  IntColumn get buyPrice => integer().named('buy_price')();
  IntColumn get discount => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};

  @override
  String get tableName => 'sale_items';
}
