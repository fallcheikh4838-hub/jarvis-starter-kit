import 'dart:io';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._();
  static NotificationService get instance => _instance;
  NotificationService._();

  final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();

  Future<void> initialize() async {
    const androidSettings =
        AndroidInitializationSettings('@mipmap/ic_launcher');
    const initSettings = InitializationSettings(android: androidSettings);
    await _plugin.initialize(initSettings);
  }

  Future<void> showSaleNotification({
    required String employeeName,
    required int amount,
    required String paymentType,
  }) async {
    final amountMru = amount ~/ 100;
    final typeLabel = _paymentTypeLabel(paymentType);

    await _plugin.show(
      DateTime.now().millisecondsSinceEpoch ~/ 1000,
      'Nouvelle vente',
      '$employeeName a vendu $amountMru MRU ($typeLabel)',
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'sales_channel',
          'Ventes',
          channelDescription: 'Notifications de ventes',
          importance: Importance.high,
          priority: Priority.high,
        ),
      ),
    );
  }

  Future<void> showLowStockNotification({
    required String productName,
    required int quantity,
  }) async {
    await _plugin.show(
      DateTime.now().millisecondsSinceEpoch ~/ 1000 + 1,
      'Stock faible',
      '$productName : seulement $quantity restant(s)',
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'stock_channel',
          'Stock',
          channelDescription: 'Alertes de stock',
          importance: Importance.defaultImportance,
          priority: Priority.defaultPriority,
        ),
      ),
    );
  }

  Future<void> showCreditAlertNotification({
    required String clientName,
    required int debtAmount,
  }) async {
    final debtMru = debtAmount ~/ 100;
    await _plugin.show(
      DateTime.now().millisecondsSinceEpoch ~/ 1000 + 2,
      'Alerte crédit',
      '$clientName doit $debtMru MRU',
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'credit_channel',
          'Crédits',
          channelDescription: 'Alertes de crédit',
          importance: Importance.high,
          priority: Priority.high,
        ),
      ),
    );
  }

  /// Écouter les ventes en temps réel via Supabase Realtime
  /// Le propriétaire reçoit une notification à chaque vente
  void listenToSales() {
    try {
      Supabase.instance.client
          .from('sales')
          .stream(primaryKey: ['id']).listen((data) {
        if (data.isNotEmpty) {
          final latest = data.last;
          showSaleNotification(
            employeeName: latest['employee_id'] ?? 'Employé',
            amount: latest['total'] ?? 0,
            paymentType: latest['payment_type'] ?? 'cash',
          );
        }
      });
    } catch (_) {
      // Pas de connexion, on ignore silencieusement
    }
  }

  String _paymentTypeLabel(String type) {
    switch (type) {
      case 'cash':
        return 'Espèces';
      case 'credit':
        return 'Crédit';
      case 'masrivi':
        return 'Masrivi';
      case 'bankily':
        return 'Bankily';
      default:
        return type;
    }
  }
}
