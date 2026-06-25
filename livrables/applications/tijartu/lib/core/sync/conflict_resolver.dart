import '../database/database_helper.dart';

class ConflictResolver {
  /// Résolution last-write-wins avec priorité propriétaire
  /// Le record avec le updated_at le plus récent gagne
  static Future<void> resolveAndStore(
    String table,
    Map<String, dynamic> remoteRecord,
  ) async {
    final db = await DatabaseHelper.instance.database;
    final id = remoteRecord['id'] as String;

    final localResults = await db.query(
      table,
      where: 'id = ?',
      whereArgs: [id],
    );

    if (localResults.isEmpty) {
      // Pas de conflit, insertion directe
      await db.insert(table, {
        ...remoteRecord,
        'synced': 1,
      });
      return;
    }

    final localRecord = localResults.first;
    final localUpdatedAt = localRecord['updated_at'] as int? ?? 0;
    final remoteUpdatedAt = remoteRecord['updated_at'] as int? ?? 0;

    if (remoteUpdatedAt > localUpdatedAt) {
      // Remote est plus récent, on écrase
      await db.update(
        table,
        {...remoteRecord, 'synced': 1},
        where: 'id = ?',
        whereArgs: [id],
      );
    }
    // Si local est plus récent, on garde le local (il sera push au prochain sync)
  }
}
