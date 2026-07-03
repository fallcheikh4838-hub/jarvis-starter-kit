class CurrencyUtils {
  CurrencyUtils._();

  static String formatRaw(int amount) {
    final str = amount.toString();
    final buffer = StringBuffer();
    int count = 0;
    for (int i = str.length - 1; i >= 0; i--) {
      if (count > 0 && count % 3 == 0 && str[i] != '-') {
        buffer.write(' ');
      }
      buffer.write(str[i]);
      count++;
    }
    return buffer.toString().split('').reversed.join();
  }

  static String format(int amount) {
    return '${formatRaw(amount)} MRU';
  }

  static int? parse(String value) {
    final cleaned = value.replaceAll(RegExp(r'[^0-9-]'), '');
    return int.tryParse(cleaned);
  }
}
