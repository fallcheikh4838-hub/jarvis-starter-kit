import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_sizes.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../data/auth_repository.dart';
import 'auth_provider.dart';

class PinScreen extends ConsumerStatefulWidget {
  const PinScreen({super.key});

  @override
  ConsumerState<PinScreen> createState() => _PinScreenState();
}

class _PinScreenState extends ConsumerState<PinScreen> {
  String _pin = '';
  bool _error = false;
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _ensureDefaults();
  }

  Future<void> _ensureDefaults() async {
    final repo = ref.read(authRepositoryProvider);
    await repo.ensureDefaultUsers();
    setState(() => _initialized = true);
  }

  void _addDigit(String digit) {
    if (_pin.length >= 4) return;
    setState(() {
      _pin += digit;
      _error = false;
    });
    if (_pin.length == 4) {
      _validatePin();
    }
  }

  void _removeDigit() {
    if (_pin.isEmpty) return;
    setState(() {
      _pin = _pin.substring(0, _pin.length - 1);
      _error = false;
    });
  }

  Future<void> _validatePin() async {
    final repo = ref.read(authRepositoryProvider);
    final user = await repo.authenticate(_pin);

    if (user != null) {
      ref.read(currentUserProvider.notifier).state = user;
      if (mounted) context.go('/pos');
    } else {
      setState(() {
        _error = true;
        _pin = '';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    if (!_initialized) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(AppSizes.lg),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  l10n.appName,
                  style: const TextStyle(
                    fontSize: AppSizes.textDisplay,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primary,
                  ),
                ),
                const SizedBox(height: AppSizes.xxl),
                Text(
                  l10n.enterPin,
                  style: const TextStyle(
                    fontSize: AppSizes.textXl,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: AppSizes.lg),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: List.generate(4, (index) {
                    final filled = index < _pin.length;
                    return Container(
                      margin: const EdgeInsets.symmetric(horizontal: 8),
                      width: 20,
                      height: 20,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: filled
                            ? (_error ? AppColors.error : AppColors.primary)
                            : Colors.transparent,
                        border: Border.all(
                          color: _error ? AppColors.error : AppColors.primary,
                          width: 2,
                        ),
                      ),
                    );
                  }),
                ),
                if (_error) ...[
                  const SizedBox(height: AppSizes.md),
                  Text(
                    l10n.wrongPin,
                    style: const TextStyle(
                      color: AppColors.error,
                      fontSize: AppSizes.textMd,
                    ),
                  ),
                ],
                const SizedBox(height: AppSizes.xxl),
                _buildNumpad(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNumpad() {
    return SizedBox(
      width: 280,
      child: Column(
        children: [
          for (final row in [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9'],
            ['', '0', '⌫'],
          ])
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: row.map((key) {
                  if (key.isEmpty) {
                    return const SizedBox(width: 72, height: 72);
                  }
                  if (key == '⌫') {
                    return _buildKey(
                      child: const Icon(Icons.backspace_outlined, size: 24),
                      onTap: _removeDigit,
                    );
                  }
                  return _buildKey(
                    child: Text(
                      key,
                      style: const TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    onTap: () => _addDigit(key),
                  );
                }).toList(),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildKey({required Widget child, required VoidCallback onTap}) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(36),
      child: Container(
        width: 72,
        height: 72,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: Colors.grey.shade100,
        ),
        child: child,
      ),
    );
  }
}
