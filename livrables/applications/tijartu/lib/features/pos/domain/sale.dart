class Sale {
  final String id;
  final String employeeId;
  final String? clientId;
  final int total;
  final int discount;
  final String paymentType;
  final bool isCredit;
  final int createdAt;
  final bool synced;

  const Sale({
    required this.id,
    required this.employeeId,
    this.clientId,
    required this.total,
    this.discount = 0,
    required this.paymentType,
    this.isCredit = false,
    required this.createdAt,
    this.synced = false,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'employee_id': employeeId,
        'client_id': clientId,
        'total': total,
        'discount': discount,
        'payment_type': paymentType,
        'is_credit': isCredit ? 1 : 0,
        'created_at': createdAt,
        'synced': synced ? 1 : 0,
      };

  factory Sale.fromMap(Map<String, dynamic> map) => Sale(
        id: map['id'] as String,
        employeeId: map['employee_id'] as String,
        clientId: map['client_id'] as String?,
        total: map['total'] as int,
        discount: map['discount'] as int? ?? 0,
        paymentType: map['payment_type'] as String,
        isCredit: (map['is_credit'] as int? ?? 0) == 1,
        createdAt: map['created_at'] as int,
        synced: (map['synced'] as int? ?? 0) == 1,
      );
}

class SaleItem {
  final String id;
  final String saleId;
  final String productId;
  final int quantity;
  final int unitPrice;

  const SaleItem({
    required this.id,
    required this.saleId,
    required this.productId,
    required this.quantity,
    required this.unitPrice,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'sale_id': saleId,
        'product_id': productId,
        'quantity': quantity,
        'unit_price': unitPrice,
      };

  factory SaleItem.fromMap(Map<String, dynamic> map) => SaleItem(
        id: map['id'] as String,
        saleId: map['sale_id'] as String,
        productId: map['product_id'] as String,
        quantity: map['quantity'] as int,
        unitPrice: map['unit_price'] as int,
      );
}
