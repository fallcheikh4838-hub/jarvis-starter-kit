import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:drift/drift.dart' hide Column;
import 'package:uuid/uuid.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';
import '../../../core/utils/validators.dart';
import '../application/product_providers.dart';

class ProductFormScreen extends ConsumerStatefulWidget {
  final String? productId;

  const ProductFormScreen({super.key, this.productId});

  @override
  ConsumerState<ProductFormScreen> createState() => _ProductFormScreenState();
}

class _ProductFormScreenState extends ConsumerState<ProductFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameFrController = TextEditingController();
  final _nameArController = TextEditingController();
  final _barcodeController = TextEditingController();
  final _buyPriceController = TextEditingController();
  final _sellPriceController = TextEditingController();
  final _minSellPriceController = TextEditingController();
  final _quantityController = TextEditingController();
  final _categoryController = TextEditingController();
  String _unit = 'piece';
  bool _loading = false;

  bool get _isEditing => widget.productId != null;

  @override
  void initState() {
    super.initState();
    if (_isEditing) {
      _loadProduct();
    }
  }

  Future<void> _loadProduct() async {
    final db = ref.read(databaseProvider);
    final product = await db.productDao.getProductById(widget.productId!);
    if (product != null && mounted) {
      setState(() {
        _nameFrController.text = product.nameFr;
        _nameArController.text = product.nameAr ?? '';
        _barcodeController.text = product.barcode ?? '';
        _buyPriceController.text = product.buyPrice.toString();
        _sellPriceController.text = product.sellPrice.toString();
        _minSellPriceController.text = product.minSellPrice.toString();
        _quantityController.text = product.quantity.toString();
        _categoryController.text = product.category ?? '';
        _unit = product.unit;
      });
    }
  }

  @override
  void dispose() {
    _nameFrController.dispose();
    _nameArController.dispose();
    _barcodeController.dispose();
    _buyPriceController.dispose();
    _sellPriceController.dispose();
    _minSellPriceController.dispose();
    _quantityController.dispose();
    _categoryController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _loading = true);

    final now = DateTime.now().millisecondsSinceEpoch;
    final db = ref.read(databaseProvider);

    final companion = ProductsCompanion(
      id: Value(_isEditing ? widget.productId! : const Uuid().v4()),
      nameFr: Value(_nameFrController.text.trim()),
      nameAr: Value(_nameArController.text.trim().isEmpty
          ? null
          : _nameArController.text.trim()),
      barcode: Value(_barcodeController.text.trim().isEmpty
          ? null
          : _barcodeController.text.trim()),
      buyPrice: Value(int.parse(_buyPriceController.text.trim())),
      sellPrice: Value(int.parse(_sellPriceController.text.trim())),
      minSellPrice: Value(int.parse(_minSellPriceController.text.trim())),
      quantity: Value(int.parse(_quantityController.text.trim())),
      category: Value(_categoryController.text.trim().isEmpty
          ? null
          : _categoryController.text.trim()),
      unit: Value(_unit),
      createdAt: Value(_isEditing ? 0 : now),
      updatedAt: Value(now),
      synced: const Value(0),
    );

    if (_isEditing) {
      await db.productDao.updateProduct(companion);
    } else {
      await db.productDao.insertProduct(companion);
    }

    ref.invalidate(allProductsProvider);

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(_isEditing ? 'Produit mis à jour' : 'Produit ajouté'),
        ),
      );
      context.go('/products');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_isEditing ? 'Modifier produit' : 'Nouveau produit'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.go('/products'),
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    TextFormField(
                      controller: _nameFrController,
                      decoration: const InputDecoration(
                        labelText: 'Nom du produit *',
                        prefixIcon: Icon(Icons.label),
                      ),
                      validator: (v) => Validators.required(v, 'Le nom'),
                      textInputAction: TextInputAction.next,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _nameArController,
                      decoration: const InputDecoration(
                        labelText: 'Nom en arabe',
                        prefixIcon: Icon(Icons.translate),
                      ),
                      textDirection: TextDirection.rtl,
                      textInputAction: TextInputAction.next,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _barcodeController,
                      decoration: const InputDecoration(
                        labelText: 'Code-barres',
                        prefixIcon: Icon(Icons.qr_code),
                      ),
                      textInputAction: TextInputAction.next,
                    ),
                    const SizedBox(height: 16),
                    const Text('Prix',
                        style: TextStyle(
                            fontSize: 16, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _buyPriceController,
                            decoration: const InputDecoration(
                              labelText: 'Achat *',
                              suffixText: 'MRU',
                            ),
                            keyboardType: TextInputType.number,
                            validator: (v) =>
                                Validators.strictlyPositive(v, 'Prix achat'),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextFormField(
                            controller: _sellPriceController,
                            decoration: const InputDecoration(
                              labelText: 'Vente *',
                              suffixText: 'MRU',
                            ),
                            keyboardType: TextInputType.number,
                            validator: (v) =>
                                Validators.strictlyPositive(v, 'Prix vente'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _minSellPriceController,
                      decoration: const InputDecoration(
                        labelText: 'Prix minimum de vente *',
                        suffixText: 'MRU',
                        helperText:
                            'L\'employé ne peut pas vendre en dessous',
                      ),
                      keyboardType: TextInputType.number,
                      validator: (v) =>
                          Validators.strictlyPositive(v, 'Prix minimum'),
                    ),
                    const SizedBox(height: 16),
                    const Text('Stock',
                        style: TextStyle(
                            fontSize: 16, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _quantityController,
                            decoration: const InputDecoration(
                              labelText: 'Quantité *',
                            ),
                            keyboardType: TextInputType.number,
                            validator: (v) =>
                                Validators.positiveNumber(v, 'Quantité'),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            initialValue: _unit,
                            decoration: const InputDecoration(
                              labelText: 'Unité',
                            ),
                            items: const [
                              DropdownMenuItem(
                                  value: 'piece', child: Text('Pièce')),
                              DropdownMenuItem(
                                  value: 'kg', child: Text('Kg')),
                              DropdownMenuItem(
                                  value: 'litre', child: Text('Litre')),
                              DropdownMenuItem(
                                  value: 'carton', child: Text('Carton')),
                            ],
                            onChanged: (v) {
                              if (v != null) setState(() => _unit = v);
                            },
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _categoryController,
                      decoration: const InputDecoration(
                        labelText: 'Catégorie',
                        prefixIcon: Icon(Icons.category),
                      ),
                      textInputAction: TextInputAction.done,
                    ),
                    const SizedBox(height: 32),
                    ElevatedButton(
                      onPressed: _save,
                      child: Text(_isEditing ? 'Mettre à jour' : 'Ajouter'),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}
