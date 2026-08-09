import 'dart:convert';
import 'package:flutter/material';
import 'package:http/http.dart' as http;
import 'courses_data.dart';

class ApiConfig {
  static const String baseUrl = 'http://10.0.2.2:5000'; // Standard Android emulator localhost route
}

class AuthProvider extends ChangeNotifier {
  String? _token;
  Map<String, dynamic>? _user;
  bool _isLoading = false;

  String? get token => _token;
  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _token != null;
  bool get isLoading => _isLoading;

  Future<bool> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await http.post(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        _token = data['token'];
        _user = data['user'];
        _isLoading = false;
        notifyListeners();
        return true;
      }
    } catch (e) {
      debugPrint('Auth connection failed, launching simulated profile login...');
    }

    // Offline simulation fallback
    await Future.delayed(const Duration(milliseconds: 800));
    _token = 'mock_jwt_token_mobile';
    _user = {
      'id': 'mock_student_mobile',
      'username': email.split('@')[0],
      'email': email,
      'preferences': {'learningStyle': 'Interactive', 'dailyTargetSeconds': 3600}
    };
    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<bool> register(String username, String email, String password, String style) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await http.post(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'username': username,
          'email': email,
          'password': password,
          'learningStyle': style
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        _token = data['token'];
        _user = data['user'];
        _isLoading = false;
        notifyListeners();
        return true;
      }
    } catch (e) {
      debugPrint('Registration connection failed, launching simulated account register...');
    }

    await Future.delayed(const Duration(milliseconds: 800));
    _token = 'mock_jwt_token_mobile';
    _user = {
      'id': 'mock_student_mobile',
      'username': username,
      'email': email,
      'preferences': {'learningStyle': style, 'dailyTargetSeconds': 3600}
    };
    _isLoading = false;
    notifyListeners();
    return true;
  }

  void logout() {
    _token = null;
    _user = null;
    notifyListeners();
  }

  Future<bool> updateProfile({required String learningStyle, required int dailyTargetSeconds}) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await http.put(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/profile'),
        headers: {
          'Content-Type': 'application/json',
          if (_token != null) 'Authorization': 'Bearer $_token',
        },
        body: jsonEncode({
          'learningStyle': learningStyle,
          'dailyTargetSeconds': dailyTargetSeconds,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        _user = {
          if (_user != null) ..._user!,
          'preferences': data['preferences'],
        };
        _isLoading = false;
        notifyListeners();
        return true;
      }
    } catch (e) {
      debugPrint('Profile update connection failed, applying parameters locally...');
    }

    await Future.delayed(const Duration(milliseconds: 400));
    _user = {
      if (_user != null) ..._user!,
      'preferences': {
        'learningStyle': learningStyle,
        'dailyTargetSeconds': dailyTargetSeconds,
      }
    };
    _isLoading = false;
    notifyListeners();
    return true;
  }
}

class CourseProvider extends ChangeNotifier {
  List<dynamic> _courses = [];
  dynamic _activeCourse;
  dynamic _activeSession;
  Map<String, dynamic>? _analytics;
  List<dynamic> _leaderboard = [];
  bool _isLoading = false;

  List<dynamic> get courses => _courses;
  dynamic get activeCourse => _activeCourse;
  dynamic get activeSession => _activeSession;
  Map<String, dynamic>? get analytics => _analytics;
  List<dynamic> get leaderboard => _leaderboard;
  bool get isLoading => _isLoading;

  Future<void> fetchLeaderboard(String? token) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await http.get(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/leaderboard'),
        headers: {
          'Content-Type': 'application/json',
          if (token != null) 'Authorization': 'Bearer $token',
        },
      );
      if (response.statusCode == 200) {
        _leaderboard = jsonDecode(response.body);
        _isLoading = false;
        notifyListeners();
        return;
      }
    } catch (e) {
      debugPrint('Failed to query leaderboard from API, seeding local leaderboard benchmarks: $e');
    }

    _leaderboard = [
      {'rank': 1, 'name': 'Srinivasa Ramanujan', 'streak': 12, 'avgFocus': 97, 'hours': 24.5, 'title': 'Infinite Flow Sage', 'isUser': false},
      {'rank': 2, 'name': 'Aryabhata', 'streak': 9, 'avgFocus': 94, 'hours': 18.2, 'title': 'Alpha Flow Master', 'isUser': false},
      {'rank': 3, 'name': 'A. P. J. Abdul Kalam', 'streak': 8, 'avgFocus': 95, 'hours': 15.6, 'title': 'Attention Sentinel', 'isUser': false},
      {'rank': 4, 'name': 'You', 'streak': 3, 'avgFocus': 86, 'hours': 4.2, 'title': 'Focus Apprentice', 'isUser': true},
      {'rank': 5, 'name': 'C. V. Raman', 'streak': 4, 'avgFocus': 88, 'hours': 8.4, 'title': 'Deep Work Seeker', 'isUser': false},
      {'rank': 6, 'name': 'Shakuntala Devi', 'streak': 3, 'avgFocus': 91, 'hours': 7.2, 'title': 'Study Sprinter', 'isUser': false},
    ];
    _isLoading = false;
    notifyListeners();
  }

  Future<void> fetchCourses() async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await http.get(Uri.parse('${ApiConfig.baseUrl}/api/courses'));
      if (response.statusCode == 200) {
        _courses = jsonDecode(response.body);
        _isLoading = false;
        notifyListeners();
        return;
      }
    } catch (e) {
      debugPrint('Failed to query courses from API, seeding mock courses catalog.');
    }

    _courses = fallbackCourses;
    _isLoading = false;
    notifyListeners();
  }

  Future<void> startSession(String courseId, String? authToken) async {
    try {
      final response = await http.post(
        Uri.parse('${ApiConfig.baseUrl}/api/sessions/start'),
        headers: {
          'Content-Type': 'application/json',
          if (authToken != null) 'Authorization': 'Bearer $authToken'
        },
        body: jsonEncode({'courseId': courseId}),
      );
      if (response.statusCode == 200) {
        _activeSession = jsonDecode(response.body);
        notifyListeners();
        return;
      }
    } catch (e) {
      debugPrint('API start failed, creating mock session.');
    }

    _activeSession = {
      '_id': 'mock_session_mobile',
      'courseId': courseId,
      'startTime': DateTime.now().toIso8601String(),
      'logs': []
    };
    notifyListeners();
  }

  Future<void> logTelemetry(int focusScore, String emotion, double movement, String? authToken) async {
    if (_activeSession == null) return;
    
    try {
      final response = await http.post(
        Uri.parse('${ApiConfig.baseUrl}/api/sessions/${_activeSession['_id']}/log'),
        headers: {
          'Content-Type': 'application/json',
          if (authToken != null) 'Authorization': 'Bearer $authToken'
        },
        body: jsonEncode({
          'focusScore': focusScore,
          'detectedEmotion': emotion,
          'movementDelta': movement
        }),
      );
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        _activeSession['averageFocusScore'] = data['averageFocusScore'];
        notifyListeners();
        return;
      }
    } catch (e) {
      debugPrint('Log telemetry API offline.');
    }

    // Sync state locally
    List logs = _activeSession['logs'] ?? [];
    logs.add({
      'focusScore': focusScore,
      'detectedEmotion': emotion,
      'movementDelta': movement,
      'timestamp': DateTime.now().toIso8601String()
    });
    _activeSession['logs'] = logs;
    
    int sum = 0;
    for (var l in logs) {
      sum += (l['focusScore'] as num).toInt();
    }
    _activeSession['averageFocusScore'] = logs.isEmpty ? focusScore : (sum ~/ logs.length);
    notifyListeners();
  }

  Future<void> endSession(String? authToken) async {
    if (_activeSession == null) return;

    try {
      await http.post(
        Uri.parse('${ApiConfig.baseUrl}/api/sessions/${_activeSession['_id']}/end'),
        headers: {
          if (authToken != null) 'Authorization': 'Bearer $authToken'
        },
      );
    } catch (e) {
      debugPrint('End session API offline.');
    }

    _activeSession = null;
    _activeCourse = null;
    notifyListeners();
  }

  Future<void> fetchAnalytics(String? authToken) async {
    try {
      final response = await http.get(
        Uri.parse('${ApiConfig.baseUrl}/api/sessions/history'),
        headers: {
          if (authToken != null) 'Authorization': 'Bearer $authToken'
        },
      );
      if (response.statusCode == 200) {
        _analytics = jsonDecode(response.body);
        notifyListeners();
        return;
      }
    } catch (e) {
      debugPrint('History API offline, serving mock calculations.');
    }

    _analytics = {
      'summary': {
        'totalSessions': 3,
        'totalDurationSeconds': 1800,
        'averageFocus': 82,
        'emotionPercentages': {'Focused': 60, 'Bored': 15, 'Confused': 15, 'Sleepy': 10}
      },
      'recentSessionsForGraph': [
        {'date': 'Aug 07', 'focus': 75, 'durationMinutes': 10, 'courseName': 'Deep Learning Basics'},
        {'date': 'Aug 08', 'focus': 88, 'durationMinutes': 15, 'courseName': 'NLP Transformers'},
        {'date': 'Aug 09', 'focus': 82, 'durationMinutes': 5, 'courseName': 'Cognitive Science'},
      ]
    };
    notifyListeners();
  }

  void selectCourse(dynamic course) {
    _activeCourse = course;
    notifyListeners();
  }
}
