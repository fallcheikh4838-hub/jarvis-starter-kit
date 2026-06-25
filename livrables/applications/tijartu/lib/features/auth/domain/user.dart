enum UserRole { owner, employee }

class AppUser {
  final String id;
  final String name;
  final String pinHash;
  final UserRole role;
  final bool isActive;
  final int createdAt;
  final int updatedAt;
  final bool synced;

  const AppUser({
    required this.id,
    required this.name,
    required this.pinHash,
    required this.role,
    this.isActive = true,
    required this.createdAt,
    required this.updatedAt,
    this.synced = false,
  });

  bool get isOwner => role == UserRole.owner;
  bool get isEmployee => role == UserRole.employee;

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'pin_hash': pinHash,
        'role': role.name,
        'is_active': isActive ? 1 : 0,
        'created_at': createdAt,
        'updated_at': updatedAt,
        'synced': synced ? 1 : 0,
      };

  factory AppUser.fromMap(Map<String, dynamic> map) => AppUser(
        id: map['id'] as String,
        name: map['name'] as String,
        pinHash: map['pin_hash'] as String,
        role: UserRole.values.firstWhere(
          (r) => r.name == map['role'],
          orElse: () => UserRole.employee,
        ),
        isActive: (map['is_active'] as int? ?? 1) == 1,
        createdAt: map['created_at'] as int,
        updatedAt: map['updated_at'] as int,
        synced: (map['synced'] as int? ?? 0) == 1,
      );
}
