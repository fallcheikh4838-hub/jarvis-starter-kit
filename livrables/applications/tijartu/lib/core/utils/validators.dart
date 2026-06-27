class Validators {
  Validators._();

  static String? required(String? value, [String? fieldName]) {
    if (value == null || value.trim().isEmpty) {
      return '${fieldName ?? "Ce champ"} est obligatoire';
    }
    return null;
  }

  static String? positiveNumber(String? value, [String? fieldName]) {
    if (value == null || value.trim().isEmpty) {
      return '${fieldName ?? "Ce champ"} est obligatoire';
    }
    final number = int.tryParse(value);
    if (number == null || number < 0) {
      return 'Entrez un nombre valide';
    }
    return null;
  }

  static String? strictlyPositive(String? value, [String? fieldName]) {
    if (value == null || value.trim().isEmpty) {
      return '${fieldName ?? "Ce champ"} est obligatoire';
    }
    final number = int.tryParse(value);
    if (number == null || number <= 0) {
      return 'Entrez un nombre supérieur à 0';
    }
    return null;
  }

  static String? phone(String? value) {
    if (value == null || value.trim().isEmpty) return null;
    final cleaned = value.replaceAll(RegExp(r'[^0-9+]'), '');
    if (cleaned.length < 8) {
      return 'Numéro trop court';
    }
    return null;
  }

  static String? pin(String? value) {
    if (value == null || value.isEmpty) {
      return 'Entrez votre PIN';
    }
    if (value.length < 4 || value.length > 6) {
      return 'Le PIN doit contenir 4 à 6 chiffres';
    }
    if (!RegExp(r'^\d+$').hasMatch(value)) {
      return 'Le PIN ne doit contenir que des chiffres';
    }
    return null;
  }
}
