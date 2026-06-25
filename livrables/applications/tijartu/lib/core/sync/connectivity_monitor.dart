import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

enum ConnectionStatus { online, offline }

final connectivityProvider =
    StateNotifierProvider<ConnectivityMonitor, ConnectionStatus>((ref) {
  return ConnectivityMonitor();
});

class ConnectivityMonitor extends StateNotifier<ConnectionStatus> {
  StreamSubscription? _subscription;

  ConnectivityMonitor() : super(ConnectionStatus.offline) {
    _init();
  }

  void _init() {
    _checkCurrent();
    _subscription = Connectivity().onConnectivityChanged.listen((results) {
      final hasConnection = results.any(
        (r) => r != ConnectivityResult.none,
      );
      state = hasConnection ? ConnectionStatus.online : ConnectionStatus.offline;
    });
  }

  Future<void> _checkCurrent() async {
    final results = await Connectivity().checkConnectivity();
    final hasConnection = results.any(
      (r) => r != ConnectivityResult.none,
    );
    state = hasConnection ? ConnectionStatus.online : ConnectionStatus.offline;
  }

  bool get isOnline => state == ConnectionStatus.online;

  @override
  void dispose() {
    _subscription?.cancel();
    super.dispose();
  }
}
