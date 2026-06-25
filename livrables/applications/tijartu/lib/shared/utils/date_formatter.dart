import 'package:intl/intl.dart';

class DateFormatter {
  static String formatDate(int timestampMs) {
    final date = DateTime.fromMillisecondsSinceEpoch(timestampMs);
    return DateFormat('dd/MM/yyyy').format(date);
  }

  static String formatDateTime(int timestampMs) {
    final date = DateTime.fromMillisecondsSinceEpoch(timestampMs);
    return DateFormat('dd/MM/yyyy HH:mm').format(date);
  }

  static String formatTime(int timestampMs) {
    final date = DateTime.fromMillisecondsSinceEpoch(timestampMs);
    return DateFormat('HH:mm').format(date);
  }

  static String relative(int timestampMs) {
    final date = DateTime.fromMillisecondsSinceEpoch(timestampMs);
    final now = DateTime.now();
    final diff = now.difference(date);

    if (diff.inMinutes < 1) return 'maintenant';
    if (diff.inHours < 1) return 'il y a ${diff.inMinutes} min';
    if (diff.inDays < 1) return 'il y a ${diff.inHours}h';
    if (diff.inDays < 7) return 'il y a ${diff.inDays}j';
    return formatDate(timestampMs);
  }

  static int nowMs() => DateTime.now().millisecondsSinceEpoch;
}
