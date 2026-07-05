import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:drift/drift.dart' hide Column;
import 'package:uuid/uuid.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';
import '../../../core/theme/app_colors.dart';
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
          backgroundColor: Colors.black,
        ),
      );
      context.go('/products');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          _buildHeader(),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : SingleChildScrollView(
                    padding: const EdgeInsets.all(16),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          _buildSectionTitle('INFORMATIONS'),
                          const SizedBox(height: 12),
                          _buildInputCard(children: [
                            _buildTextField(
                              controller: _nameFrController,
                              label: 'Nom du produit',
                              icon: Icons.label_rounded,
                              required: true,
                              validator: (v) =>
                                  Validators.required(v, 'Le nom'),
                            ),
                            const Divider(height: 1, color: AppColors.border),
                            _buildTextField(
                              controller: _nameArController,
                              label: 'Nom en arabe',
                              icon: Icons.translate,
                              rtl: true,
                            ),
                            const Divider(height: 1, color: AppColors.border),
                            _buildTextField(
                              controller: _barcodeController,
                              label: 'Code-barres',
                              icon: Icons.qr_code_rounded,
                            ),
                            const Divider(height: 1, color: AppColors.border),
                            _buildTextField(
                              controller: _categoryController,
                              label: 'Catégorie',
                              icon: Icons.category_rounded,
                            ),
                          ]),
                          const SizedBox(height: 24),
                          _buildSectionTitle('PRIX'),
                          const SizedBox(height: 12),
                          _buildInputCard(children: [
                            _buildTextField(
                              controller: _buyPriceController,
                              label: 'Prix d\'achat',
                              icon: Icons.arrow_downward_rounded,
                              suffix: 'MRU',
                              required: true,
                              numeric: true,
                              validator: (v) =>
                                  Validators.strictlyPositive(v, 'Prix achat'),
                            ),
                            const Divider(height: 1, color: AppColors.border),
                            _buildTextField(
                              controller: _sellPriceController,
                              label: 'Prix de vente',
                              icon: Icons.arrow_upward_rounded,
                              suffix: 'MRU',
                              required: true,
                              numeric: true,
                              validator: (v) =>
                                  Validators.strictlyPositive(v, 'Prix vente'),
                            ),
                            const Divider(height: 1, color: AppColors.border),
                            _buildTextField(
                              controller: _minSellPriceController,
                              label: 'Prix minimum vente',
                              icon: Icons.shield_rounded,
                              suffix: 'MRU',
                              required: true,
                              numeric: true,
                              validator: (v) =>
                                  Validators.strictlyPositive(v, 'Prix min'),
                            ),
                          ]),
                          _buildMarginIndicator(),
                          const SizedBox(height: 24),
                          _buildSectionTitle('STOCK'),
                          const SizedBox(height: 12),
                          _buildInputCard(children: [
                            _buildTextField(
                              controller: _quantityController,
                              label: 'Quantité en stock',
                              icon: Icons.inventory_2_rounded,
                              required: true,
                              numeric: true,
                              validator: (v) =>
                                  Validators.positiveNumber(v, 'Quantité'),
                            ),
                            const Divider(height: 1, color: AppColors.border),
                            _buildUnitSelector(),
                          ]),
                          const SizedBox(height: 32),
                          _buildSaveButton(),
                          const SizedBox(height: 20),
                        ],
                      ),
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.only(top: 44, left: 4, right: 16, bottom: 20),
      color: Colors.black,
      child: Row(
        children: [
          IconButton(
            icon: const Icon(Icons.arrow_back, color: Colors.white),
            onPressed: () => context.go('/products'),
          ),
          Text(
            _isEditing ? 'Modifier produit' : 'Nouveau produit',
            style: const TextStyle(
              color: Colors.white,
              fontSize: 16,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: const TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w700,
        color: AppColors.textSecondary,
        letterSpacing: 0.6,
      ),
    );
  }

  Widget _buildInputCard({required List<Widget> children}) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(12),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0A000000),
            blurRadius: 6,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(children: children),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    String? suffix,
    bool required = false,
    bool numeric = false,
    bool rtl = false,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      textDirection: rtl ? TextDirection.rtl : null,
      keyboardType: numeric ? TextInputType.number : TextInputType.text,
      validator: validator,
      style: const TextStyle(
        fontSize: 15,
        fontWeight: FontWeight.w500,
        color: AppColors.textPrimary,
      ),
      decoration: InputDecoration(
        labelText: required ? '$label *' : label,
        labelStyle: const TextStyle(
          fontSize: 14,
          color: AppColors.textSecondary,
        ),
        prefixIcon: Icon(icon, size: 20, color: AppColors.textSecondary),
        suffixText: suffix,
        suffixStyle: const TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w600,
          color: AppColors.textMuted,
        ),
        border: InputBorder.none,
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      ),
    );
  }

  Widget _buildUnitSelector() {
    final units = [
      {'value': 'piece', 'label': 'Pièce'},
      {'value': 'kg', 'label': 'Kg'},
      {'value': 'litre', 'label': 'Litre'},
      {'value': 'carton', 'label': 'Carton'},
    ];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          const Icon(Icons.straighten_rounded,
              size: 20, color: AppColors.textSecondary),
          const SizedBox(width: 12),
          const Text(
            'Unité',
            style: TextStyle(fontSize: 14, color: AppColors.textSecondary),
          ),
          const Spacer(),
          ...units.map((u) => Padding(
                padding: const EdgeInsets.only(left: 6),
                child: GestureDetector(
                  onTap: () => setState(() => _unit = u['value']!),
                  child: Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: _unit == u['value']
                          ? Colors.black
                          : AppColors.background,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: _unit == u['value']
                            ? Colors.black
                            : AppColors.border,
                      ),
                    ),
                    child: Text(
                      u['label']!,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: _unit == u['value']
                            ? Colors.white
                            : AppColors.textSecondary,
                      ),
                    ),
                  ),
                ),
              )),
        ],
      ),
    );
  }

  Widget _buildMarginIndicator() {
    final buy = int.tryParse(_buyPriceController.text) ?? 0;
    final sell = int.tryParse(_sellPriceController.text) ?? 0;

    if (buy <= 0 || sell <= 0) return const SizedBox.shrink();

    final margin = sell - buy;
    final percent = ((margin / buy) * 100).round();
    final isPositive = margin > 0;

    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: isPositive ? AppColors.successLight : const Color(0xFFFFEBEE),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Icon(
              isPositive
                  ? Icons.trending_up_rounded
                  : Icons.trending_down_rounded,
              size: 18,
              color: isPositive ? AppColors.success : AppColors.danger,
            ),
            const SizedBox(width: 8),
            Text(
              'Marge: $margin MRU ($percent%)',
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: isPositive ? AppColors.success : AppColors.danger,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSaveButton() {
    return GestureDetector(
      onTap: _save,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          color: Colors.black,
          borderRadius: BorderRadius.circular(12),
          boxShadow: const [
            BoxShadow(
              color: Color(0x1A000000),
              blurRadius: 8,
              offset: Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              _isEditing ? Icons.check_rounded : Icons.add_rounded,
              color: Colors.white,
              size: 20,
            ),
            const SizedBox(width: 8),
            Text(
              _isEditing ? 'Mettre à jour' : 'Ajouter le produit',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 15,
                fontWeight: FontWeight.w700,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
