import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../data/auth_repository.dart';
import '../domain/user.dart';

final authRepositoryProvider = Provider((ref) => AuthRepository());

final currentUserProvider = StateProvider<AppUser?>((ref) => null);

final isOwnerProvider = Provider<bool>((ref) {
  final user = ref.watch(currentUserProvider);
  return user?.isOwner ?? false;
});
