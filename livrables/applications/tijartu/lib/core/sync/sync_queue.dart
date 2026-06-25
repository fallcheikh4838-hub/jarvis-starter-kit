import 'dart:convert';
import 'package:sqflite/sqflite.dart';
import '../database/database_helper.dart';
import '../database/tables.dart';

class SyncQueueEntry {
  final int? id;
  final String tableName;
  final String recordId;
  final String operation;
  final Map<String, dynamic> payload;
  final int createdAt;
  final int attempts;
  final String? lastError;

  SyncQueueEntry({
    this.id,
    required this.tableName,
    required this.recordId,
    required this.operation,
    required this.payload,
    required this.createdAt,
    this.attempts = 0,
    this.lastError,
  });

  Map<String, dynamic> toMap() => {
        if (id != null) 'id': id,
        'table_name': tableName,
        'record_id': recordId,
        'operation': operation,
        'payload': jsonEncode(payload),
        'created_at': createdAt,
        'attempts': attempts,
        'last_error': lastError,
      };

  factory SyncQueueEntry.fromMap(Map<String, dynamic> map) => SyncQueueEntry(
        id: map['id'] as int?,
        tableName: map['table_name'] as String,
        recordId: map['record_id'] as String,
        operation: map['operation'] as String,
        payload: jsonDecode(map['payload'] as String) as Map<String, dynamic>,
        createdAt: map['created_at'] as int,
        attempts: map['attempts'] as int? ?? 0,
        lastError: map['last_error'] as String?,
      );
}

class SyncQueue {
  Future<Database> get _db => DatabaseHelper.instance.database;

  Future<void> enqueue({
    required String tableName,
    required String recordId,
    required String operation,
    required Map<String, dynamic> payload,
  }) async {
    final db = await _db;
    await db.insert(Tables.syncQueue, {
      'table_name': tableName,
      'record_id': recordId,
      'operation': operation,
      'payload': jsonEncode(payload),
      'created_at': DateTime.now().millisecondsSinceEpoch,
      'attempts': 0,
    });
  }

  Future<List<SyncQueueEntry>> getPending({int limit = 50}) async {
    final db = await _db;
    final results = await db.query(
      Tables.syncQueue,
      where: 'attempts < 5',
      orderBy: 'created_at ASC',
      limit: limit,
    );
    return results.map((r) => SyncQueueEntry.fromMap(r)).toList();
  }

  Future<void> markDone(int id) async {
    final db = await _db;
    await db.delete(Tables.syncQueue, where: 'id = ?', whereArgs: [id]);
  }

  Future<void> markFailed(int id, String error) async {
    final db = await _db;
    await db.update(
      Tables.syncQueue,
      {
        'attempts': (await _getAttempts(id)) + 1,
        'last_error': error,
      },
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<int> _getAttempts(int id) async {
    final db = await _db;
    final result = await db.query(
      Tables.syncQueue,
      columns: ['attempts'],
      where: 'id = ?',
      whereArgs: [id],
    );
    if (result.isEmpty) return 0;
    return result.first['attempts'] as int? ?? 0;
  }

  Future<int> pendingCount() async {
    final db = await _db;
    final result = await db.rawQuery(
      'SELECT COUNT(*) as count FROM ${Tables.syncQueue} WHERE attempts < 5',
    );
    return result.first['count'] as int? ?? 0;
  }
}
