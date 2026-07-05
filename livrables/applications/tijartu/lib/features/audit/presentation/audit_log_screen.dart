import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/auth/session_provider.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/database/app_database.dart';

class AuditLogScreen extends ConsumerWidget {
  const AuditLogScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final db = ref.watch(databaseProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          _buildHeader(context),
          Expanded(
            child: StreamBuilder<List<AuditLogData>>(
              stream: db.saleDao.watchAuditLog(limit: 200),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const Center(child: CircularProgressIndicator());
                }
                final logs = snapshot.data ?? [];
                if (logs.isEmpty) {
                  return const Center(
                    child: Text(
                      'Aucune activité enregistrée',
                      style: TextStyle(
                        fontSize: 14,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  );
                }
                return ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: logs.length,
                  itemBuilder: (context, index) => _buildLogItem(logs[index]),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeader(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.only(top: 44, left: 4, right: 16, bottom: 20),
      color: Colors.black,
      child: Row(
        children: [
          IconButton(
            icon: const Icon(Icons.arrow_back, color: Colors.white, size: 20),
            onPressed: () => Navigator.of(context).pop(),
          ),
          const Text(
            'Journal d\'activité',
            style: TextStyle(
              color: Colors.white,
              fontSize: 16,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLogItem(AuditLogData log) {
    final date = DateTime.fromMillisecondsSinceEpoch(log.createdAt);
    final timeStr =
        '${date.day}/${date.month}/${date.year} ${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(10),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0A000000),
            blurRadius: 4,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 34,
            height: 34,
            decoration: BoxDecoration(
              color: _actionColor(log.action).withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(
              _actionIcon(log.action),
              size: 16,
              color: _actionColor(log.action),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _actionLabel(log.action, log.entityType),
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                if (log.details != null) ...[
                  const SizedBox(height: 3),
                  Text(
                    log.details!,
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textSecondary,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
                const SizedBox(height: 4),
                Text(
                  timeStr,
                  style: const TextStyle(
                    fontSize: 11,
                    color: AppColors.textMuted,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Color _actionColor(String action) {
    switch (action.toLowerCase()) {
      case 'sale_created':
        return AppColors.success;
      case 'product_created':
      case 'product_updated':
        return AppColors.info;
      case 'client_created':
        return const Color(0xFF9C27B0);
      case 'credit_payment':
        return AppColors.warning;
      case 'stock_adjustment':
        return const Color(0xFF795548);
      default:
        return AppColors.textSecondary;
    }
  }

  IconData _actionIcon(String action) {
    switch (action.toLowerCase()) {
      case 'sale_created':
        return Icons.receipt_rounded;
      case 'product_created':
      case 'product_updated':
        return Icons.inventory_2_rounded;
      case 'client_created':
        return Icons.person_add_rounded;
      case 'credit_payment':
        return Icons.payments_rounded;
      case 'stock_adjustment':
        return Icons.sync_alt_rounded;
      default:
        return Icons.history_rounded;
    }
  }

  String _actionLabel(String action, String entityType) {
    switch (action.toLowerCase()) {
      case 'sale_created':
        return 'Nouvelle vente';
      case 'product_created':
        return 'Produit ajouté';
      case 'product_updated':
        return 'Produit modifié';
      case 'client_created':
        return 'Client ajouté';
      case 'credit_payment':
        return 'Paiement de crédit';
      case 'stock_adjustment':
        return 'Ajustement de stock';
      default:
        return '$action ($entityType)';
    }
  }
}
