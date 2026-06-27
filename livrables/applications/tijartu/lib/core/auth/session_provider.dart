import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../database/app_database.dart';

enum UserRole { owner, employee }

enum Permission {
  sellBelowMin,
  editProducts,
  changePrices,
  adjustStock,
  giveCredit,
  viewReports,
  viewAuditLog,
  manageUsers,
  exportData,
}

final databaseProvider = Provider<AppDatabase>((ref) {
  final db = AppDatabase();
  ref.onDispose(() => db.close());
  return db;
});

final sessionProvider = StateNotifierProvider<SessionNotifier, User?>((ref) {
  return SessionNotifier(ref);
});

final hasPermissionProvider = Provider.family<bool, Permission>((ref, permission) {
  final user = ref.watch(sessionProvider);
  if (user == null) return false;
  if (user.role == 'owner') return true;

  return switch (permission) {
    Permission.sellBelowMin => false,
    Permission.editProducts => false,
    Permission.changePrices => false,
    Permission.adjustStock => false,
    Permission.giveCredit => true,
    Permission.viewReports => false,
    Permission.viewAuditLog => false,
    Permission.manageUsers => false,
    Permission.exportData => false,
  };
});

final isOwnerProvider = Provider<bool>((ref) {
  final user = ref.watch(sessionProvider);
  return user?.role == 'owner';
});

class SessionNotifier extends StateNotifier<User?> {
  final Ref _ref;

  SessionNotifier(this._ref) : super(null);

  Future<void> login(User user) async {
    state = user;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('session_user_id', user.id);
  }

  Future<void> logout() async {
    state = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('session_user_id');
  }

  Future<void> restoreSession() async {
    final prefs = await SharedPreferences.getInstance();
    final userId = prefs.getString('session_user_id');
    if (userId != null) {
      final db = _ref.read(databaseProvider);
      final user = await db.userDao.getUserById(userId);
      if (user != null && user.isActive == 1 && user.deleted == 0) {
        state = user;
      } else {
        await prefs.remove('session_user_id');
      }
    }
  }
}
