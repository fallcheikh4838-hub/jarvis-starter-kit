import 'package:drift/drift.dart';

class Products extends Table {
  TextColumn get id => text()();
  TextColumn get nameFr => text().named('name_fr')();
  TextColumn get nameAr => text().named('name_ar').nullable()();
  TextColumn get barcode => text().nullable()();
  IntColumn get buyPrice => integer().named('buy_price')();
  IntColumn get sellPrice => integer().named('sell_price')();
  IntColumn get minSellPrice => integer().named('min_sell_price')();
  IntColumn get quantity => integer().withDefault(const Constant(0))();
  IntColumn get lowStockThreshold => integer().named('low_stock_threshold').withDefault(const Constant(5))();
  TextColumn get category => text().nullable()();
  TextColumn get unit => text().withDefault(const Constant('piece'))();
  TextColumn get imagePath => text().named('image_path').nullable()();
  IntColumn get createdAt => integer().named('created_at')();
  IntColumn get updatedAt => integer().named('updated_at')();
  IntColumn get synced => integer().withDefault(const Constant(0))();
  IntColumn get deleted => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};
}
