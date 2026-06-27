import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:drift/drift.dart' hide Column;
import 'package:uuid/uuid.dart';
import '../../../core/auth/auth_service.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/database/app_database.dart';

class SetupScreen extends ConsumerStatefulWidget {
  const SetupScreen({super.key});

  @override
  ConsumerState<SetupScreen> createState() => _SetupScreenState();
}

class _SetupScreenState extends ConsumerState<SetupScreen> {
  String _pin = '';
  String _confirmPin = '';
  bool _isConfirming = false;
  String? _error;
  final _nameController = TextEditingController(text: 'Propriétaire');

  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  void _onDigit(String digit) {
    if (_isConfirming) {
      if (_confirmPin.length >= 6) return;
      setState(() {
        _confirmPin += digit;
        _error = null;
      });
      if (_confirmPin.length == _pin.length) {
        _validateAndCreate();
      }
    } else {
      if (_pin.length >= 6) return;
      setState(() {
        _pin += digit;
        _error = null;
      });
    }
  }

  void _onBackspace() {
    if (_isConfirming) {
      if (_confirmPin.isEmpty) return;
      setState(() => _confirmPin = _confirmPin.substring(0, _confirmPin.length - 1));
    } else {
      if (_pin.isEmpty) return;
      setState(() => _pin = _pin.substring(0, _pin.length - 1));
    }
  }

  void _confirmStep() {
    if (_pin.length < 4) {
      setState(() => _error = 'Le PIN doit contenir au moins 4 chiffres');
      return;
    }
    setState(() => _isConfirming = true);
  }

  Future<void> _validateAndCreate() async {
    if (_pin != _confirmPin) {
      setState(() {
        _error = 'Les PINs ne correspondent pas';
        _confirmPin = '';
      });
      return;
    }

    final salt = AuthService.generateSalt();
    final hash = AuthService.hashPin(_pin, salt);
    final now = DateTime.now().millisecondsSinceEpoch;
    final id = const Uuid().v4();

    final db = ref.read(databaseProvider);
    await db.userDao.insertUser(UsersCompanion(
      id: Value(id),
      name: Value(_nameController.text.trim()),
      pinHash: Value(hash),
      salt: Value(salt),
      role: const Value('owner'),
      isActive: const Value(1),
      createdAt: Value(now),
      updatedAt: Value(now),
    ));

    final user = await db.userDao.getUserById(id);
    if (user != null) {
      await ref.read(sessionProvider.notifier).login(user);
      if (mounted) context.go('/pos');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
              const Icon(Icons.store, size: 64, color: Colors.green),
              const SizedBox(height: 16),
              Text(
                'Bienvenue sur Tijartu',
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
              ),
              const SizedBox(height: 8),
              Text(
                _isConfirming
                    ? 'Confirmez votre PIN'
                    : 'Créez votre PIN propriétaire',
                style: Theme.of(context).textTheme.bodyLarge,
              ),
              const SizedBox(height: 24),
              if (!_isConfirming)
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 40),
                  child: TextField(
                    controller: _nameController,
                    decoration: const InputDecoration(
                      labelText: 'Votre nom',
                      prefixIcon: Icon(Icons.person),
                    ),
                    textAlign: TextAlign.center,
                  ),
                ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(6, (i) {
                  final currentPin = _isConfirming ? _confirmPin : _pin;
                  return Container(
                    margin: const EdgeInsets.symmetric(horizontal: 8),
                    width: 16,
                    height: 16,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: i < currentPin.length
                          ? Theme.of(context).colorScheme.primary
                          : Colors.grey.shade300,
                    ),
                  );
                }),
              ),
              if (_error != null) ...[
                const SizedBox(height: 16),
                Text(_error!, style: const TextStyle(color: Colors.red)),
              ],
              const SizedBox(height: 16),
              if (!_isConfirming && _pin.length >= 4)
                ElevatedButton(
                  onPressed: _confirmStep,
                  child: const Text('Suivant'),
                ),
              const SizedBox(height: 16),
              _buildNumpad(),
            ],
          ),
        ),
        ),
      ),
    );
  }

  Widget _buildNumpad() {
    return Column(
      children: [
        for (final row in [
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
          ['', '0', '⌫'],
        ])
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: row.map((key) {
                if (key.isEmpty) return const SizedBox(width: 72);
                return Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  child: SizedBox(
                    width: 64,
                    height: 64,
                    child: ElevatedButton(
                      onPressed: key == '⌫' ? _onBackspace : () => _onDigit(key),
                      style: ElevatedButton.styleFrom(
                        shape: const CircleBorder(),
                        backgroundColor: key == '⌫'
                            ? Colors.grey.shade200
                            : Colors.white,
                        foregroundColor: Colors.black87,
                        elevation: 1,
                      ),
                      child: Text(key, style: const TextStyle(fontSize: 22)),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
      ],
    );
  }
}
