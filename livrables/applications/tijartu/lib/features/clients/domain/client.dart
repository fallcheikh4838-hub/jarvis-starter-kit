class Client {
  final String id;
  final String name;
  final String? phone;
  final int totalDebt;
  final int createdAt;
  final int updatedAt;
  final bool synced;

  const Client({
    required this.id,
    required this.name,
    this.phone,
    this.totalDebt = 0,
    required this.createdAt,
    required this.updatedAt,
    this.synced = false,
  });

  bool get hasDebt => totalDebt > 0;

  Client copyWith({
    String? name,
    String? phone,
    int? totalDebt,
    int? updatedAt,
    bool? synced,
  }) {
    return Client(
      id: id,
      name: name ?? this.name,
      phone: phone ?? this.phone,
      totalDebt: totalDebt ?? this.totalDebt,
      createdAt: createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      synced: synced ?? this.synced,
    );
  }

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'phone': phone,
        'total_debt': totalDebt,
        'created_at': createdAt,
        'updated_at': updatedAt,
        'synced': synced ? 1 : 0,
      };

  factory Client.fromMap(Map<String, dynamic> map) => Client(
        id: map['id'] as String,
        name: map['name'] as String,
        phone: map['phone'] as String?,
        totalDebt: map['total_debt'] as int? ?? 0,
        createdAt: map['created_at'] as int,
        updatedAt: map['updated_at'] as int,
        synced: (map['synced'] as int? ?? 0) == 1,
      );
}
