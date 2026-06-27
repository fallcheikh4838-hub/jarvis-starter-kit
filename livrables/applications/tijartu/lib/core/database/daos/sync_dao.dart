import 'package:drift/drift.dart';
import '../app_database.dart';
import '../tables/sync_queue_table.dart';

part 'sync_dao.g.dart';

@DriftAccessor(tables: [SyncQueueItems])
class SyncDao extends DatabaseAccessor<AppDatabase> with _$SyncDaoMixin {
  SyncDao(super.db);

  Future<List<SyncQueueEntry>> getPendingItems({int limit = 50}) {
    return (select(syncQueueItems)
          ..where((q) => q.status.equals('pending'))
          ..orderBy([
            (q) => OrderingTerm.desc(q.priority),
            (q) => OrderingTerm.asc(q.createdAt),
          ])
          ..limit(limit))
        .get();
  }

  Future<int> getPendingCount() async {
    final count = countAll();
    final query = selectOnly(syncQueueItems)
      ..addColumns([count])
      ..where(syncQueueItems.status.equals('pending'));
    final result = await query.getSingle();
    return result.read(count) ?? 0;
  }

  Future<void> enqueue(SyncQueueItemsCompanion entry) {
    return into(syncQueueItems).insert(entry);
  }

  Future<void> markCompleted(int id) {
    return (delete(syncQueueItems)..where((q) => q.id.equals(id))).go();
  }

  Future<void> markFailed(int id, String error, int nextRetryAt) {
    return (update(syncQueueItems)..where((q) => q.id.equals(id))).write(
      SyncQueueItemsCompanion(
        attempts: const Value(0), // Will be incremented in raw SQL
        lastError: Value(error),
        nextRetryAt: Value(nextRetryAt),
        status: const Value('pending'),
      ),
    );
  }

  Future<void> incrementAttempts(int id, String error, int nextRetryAt) {
    return customStatement(
      'UPDATE sync_queue SET attempts = attempts + 1, last_error = ?, next_retry_at = ?, status = CASE WHEN attempts + 1 >= max_attempts THEN \'dead\' ELSE \'pending\' END WHERE id = ?',
      [error, nextRetryAt, id],
    );
  }

  Future<void> clearCompleted() {
    return (delete(syncQueueItems)..where((q) => q.status.equals('completed'))).go();
  }

  Future<List<SyncQueueEntry>> getDeadLetters() {
    return (select(syncQueueItems)
          ..where((q) => q.status.equals('dead'))
          ..orderBy([(q) => OrderingTerm.desc(q.createdAt)]))
        .get();
  }
}
