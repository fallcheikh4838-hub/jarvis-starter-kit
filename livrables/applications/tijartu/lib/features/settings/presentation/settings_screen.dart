import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';
import '../../../core/theme/app_colors.dart';

final shopNameProvider = StateProvider<String>((ref) => 'Boutique Tijarti');
final shopAddressProvider = StateProvider<String>((ref) => 'Nouakchott, Mauritanie');

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  @override
  void initState() {
    super.initState();
    _loadShopSettings();
  }

  Future<void> _loadShopSettings() async {
    final prefs = await SharedPreferences.getInstance();
    final name = prefs.getString('shop_name');
    final address = prefs.getString('shop_address');
    if (name != null) ref.read(shopNameProvider.notifier).state = name;
    if (address != null) ref.read(shopAddressProvider.notifier).state = address;
  }

  Future<void> _editTextField({
    required String title,
    required String currentValue,
    required Function(String) onSave,
  }) async {
    final controller = TextEditingController(text: currentValue);
    final result = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        content: TextField(
          controller: controller,
          autofocus: true,
          decoration: InputDecoration(
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
            contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Annuler'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, controller.text.trim()),
            child: const Text('Enregistrer', style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
    if (result != null && result.isNotEmpty) {
      onSave(result);
    }
  }

  void _showAbout() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Tijarti', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Version 1.0.0', style: TextStyle(fontSize: 14, color: AppColors.textSecondary)),
            SizedBox(height: 12),
            Text(
              'Application de gestion commerciale pour les commerçants mauritaniens.',
              style: TextStyle(fontSize: 14),
            ),
            SizedBox(height: 12),
            Text(
              'Gestion des produits, ventes, crédits clients et rapports financiers.',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Fermer'),
          ),
        ],
      ),
    );
  }

  void _showHelp() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Aide', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _helpRow(Icons.shopping_cart_rounded, 'Caisse : sélectionnez des produits et validez la vente'),
              const SizedBox(height: 10),
              _helpRow(Icons.inventory_2_rounded, 'Produits : ajoutez et gérez votre catalogue'),
              const SizedBox(height: 10),
              _helpRow(Icons.people_rounded, 'Clients : suivez les crédits et paiements'),
              const SizedBox(height: 10),
              _helpRow(Icons.bar_chart_rounded, 'Rapports : analysez vos ventes par période'),
              const SizedBox(height: 10),
              _helpRow(Icons.lock_rounded, 'PIN : protège l\'accès à votre application'),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Compris'),
          ),
        ],
      ),
    );
  }

  Widget _helpRow(IconData icon, String text) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 18, color: AppColors.textSecondary),
        const SizedBox(width: 10),
        Expanded(
          child: Text(text, style: const TextStyle(fontSize: 13, color: AppColors.textPrimary)),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(sessionProvider);
    final isOwner = ref.watch(isOwnerProvider);
    final shopName = ref.watch(shopNameProvider);
    final shopAddress = ref.watch(shopAddressProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          _buildHeader(),
          Expanded(
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                _buildProfileCard(user, isOwner),
                const SizedBox(height: 24),
                _buildSectionTitle('BOUTIQUE'),
                const SizedBox(height: 10),
                _buildSettingsCard(children: [
                  _buildSettingsItem(
                    icon: Icons.store_rounded,
                    label: 'Nom de la boutique',
                    subtitle: shopName,
                    onTap: () => _editTextField(
                      title: 'Nom de la boutique',
                      currentValue: shopName,
                      onSave: (value) async {
                        ref.read(shopNameProvider.notifier).state = value;
                        final prefs = await SharedPreferences.getInstance();
                        await prefs.setString('shop_name', value);
                      },
                    ),
                  ),
                  const Divider(height: 1, color: AppColors.border),
                  _buildSettingsItem(
                    icon: Icons.location_on_rounded,
                    label: 'Adresse',
                    subtitle: shopAddress,
                    onTap: () => _editTextField(
                      title: 'Adresse de la boutique',
                      currentValue: shopAddress,
                      onSave: (value) async {
                        ref.read(shopAddressProvider.notifier).state = value;
                        final prefs = await SharedPreferences.getInstance();
                        await prefs.setString('shop_address', value);
                      },
                    ),
                  ),
                ]),
                const SizedBox(height: 24),
                _buildSectionTitle('APPLICATION'),
                const SizedBox(height: 10),
                _buildSettingsCard(children: [
                  if (isOwner) ...[
                    _buildSettingsItem(
                      icon: Icons.history_rounded,
                      label: 'Journal d\'activité',
                      subtitle: 'Historique des actions',
                      onTap: () => context.go('/audit'),
                    ),
                    const Divider(height: 1, color: AppColors.border),
                  ],
                  _buildSettingsItem(
                    icon: Icons.language_rounded,
                    label: 'Langue',
                    subtitle: 'Français',
                    trailing: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.background,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: const Text(
                        'FR',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ),
                    onTap: () {},
                  ),
                  const Divider(height: 1, color: AppColors.border),
                  _buildSettingsItem(
                    icon: Icons.receipt_long_rounded,
                    label: 'Historique des ventes',
                    subtitle: 'Voir toutes les transactions',
                    onTap: () => context.go('/sales'),
                  ),
                ]),
                const SizedBox(height: 24),
                _buildSectionTitle('INFORMATIONS'),
                const SizedBox(height: 10),
                _buildSettingsCard(children: [
                  _buildSettingsItem(
                    icon: Icons.info_outline_rounded,
                    label: 'À propos',
                    subtitle: 'Tijarti v1.0.0',
                    onTap: _showAbout,
                  ),
                  const Divider(height: 1, color: AppColors.border),
                  _buildSettingsItem(
                    icon: Icons.help_outline_rounded,
                    label: 'Aide',
                    subtitle: 'Comment utiliser l\'application',
                    onTap: _showHelp,
                  ),
                ]),
                const SizedBox(height: 32),
                _buildLogoutButton(context, ref),
                const SizedBox(height: 40),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.only(top: 44, left: 16, right: 16, bottom: 20),
      color: Colors.black,
      child: const Text(
        'Réglages',
        style: TextStyle(
          color: Colors.white,
          fontSize: 16,
          fontWeight: FontWeight.w700,
        ),
      ),
    );
  }

  Widget _buildProfileCard(User? user, bool isOwner) {
    final name = user?.name ?? 'Utilisateur';
    final initial = name.isNotEmpty ? name[0].toUpperCase() : 'U';

    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(16),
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
      child: Row(
        children: [
          Container(
            width: 52,
            height: 52,
            decoration: BoxDecoration(
              color: Colors.black,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Center(
              child: Text(
                initial,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                ),
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 4),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: isOwner
                        ? AppColors.successLight
                        : const Color(0xFFE3F2FD),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    isOwner ? 'Propriétaire' : 'Employé',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: isOwner ? AppColors.success : AppColors.info,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const Icon(
            Icons.edit_rounded,
            color: AppColors.textMuted,
            size: 20,
          ),
        ],
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Text(
        title,
        style: const TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w700,
          color: AppColors.textSecondary,
          letterSpacing: 0.6,
        ),
      ),
    );
  }

  Widget _buildSettingsCard({required List<Widget> children}) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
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

  Widget _buildSettingsItem({
    required IconData icon,
    required String label,
    String? subtitle,
    Widget? trailing,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: AppColors.background,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(icon, size: 18, color: AppColors.textSecondary),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      subtitle,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            trailing ??
                const Icon(
                  Icons.chevron_right,
                  color: AppColors.textMuted,
                  size: 20,
                ),
          ],
        ),
      ),
    );
  }

  Widget _buildLogoutButton(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: GestureDetector(
        onTap: () async {
          await ref.read(sessionProvider.notifier).logout();
          if (context.mounted) context.go('/pin');
        },
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: BoxDecoration(
            color: const Color(0xFFFFEBEE),
            border: Border.all(color: AppColors.danger.withValues(alpha: 0.3)),
            borderRadius: BorderRadius.circular(12),
          ),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.logout_rounded, color: AppColors.danger, size: 18),
              SizedBox(width: 8),
              Text(
                'Se déconnecter',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: AppColors.danger,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
