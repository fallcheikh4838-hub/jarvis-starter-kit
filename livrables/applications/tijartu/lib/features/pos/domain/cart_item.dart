import '../../products/domain/entities/product.dart';

class CartItem {
  final Product product;
  final int quantity;
  final int unitPrice;

  const CartItem({
    required this.product,
    required this.quantity,
    required this.unitPrice,
  });

  int get subtotal => unitPrice * quantity;

  CartItem copyWith({int? quantity, int? unitPrice}) {
    return CartItem(
      product: product,
      quantity: quantity ?? this.quantity,
      unitPrice: unitPrice ?? this.unitPrice,
    );
  }
}
