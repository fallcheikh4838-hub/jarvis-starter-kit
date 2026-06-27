import 'package:drift/drift.dart';

@DataClassName('SyncQueueEntry')
class SyncQueueItems extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get targetTable => text().named('table_name')();
  TextColumn get recordId => text().named('record_id')();
  TextColumn get operation => text()();
  TextColumn get payload => text()();
  IntColumn get priority => integer().withDefault(const Constant(0))();
  IntColumn get createdAt => integer().named('created_at')();
  IntColumn get attempts => integer().withDefault(const Constant(0))();
  IntColumn get maxAttempts => integer().named('max_attempts').withDefault(const Constant(10))();
  IntColumn get nextRetryAt => integer().named('next_retry_at').nullable()();
  TextColumn get lastError => text().named('last_error').nullable()();
  TextColumn get status => text().withDefault(const Constant('pending'))();

  @override
  String get tableName => 'sync_queue';
}
