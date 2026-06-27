import 'package:drift/drift.dart';
import '../app_database.dart';
import '../tables/users_table.dart';

part 'user_dao.g.dart';

@DriftAccessor(tables: [Users])
class UserDao extends DatabaseAccessor<AppDatabase> with _$UserDaoMixin {
  UserDao(super.db);

  Future<List<User>> getAllUsers() {
    return (select(users)
          ..where((u) => u.deleted.equals(0))
          ..orderBy([(u) => OrderingTerm.asc(u.name)]))
        .get();
  }

  Future<User?> getUserById(String id) {
    return (select(users)..where((u) => u.id.equals(id))).getSingleOrNull();
  }

  Future<List<User>> getActiveUsers() {
    return (select(users)
          ..where((u) => u.deleted.equals(0) & u.isActive.equals(1)))
        .get();
  }

  Future<User?> getUserByRole(String role) {
    return (select(users)
          ..where((u) => u.role.equals(role) & u.deleted.equals(0)))
        .getSingleOrNull();
  }

  Future<bool> hasOwner() async {
    final owner = await getUserByRole('owner');
    return owner != null;
  }

  Future<void> insertUser(UsersCompanion user) {
    return into(users).insert(user);
  }

  Future<void> updateUser(UsersCompanion user) {
    return (update(users)..where((u) => u.id.equals(user.id.value)))
        .write(user);
  }

  Future<void> softDelete(String id, int now) {
    return (update(users)..where((u) => u.id.equals(id))).write(
      UsersCompanion(
        deleted: const Value(1),
        updatedAt: Value(now),
        synced: const Value(0),
      ),
    );
  }
}
