class CreditPayment {
  final String id;
  final String clientId;
  final String? saleId;
  final int amount;
  final int createdAt;
  final bool synced;

  const CreditPayment({
    required this.id,
    required this.clientId,
    this.saleId,
    required this.amount,
    required this.createdAt,
    this.synced = false,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'client_id': clientId,
        'sale_id': saleId,
        'amount': amount,
        'created_at': createdAt,
        'synced': synced ? 1 : 0,
      };

  factory CreditPayment.fromMap(Map<String, dynamic> map) => CreditPayment(
        id: map['id'] as String,
        clientId: map['client_id'] as String,
        saleId: map['sale_id'] as String?,
        amount: map['amount'] as int,
        createdAt: map['created_at'] as int,
        synced: (map['synced'] as int? ?? 0) == 1,
      );
}
