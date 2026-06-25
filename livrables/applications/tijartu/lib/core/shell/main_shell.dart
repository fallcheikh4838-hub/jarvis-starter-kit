import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../l10n/app_localizations.dart';
import '../../features/auth/presentation/auth_provider.dart';
import '../../shared/widgets/sync_status_indicator.dart';

class MainShell extends ConsumerWidget {
  final Widget child;

  const MainShell({super.key, required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final isOwner = ref.watch(isOwnerProvider);
    final currentIndex = _calculateSelectedIndex(context, isOwner);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.appName),
        actions: [
          const SyncStatusIndicator(),
          const SizedBox(width: 8),
          // Bouton déconnexion
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () {
              ref.read(currentUserProvider.notifier).state = null;
              context.go('/pin');
            },
          ),
        ],
      ),
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: currentIndex,
        onDestinationSelected: (index) =>
            _onItemTapped(index, context, isOwner),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.point_of_sale),
            label: l10n.pos,
          ),
          if (isOwner)
            NavigationDestination(
              icon: const Icon(Icons.inventory_2),
              label: l10n.products,
            ),
          if (isOwner)
            NavigationDestination(
              icon: const Icon(Icons.people),
              label: l10n.clients,
            ),
          if (isOwner)
            NavigationDestination(
              icon: const Icon(Icons.bar_chart),
              label: l10n.reports,
            ),
        ],
      ),
    );
  }

  int _calculateSelectedIndex(BuildContext context, bool isOwner) {
    final location = GoRouterState.of(context).uri.path;
    if (location.startsWith('/pos')) return 0;
    if (!isOwner) return 0;
    if (location.startsWith('/products')) return 1;
    if (location.startsWith('/clients')) return 2;
    if (location.startsWith('/reports')) return 3;
    return 0;
  }

  void _onItemTapped(int index, BuildContext context, bool isOwner) {
    if (!isOwner) {
      context.go('/pos');
      return;
    }
    switch (index) {
      case 0:
        context.go('/pos');
      case 1:
        context.go('/products');
      case 2:
        context.go('/clients');
      case 3:
        context.go('/reports');
    }
  }
}
