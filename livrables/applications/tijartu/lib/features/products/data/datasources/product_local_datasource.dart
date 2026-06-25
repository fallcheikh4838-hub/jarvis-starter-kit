import 'package:sqflite/sqflite.dart';
import '../../../../core/database/database_helper.dart';
import '../../../../core/database/tables.dart';
import '../../domain/entities/product.dart';

class ProductLocalDatasource {
  Future<Database> get _db => DatabaseHelper.instance.database;

  Future<List<Product>> getAll() async {
    final db = await _db;
    final results = await db.query(
      Tables.products,
      where: 'deleted = 0',
      orderBy: 'name_fr ASC',
    );
    return results.map((r) => Product.fromMap(r)).toList();
  }

  Future<Product?> getById(String id) async {
    final db = await _db;
    final results = await db.query(
      Tables.products,
      where: 'id = ? AND deleted = 0',
      whereArgs: [id],
    );
    if (results.isEmpty) return null;
    return Product.fromMap(results.first);
  }

  Future<Product?> getByBarcode(String barcode) async {
    final db = await _db;
    final results = await db.query(
      Tables.products,
      where: 'barcode = ? AND deleted = 0',
      whereArgs: [barcode],
    );
    if (results.isEmpty) return null;
    return Product.fromMap(results.first);
  }

  Future<List<Product>> search(String query) async {
    final db = await _db;
    final results = await db.query(
      Tables.products,
      where: '(name_fr LIKE ? OR name_ar LIKE ? OR barcode LIKE ?) AND deleted = 0',
      whereArgs: ['%$query%', '%$query%', '%$query%'],
      orderBy: 'name_fr ASC',
    );
    return results.map((r) => Product.fromMap(r)).toList();
  }

  Future<List<Product>> getLowStock() async {
    final db = await _db;
    final results = await db.query(
      Tables.products,
      where: 'quantity <= low_stock_threshold AND deleted = 0',
      orderBy: 'quantity ASC',
    );
    return results.map((r) => Product.fromMap(r)).toList();
  }

  Future<void> insert(Product product) async {
    final db = await _db;
    await db.insert(Tables.products, product.toMap());
  }

  Future<void> update(Product product) async {
    final db = await _db;
    await db.update(
      Tables.products,
      product.toMap(),
      where: 'id = ?',
      whereArgs: [product.id],
    );
  }

  Future<void> updateQuantity(String id, int newQuantity) async {
    final db = await _db;
    await db.update(
      Tables.products,
      {
        'quantity': newQuantity,
        'updated_at': DateTime.now().millisecondsSinceEpoch,
        'synced': 0,
      },
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<void> softDelete(String id) async {
    final db = await _db;
    await db.update(
      Tables.products,
      {
        'deleted': 1,
        'updated_at': DateTime.now().millisecondsSinceEpoch,
        'synced': 0,
      },
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<int> getTotalStockValue() async {
    final db = await _db;
    final result = await db.rawQuery(
      'SELECT SUM(buy_price * quantity) as total FROM ${Tables.products} WHERE deleted = 0',
    );
    return (result.first['total'] as int?) ?? 0;
  }

  Future<int> getProductCount() async {
    final db = await _db;
    final result = await db.rawQuery(
      'SELECT COUNT(*) as count FROM ${Tables.products} WHERE deleted = 0',
    );
    return (result.first['count'] as int?) ?? 0;
  }
}
