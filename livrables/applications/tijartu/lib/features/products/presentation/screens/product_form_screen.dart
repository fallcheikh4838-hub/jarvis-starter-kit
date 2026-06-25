import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/constants/app_sizes.dart';
import '../../../../core/constants/app_strings.dart';
import '../../../../shared/utils/currency_formatter.dart';
import '../../domain/entities/product.dart';
import '../providers/product_providers.dart';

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
  final _quantityController = TextEditingController(text: '0');
  String? _selectedCategory;
  bool _isLoading = false;

  bool get isEditing => widget.productId != null;

  @override
  void initState() {
    super.initState();
    if (isEditing) {
      _loadProduct();
    }
  }

  Future<void> _loadProduct() async {
    final repo = ref.read(productRepositoryProvider);
    final product = await repo.getById(widget.productId!);
    if (product != null) {
      _nameFrController.text = product.nameFr;
      _nameArController.text = product.nameAr ?? '';
      _barcodeController.text = product.barcode ?? '';
      _buyPriceController.text = (product.buyPrice ~/ 100).toString();
      _sellPriceController.text = (product.sellPrice ~/ 100).toString();
      _quantityController.text = product.quantity.toString();
      setState(() {
        _selectedCategory = product.category;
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
    _quantityController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Text(isEditing ? l10n.edit : l10n.add),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.go('/products'),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSizes.md),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                controller: _nameFrController,
                decoration: InputDecoration(
                  labelText: '${l10n.productName} (FR)',
                  prefixIcon: const Icon(Icons.label),
                ),
                validator: (v) => v == null || v.isEmpty ? 'Requis' : null,
                textInputAction: TextInputAction.next,
              ),
              const SizedBox(height: AppSizes.md),
              TextFormField(
                controller: _nameArController,
                decoration: InputDecoration(
                  labelText: '${l10n.productName} (AR)',
                  prefixIcon: const Icon(Icons.label_outline),
                ),
                textDirection: TextDirection.rtl,
                textInputAction: TextInputAction.next,
              ),
              const SizedBox(height: AppSizes.md),
              TextFormField(
                controller: _barcodeController,
                decoration: InputDecoration(
                  labelText: l10n.barcode,
                  prefixIcon: const Icon(Icons.qr_code),
                  suffixIcon: IconButton(
                    icon: const Icon(Icons.qr_code_scanner),
                    onPressed: () {
                      // TODO: Scanner mobile_scanner
                    },
                  ),
                ),
                textInputAction: TextInputAction.next,
              ),
              const SizedBox(height: AppSizes.lg),
              // Prix
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _buyPriceController,
                      decoration: InputDecoration(
                        labelText: l10n.buyPrice,
                        suffixText: l10n.mru,
                        prefixIcon: const Icon(Icons.arrow_downward),
                      ),
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      validator: (v) =>
                          v == null || v.isEmpty ? 'Requis' : null,
                    ),
                  ),
                  const SizedBox(width: AppSizes.md),
                  Expanded(
                    child: TextFormField(
                      controller: _sellPriceController,
                      decoration: InputDecoration(
                        labelText: l10n.sellPrice,
                        suffixText: l10n.mru,
                        prefixIcon: const Icon(Icons.arrow_upward),
                      ),
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      validator: (v) {
                        if (v == null || v.isEmpty) return 'Requis';
                        final sell = int.tryParse(v) ?? 0;
                        final buy =
                            int.tryParse(_buyPriceController.text) ?? 0;
                        if (sell < buy) return 'Inférieur au coût';
                        return null;
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSizes.md),
              // Quantité et catégorie
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _quantityController,
                      decoration: InputDecoration(
                        labelText: l10n.quantity,
                        prefixIcon: const Icon(Icons.inventory),
                      ),
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                    ),
                  ),
                  const SizedBox(width: AppSizes.md),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      value: _selectedCategory,
                      decoration: InputDecoration(
                        labelText: l10n.category,
                        prefixIcon: const Icon(Icons.category),
                      ),
                      items: AppStrings.defaultCategories
                          .map((c) => DropdownMenuItem(
                                value: c,
                                child: Text(c),
                              ))
                          .toList(),
                      onChanged: (v) =>
                          setState(() => _selectedCategory = v),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSizes.xl),
              FilledButton.icon(
                onPressed: _isLoading ? null : _saveProduct,
                icon: _isLoading
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.save),
                label: Text(l10n.save),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _saveProduct() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    final buyPrice = CurrencyFormatter.parseMru(_buyPriceController.text);
    final sellPrice = CurrencyFormatter.parseMru(_sellPriceController.text);
    final quantity = int.tryParse(_quantityController.text) ?? 0;

    try {
      if (isEditing) {
        final repo = ref.read(productRepositoryProvider);
        final existing = await repo.getById(widget.productId!);
        if (existing != null) {
          await ref.read(productsProvider.notifier).updateProduct(
                existing.copyWith(
                  nameFr: _nameFrController.text,
                  nameAr: _nameArController.text.isEmpty
                      ? null
                      : _nameArController.text,
                  barcode: _barcodeController.text.isEmpty
                      ? null
                      : _barcodeController.text,
                  buyPrice: buyPrice,
                  sellPrice: sellPrice,
                  minSellPrice: buyPrice,
                  quantity: quantity,
                  category: _selectedCategory,
                ),
              );
        }
      } else {
        await ref.read(productsProvider.notifier).addProduct(
              nameFr: _nameFrController.text,
              nameAr: _nameArController.text.isEmpty
                  ? null
                  : _nameArController.text,
              barcode: _barcodeController.text.isEmpty
                  ? null
                  : _barcodeController.text,
              buyPrice: buyPrice,
              sellPrice: sellPrice,
              minSellPrice: buyPrice,
              quantity: quantity,
              category: _selectedCategory,
            );
      }

      if (mounted) context.go('/products');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }
}
