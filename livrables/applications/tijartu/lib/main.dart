import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'app.dart';
import 'core/database/database_helper.dart';
import 'core/notifications/notification_service.dart';
import 'core/sync/supabase_config.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // SQLite FFI pour Windows/Linux
  if (Platform.isWindows || Platform.isLinux) {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  }

  // Initialiser la base locale
  await DatabaseHelper.instance.database;

  // Initialiser Supabase (optionnel, fonctionne sans)
  try {
    const url = String.fromEnvironment('SUPABASE_URL', defaultValue: '');
    const key = String.fromEnvironment('SUPABASE_ANON_KEY', defaultValue: '');
    if (url.isNotEmpty && key.isNotEmpty) {
      await SupabaseConfig.initialize(url: url, anonKey: key);
    }
  } catch (_) {
    // L'app fonctionne offline sans Supabase
  }

  // Notifications locales
  await NotificationService.instance.initialize();

  runApp(
    const ProviderScope(
      child: TijartuApp(),
    ),
  );
}
