import 'package:flutter/material.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/constants/app_sizes.dart';

class ReportsScreen extends StatelessWidget {
  const ReportsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.bar_chart_outlined,
            size: 64,
            color: Colors.grey.shade300,
          ),
          const SizedBox(height: AppSizes.md),
          Text(
            l10n.reports,
            style: TextStyle(
              fontSize: AppSizes.textLg,
              color: Colors.grey.shade500,
            ),
          ),
        ],
      ),
    );
  }
}
