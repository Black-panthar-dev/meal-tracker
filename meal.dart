class Meal {
  final String id;
  final String name;
  final String type;
  final double calories;
  final double protein;
  final double carbs;
  final double fat;
  final String notes;
  final DateTime date;

  Meal({
    required this.id,
    required this.name,
    required this.type,
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
    this.notes = '',
    required this.date,
  });

  factory Meal.fromJson(Map<String, dynamic> json) {
    return Meal(
      id: json['id'] ?? DateTime.now().millisecondsSinceEpoch.toString(),
      name: json['name'] ?? '',
      type: json['type'] ?? 'breakfast',
      calories: double.tryParse(json['calories'].toString()) ?? 0.0,
      protein: double.tryParse(json['protein'].toString()) ?? 0.0,
      carbs: double.tryParse(json['carbs'].toString()) ?? 0.0,
      fat: double.tryParse(json['fat'].toString()) ?? 0.0,
      notes: json['notes'] ?? '',
      date: json['date'] != null ? DateTime.parse(json['date']) : DateTime.now(),
    );
  }
}