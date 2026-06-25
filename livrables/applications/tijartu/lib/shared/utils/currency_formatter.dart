class CurrencyFormatter {
  // Les prix sont stockés en centimes (x100) pour éviter les erreurs float
  // Exemple : 1500 MRU = 150000 en base

  static String format(int amountInCents) {
    final mru = amountInCents ~/ 100;
    final cents = amountInCents % 100;
    if (cents == 0) {
      return '$mru MRU';
    }
    return '$mru.${cents.toString().padLeft(2, '0')} MRU';
  }

  static String formatSimple(int amountInCents) {
    final mru = amountInCents ~/ 100;
    return '$mru';
  }

  static int parseMru(String input) {
    final cleaned = input.replaceAll(RegExp(r'[^0-9.]'), '');
    if (cleaned.isEmpty) return 0;
    if (cleaned.contains('.')) {
      final parts = cleaned.split('.');
      final mru = int.tryParse(parts[0]) ?? 0;
      final cents = int.tryParse(parts[1].padRight(2, '0').substring(0, 2)) ?? 0;
      return mru * 100 + cents;
    }
    return (int.tryParse(cleaned) ?? 0) * 100;
  }
}
