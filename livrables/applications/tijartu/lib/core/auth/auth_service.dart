import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:uuid/uuid.dart';

class AuthService {
  AuthService._();

  static String generateSalt() {
    return const Uuid().v4().substring(0, 16);
  }

  static String hashPin(String pin, String salt) {
    final bytes = utf8.encode('$salt:$pin');
    final digest = sha256.convert(bytes);
    return digest.toString();
  }

  static bool verifyPin(String pin, String storedHash, String salt) {
    final hash = hashPin(pin, salt);
    return hash == storedHash;
  }
}
