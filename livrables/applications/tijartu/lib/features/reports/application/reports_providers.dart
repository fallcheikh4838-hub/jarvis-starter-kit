import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/auth/session_provider.dart';

enum ReportPeriod { today, week, month }

final reportPeriodProvider = StateProvider<ReportPeriod>((ref) => ReportPeriod.today);

class ReportStats {
  final int revenue;
  final int profit;
  final int saleCount;
  final int averageBasket;
  final int creditGiven;
  final int creditCollected;
  final int itemsSold;
  final List<DailyStat> dailyBreakdown;
  final List<CategoryStat> categoryBreakdown;
  final List<PaymentStat> paymentBreakdown;

  const ReportStats({
    required this.revenue,
    required this.profit,
    required this.saleCount,
    required this.averageBasket,
    required this.creditGiven,
    required this.creditCollected,
    required this.itemsSold,
    required this.dailyBreakdown,
    required this.categoryBreakdown,
    required this.paymentBreakdown,
  });
}

class DailyStat {
  final String label;
  final int revenue;
  final int saleCount;

  const DailyStat({
    required this.label,
    required this.revenue,
    required this.saleCount,
  });
}

class CategoryStat {
  final String name;
  final int revenue;
  final int quantity;

  const CategoryStat({
    required this.name,
    required this.revenue,
    required this.quantity,
  });
}

class PaymentStat {
  final String type;
  final int count;
  final int total;

  const PaymentStat({
    required this.type,
    required this.count,
    required this.total,
  });
}

final reportStatsProvider = FutureProvider<ReportStats>((ref) async {
  final db = ref.watch(databaseProvider);
  final period = ref.watch(reportPeriodProvider);

  final now = DateTime.now();
  late int startMs;

  switch (period) {
    case ReportPeriod.today:
      startMs = DateTime(now.year, now.month, now.day).millisecondsSinceEpoch;
      break;
    case ReportPeriod.week:
      startMs = DateTime(now.year, now.month, now.day)
          .subtract(const Duration(days: 7))
          .millisecondsSinceEpoch;
      break;
    case ReportPeriod.month:
      startMs = DateTime(now.year, now.month, now.day)
          .subtract(const Duration(days: 30))
          .millisecondsSinceEpoch;
      break;
  }

  final endMs = now.millisecondsSinceEpoch;
  final sales = await db.saleDao.getSalesByDateRange(startMs, endMs);

  int revenue = 0;
  int profit = 0;
  int itemsSold = 0;
  int creditGiven = 0;

  final Map<String, _DayAccum> dayMap = {};
  final Map<String, _CatAccum> catMap = {};
  final Map<String, _PayAccum> payMap = {};

  for (final sale in sales) {
    revenue += sale.total;

    if (sale.isCredit == 1) {
      creditGiven += sale.total;
    }

    final date = DateTime.fromMillisecondsSinceEpoch(sale.createdAt);
    final dayKey = '${date.day}/${date.month}';
    dayMap.putIfAbsent(dayKey, () => _DayAccum(label: dayKey));
    dayMap[dayKey]!.revenue += sale.total;
    dayMap[dayKey]!.saleCount += 1;

    payMap.putIfAbsent(sale.paymentType, () => _PayAccum(type: sale.paymentType));
    payMap[sale.paymentType]!.count += 1;
    payMap[sale.paymentType]!.total += sale.total;

    final items = await db.saleDao.getSaleItems(sale.id);
    for (final item in items) {
      profit += (item.unitPrice - item.buyPrice) * item.quantity;
      itemsSold += item.quantity;

      final catName = item.productName;
      catMap.putIfAbsent(catName, () => _CatAccum(name: catName));
      catMap[catName]!.revenue += item.unitPrice * item.quantity;
      catMap[catName]!.quantity += item.quantity;
    }
  }

  final payments = await db.clientDao.getCreditPaymentsByDateRange(startMs, endMs);
  int creditCollected = 0;
  for (final payment in payments) {
    creditCollected += payment.amount;
  }

  final dailyBreakdown = dayMap.values
      .map((d) => DailyStat(label: d.label, revenue: d.revenue, saleCount: d.saleCount))
      .toList();

  final categoryBreakdown = catMap.values.toList()
    ..sort((a, b) => b.revenue.compareTo(a.revenue));
  final topCategories = categoryBreakdown
      .take(8)
      .map((c) => CategoryStat(name: c.name, revenue: c.revenue, quantity: c.quantity))
      .toList();

  final paymentBreakdown = payMap.values
      .map((p) => PaymentStat(type: p.type, count: p.count, total: p.total))
      .toList()
    ..sort((a, b) => b.total.compareTo(a.total));

  return ReportStats(
    revenue: revenue,
    profit: profit,
    saleCount: sales.length,
    averageBasket: sales.isEmpty ? 0 : revenue ~/ sales.length,
    creditGiven: creditGiven,
    creditCollected: creditCollected,
    itemsSold: itemsSold,
    dailyBreakdown: dailyBreakdown,
    categoryBreakdown: topCategories,
    paymentBreakdown: paymentBreakdown,
  );
});

class _DayAccum {
  final String label;
  int revenue = 0;
  int saleCount = 0;
  _DayAccum({required this.label});
}

class _CatAccum {
  final String name;
  int revenue = 0;
  int quantity = 0;
  _CatAccum({required this.name});
}

class _PayAccum {
  final String type;
  int count = 0;
  int total = 0;
  _PayAccum({required this.type});
}
