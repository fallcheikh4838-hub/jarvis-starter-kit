import 'package:drift/drift.dart';

import 'tables/users_table.dart';
import 'tables/products_table.dart';
import 'tables/clients_table.dart';
import 'tables/sales_table.dart';
import 'tables/sale_items_table.dart';
import 'tables/credit_payments_table.dart';
import 'tables/stock_movements_table.dart';
import 'tables/audit_log_table.dart';
import 'tables/sync_queue_table.dart';
import 'daos/user_dao.dart';
import 'daos/product_dao.dart';
import 'daos/client_dao.dart';
import 'daos/sale_dao.dart';
import 'daos/sync_dao.dart';
import 'connection/connection.dart' as conn;

part 'app_database.g.dart';

@DriftDatabase(
  tables: [
    Users,
    Products,
    Clients,
    Sales,
    SaleItems,
    CreditPayments,
    StockMovements,
    AuditLog,
    SyncQueueItems,
  ],
  daos: [
    UserDao,
    ProductDao,
    ClientDao,
    SaleDao,
    SyncDao,
  ],
)
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(conn.openConnection());

  AppDatabase.forTesting(super.e);

  @override
  int get schemaVersion => 1;

  @override
  MigrationStrategy get migration {
    return MigrationStrategy(
      onCreate: (Migrator m) async {
        await m.createAll();
      },
      onUpgrade: (Migrator m, int from, int to) async {},
    );
  }
}
