import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'connectivity_monitor.dart';
import 'sync_queue.dart';
import 'conflict_resolver.dart';

enum SyncStatus { idle, syncing, error }

final syncEngineProvider =
    StateNotifierProvider<SyncEngine, SyncStatus>((ref) {
  final connectivity = ref.watch(connectivityProvider);
  return SyncEngine(connectivity);
});

class SyncEngine extends StateNotifier<SyncStatus> {
  final ConnectionStatus _connectivity;
  final SyncQueue _queue = SyncQueue();
  Timer? _timer;

  SyncEngine(this._connectivity) : super(SyncStatus.idle) {
    if (_connectivity == ConnectionStatus.online) {
      _startPeriodicSync();
    }
  }

  void _startPeriodicSync() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 30), (_) => sync());
    sync();
  }

  Future<void> sync() async {
    if (_connectivity != ConnectionStatus.online) return;
    if (state == SyncStatus.syncing) return;

    state = SyncStatus.syncing;

    try {
      final pending = await _queue.getPending();

      for (final entry in pending) {
        try {
          await _pushToRemote(entry);
          await _queue.markDone(entry.id!);
        } catch (e) {
          await _queue.markFailed(entry.id!, e.toString());
        }
      }

      state = SyncStatus.idle;
    } catch (e) {
      state = SyncStatus.error;
    }
  }

  Future<void> _pushToRemote(SyncQueueEntry entry) async {
    final supabase = Supabase.instance.client;
    final table = entry.tableName;
    final payload = entry.payload;

    switch (entry.operation) {
      case 'insert':
        await supabase.from(table).upsert(payload);
        break;
      case 'update':
        await supabase
            .from(table)
            .update(payload)
            .eq('id', entry.recordId);
        break;
      case 'delete':
        await supabase
            .from(table)
            .update({'deleted': true})
            .eq('id', entry.recordId);
        break;
    }
  }

  Future<void> pullFromRemote(String table, {DateTime? since}) async {
    if (_connectivity != ConnectionStatus.online) return;

    final supabase = Supabase.instance.client;
    var query = supabase.from(table).select();

    if (since != null) {
      query = query.gte('updated_at', since.millisecondsSinceEpoch);
    }

    final remoteData = await query;

    for (final record in remoteData) {
      await ConflictResolver.resolveAndStore(table, record);
    }
  }

  Future<int> pendingCount() => _queue.pendingCount();

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}
