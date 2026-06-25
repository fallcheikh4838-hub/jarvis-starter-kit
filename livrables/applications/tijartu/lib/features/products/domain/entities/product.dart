class Product {
  final String id;
  final String nameFr;
  final String? nameAr;
  final String? barcode;
  final int buyPrice;
  final int sellPrice;
  final int minSellPrice;
  final int quantity;
  final int lowStockThreshold;
  final String? category;
  final String? imagePath;
  final int createdAt;
  final int updatedAt;
  final bool synced;
  final bool deleted;

  const Product({
    required this.id,
    required this.nameFr,
    this.nameAr,
    this.barcode,
    required this.buyPrice,
    required this.sellPrice,
    required this.minSellPrice,
    this.quantity = 0,
    this.lowStockThreshold = 5,
    this.category,
    this.imagePath,
    required this.createdAt,
    required this.updatedAt,
    this.synced = false,
    this.deleted = false,
  });

  bool get isLowStock => quantity <= lowStockThreshold && quantity > 0;
  bool get isOutOfStock => quantity <= 0;
  int get margin => sellPrice - buyPrice;
  double get marginPercent =>
      buyPrice > 0 ? (margin / buyPrice) * 100 : 0;
  int get stockValue => quantity * buyPrice;

  Product copyWith({
    String? id,
    String? nameFr,
    String? nameAr,
    String? barcode,
    int? buyPrice,
    int? sellPrice,
    int? minSellPrice,
    int? quantity,
    int? lowStockThreshold,
    String? category,
    String? imagePath,
    int? createdAt,
    int? updatedAt,
    bool? synced,
    bool? deleted,
  }) {
    return Product(
      id: id ?? this.id,
      nameFr: nameFr ?? this.nameFr,
      nameAr: nameAr ?? this.nameAr,
      barcode: barcode ?? this.barcode,
      buyPrice: buyPrice ?? this.buyPrice,
      sellPrice: sellPrice ?? this.sellPrice,
      minSellPrice: minSellPrice ?? this.minSellPrice,
      quantity: quantity ?? this.quantity,
      lowStockThreshold: lowStockThreshold ?? this.lowStockThreshold,
      category: category ?? this.category,
      imagePath: imagePath ?? this.imagePath,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      synced: synced ?? this.synced,
      deleted: deleted ?? this.deleted,
    );
  }

  Map<String, dynamic> toMap() => {
        'id': id,
        'name_fr': nameFr,
        'name_ar': nameAr,
        'barcode': barcode,
        'buy_price': buyPrice,
        'sell_price': sellPrice,
        'min_sell_price': minSellPrice,
        'quantity': quantity,
        'low_stock_threshold': lowStockThreshold,
        'category': category,
        'image_path': imagePath,
        'created_at': createdAt,
        'updated_at': updatedAt,
        'synced': synced ? 1 : 0,
        'deleted': deleted ? 1 : 0,
      };

  factory Product.fromMap(Map<String, dynamic> map) => Product(
        id: map['id'] as String,
        nameFr: map['name_fr'] as String,
        nameAr: map['name_ar'] as String?,
        barcode: map['barcode'] as String?,
        buyPrice: map['buy_price'] as int,
        sellPrice: map['sell_price'] as int,
        minSellPrice: map['min_sell_price'] as int,
        quantity: map['quantity'] as int? ?? 0,
        lowStockThreshold: map['low_stock_threshold'] as int? ?? 5,
        category: map['category'] as String?,
        imagePath: map['image_path'] as String?,
        createdAt: map['created_at'] as int,
        updatedAt: map['updated_at'] as int,
        synced: (map['synced'] as int? ?? 0) == 1,
        deleted: (map['deleted'] as int? ?? 0) == 1,
      );
}
