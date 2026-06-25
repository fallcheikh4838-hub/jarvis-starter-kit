import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_sizes.dart';
import '../../../core/l10n/app_localizations.dart';
import '../data/client_repository.dart';

class ClientFormDialog extends ConsumerStatefulWidget {
  const ClientFormDialog({super.key});

  @override
  ConsumerState<ClientFormDialog> createState() => _ClientFormDialogState();
}

class _ClientFormDialogState extends ConsumerState<ClientFormDialog> {
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return AlertDialog(
      title: Text(l10n.add),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          TextField(
            controller: _nameController,
            decoration: InputDecoration(
              labelText: l10n.clientName,
              prefixIcon: const Icon(Icons.person),
            ),
            autofocus: true,
          ),
          const SizedBox(height: AppSizes.md),
          TextField(
            controller: _phoneController,
            decoration: InputDecoration(
              labelText: l10n.phone,
              prefixIcon: const Icon(Icons.phone),
            ),
            keyboardType: TextInputType.phone,
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: Text(l10n.cancel),
        ),
        FilledButton(
          onPressed: _save,
          child: Text(l10n.save),
        ),
      ],
    );
  }

  Future<void> _save() async {
    if (_nameController.text.isEmpty) return;

    final repo = ref.read(clientRepositoryProvider);
    await repo.create(
      name: _nameController.text,
      phone: _phoneController.text.isEmpty ? null : _phoneController.text,
    );

    if (mounted) Navigator.pop(context, true);
  }
}
