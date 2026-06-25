import 'package:sqflite/sqflite.dart';

class MigrationV1 {
  static Future<void> up(Database db) async {
    await db.execute('''
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        pin_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        is_active INTEGER DEFAULT 1,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      )
    ''');

    await db.execute('''
      CREATE TABLE products (
        id TEXT PRIMARY KEY,
        name_fr TEXT NOT NULL,
        name_ar TEXT,
        barcode TEXT,
        buy_price INTEGER NOT NULL,
        sell_price INTEGER NOT NULL,
        min_sell_price INTEGER NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        low_stock_threshold INTEGER DEFAULT 5,
        category TEXT,
        image_path TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0,
        deleted INTEGER DEFAULT 0
      )
    ''');

    await db.execute('''
      CREATE TABLE clients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT,
        total_debt INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      )
    ''');

    await db.execute('''
      CREATE TABLE sales (
        id TEXT PRIMARY KEY,
        employee_id TEXT NOT NULL,
        client_id TEXT,
        total INTEGER NOT NULL,
        discount INTEGER DEFAULT 0,
        payment_type TEXT NOT NULL,
        is_credit INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (employee_id) REFERENCES users(id),
        FOREIGN KEY (client_id) REFERENCES clients(id)
      )
    ''');

    await db.execute('''
      CREATE TABLE sale_items (
        id TEXT PRIMARY KEY,
        sale_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price INTEGER NOT NULL,
        FOREIGN KEY (sale_id) REFERENCES sales(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    ''');

    await db.execute('''
      CREATE TABLE credit_payments (
        id TEXT PRIMARY KEY,
        client_id TEXT NOT NULL,
        sale_id TEXT,
        amount INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (client_id) REFERENCES clients(id),
        FOREIGN KEY (sale_id) REFERENCES sales(id)
      )
    ''');

    await db.execute('''
      CREATE TABLE sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_name TEXT NOT NULL,
        record_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        attempts INTEGER DEFAULT 0,
        last_error TEXT
      )
    ''');

    // Index pour la performance sur appareils bas de gamme
    await db.execute(
        'CREATE INDEX idx_products_barcode ON products(barcode)');
    await db.execute(
        'CREATE INDEX idx_products_name_fr ON products(name_fr)');
    await db.execute(
        'CREATE INDEX idx_sales_employee ON sales(employee_id)');
    await db.execute(
        'CREATE INDEX idx_sales_client ON sales(client_id)');
    await db.execute(
        'CREATE INDEX idx_sales_created ON sales(created_at)');
    await db.execute(
        'CREATE INDEX idx_sale_items_sale ON sale_items(sale_id)');
    await db.execute(
        'CREATE INDEX idx_credit_payments_client ON credit_payments(client_id)');
    await db.execute(
        'CREATE INDEX idx_sync_queue_table ON sync_queue(table_name, record_id)');
  }
}
