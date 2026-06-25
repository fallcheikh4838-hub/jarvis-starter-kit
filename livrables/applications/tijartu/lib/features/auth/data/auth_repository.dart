import 'dart:convert';
import 'dart:typed_data';
import 'package:uuid/uuid.dart';
import '../../../core/database/database_helper.dart';
import '../../../core/database/tables.dart';
import '../domain/user.dart';

class AuthRepository {
  final _uuid = const Uuid();

  String _hashPin(String pin) {
    // Hash simple pour le MVP (SHA-256 via dart:convert n'est pas dispo sans crypto)
    // En production, utiliser package:crypto
    final bytes = utf8.encode(pin + 'tijartu_salt');
    var hash = 0;
    for (final b in bytes) {
      hash = ((hash << 5) - hash) + b;
      hash = hash & 0xFFFFFFFF;
    }
    return hash.toRadixString(16);
  }

  Future<AppUser?> authenticate(String pin) async {
    final db = await DatabaseHelper.instance.database;
    final hash = _hashPin(pin);

    final results = await db.query(
      Tables.users,
      where: 'pin_hash = ? AND is_active = 1',
      whereArgs: [hash],
    );

    if (results.isEmpty) return null;
    return AppUser.fromMap(results.first);
  }

  Future<AppUser> createUser({
    required String name,
    required String pin,
    required UserRole role,
  }) async {
    final db = await DatabaseHelper.instance.database;
    final now = DateTime.now().millisecondsSinceEpoch;

    final user = AppUser(
      id: _uuid.v4(),
      name: name,
      pinHash: _hashPin(pin),
      role: role,
      createdAt: now,
      updatedAt: now,
    );

    await db.insert(Tables.users, user.toMap());
    return user;
  }

  Future<bool> hasUsers() async {
    final db = await DatabaseHelper.instance.database;
    final result = await db.rawQuery(
      'SELECT COUNT(*) as count FROM ${Tables.users}',
    );
    return ((result.first['count'] as int?) ?? 0) > 0;
  }

  Future<void> ensureDefaultUsers() async {
    if (await hasUsers()) return;

    await createUser(
      name: 'Propriétaire',
      pin: '1234',
      role: UserRole.owner,
    );
    await createUser(
      name: 'Employé',
      pin: '0000',
      role: UserRole.employee,
    );
  }

  Future<List<AppUser>> getAllUsers() async {
    final db = await DatabaseHelper.instance.database;
    final results = await db.query(Tables.users, orderBy: 'role ASC');
    return results.map((r) => AppUser.fromMap(r)).toList();
  }

  Future<void> changePin(String userId, String newPin) async {
    final db = await DatabaseHelper.instance.database;
    await db.update(
      Tables.users,
      {
        'pin_hash': _hashPin(newPin),
        'updated_at': DateTime.now().millisecondsSinceEpoch,
        'synced': 0,
      },
      where: 'id = ?',
      whereArgs: [userId],
    );
  }

  Future<void> deactivateUser(String userId) async {
    final db = await DatabaseHelper.instance.database;
    await db.update(
      Tables.users,
      {
        'is_active': 0,
        'updated_at': DateTime.now().millisecondsSinceEpoch,
      },
      where: 'id = ?',
      whereArgs: [userId],
    );
  }
}
