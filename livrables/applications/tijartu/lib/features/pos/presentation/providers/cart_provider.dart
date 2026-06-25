import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../products/domain/entities/product.dart';
import '../../domain/cart_item.dart';

final cartProvider = StateNotifierProvider<CartNotifier, List<CartItem>>((ref) {
  return CartNotifier();
});

final cartTotalProvider = Provider<int>((ref) {
  final cart = ref.watch(cartProvider);
  return cart.fold<int>(0, (sum, item) => sum + item.subtotal);
});

final cartItemCountProvider = Provider<int>((ref) {
  final cart = ref.watch(cartProvider);
  return cart.fold<int>(0, (sum, item) => sum + item.quantity);
});

class CartNotifier extends StateNotifier<List<CartItem>> {
  CartNotifier() : super([]);

  void addProduct(Product product) {
    final existingIndex =
        state.indexWhere((item) => item.product.id == product.id);

    if (existingIndex >= 0) {
      final existing = state[existingIndex];
      if (existing.quantity >= product.quantity) return;
      state = [
        ...state.sublist(0, existingIndex),
        existing.copyWith(quantity: existing.quantity + 1),
        ...state.sublist(existingIndex + 1),
      ];
    } else {
      if (product.quantity <= 0) return;
      state = [
        ...state,
        CartItem(
          product: product,
          quantity: 1,
          unitPrice: product.sellPrice,
        ),
      ];
    }
  }

  void removeProduct(String productId) {
    state = state.where((item) => item.product.id != productId).toList();
  }

  void updateQuantity(String productId, int quantity) {
    if (quantity <= 0) {
      removeProduct(productId);
      return;
    }

    state = state.map((item) {
      if (item.product.id == productId) {
        final maxQty = item.product.quantity;
        return item.copyWith(quantity: quantity > maxQty ? maxQty : quantity);
      }
      return item;
    }).toList();
  }

  void incrementQuantity(String productId) {
    state = state.map((item) {
      if (item.product.id == productId) {
        if (item.quantity >= item.product.quantity) return item;
        return item.copyWith(quantity: item.quantity + 1);
      }
      return item;
    }).toList();
  }

  void decrementQuantity(String productId) {
    state = state.map((item) {
      if (item.product.id == productId) {
        if (item.quantity <= 1) return item;
        return item.copyWith(quantity: item.quantity - 1);
      }
      return item;
    }).toList();
  }

  void clear() {
    state = [];
  }
}
