import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services/api_service.dart';
import 'screens/onboarding_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/admin_dashboard_screen.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => CourseProvider()),
      ],
      child: const SmartLearningApp(),
    ),
  );
}

class SmartLearningApp extends StatelessWidget {
  const SmartLearningApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Smart Learning Environment',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.dark,
      darkTheme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF0B0C10),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF9E00FF),
          brightness: Brightness.dark,
          primary: const Color(0xFFA855F7), // Purple accent
          secondary: const Color(0xFF06B6D4), // Cyan accent
          surface: const Color(0xFF13151C),
        ),
        cardTheme: const CardTheme(
          color: Color(0xFF13151C),
          elevation: 4,
          margin: EdgeInsets.all(0),
        ),
        textTheme: const TextTheme(
          titleLarge: TextStyle(
            fontFamily: 'Outfit',
            fontWeight: FontWeight.bold,
            letterSpacing: -0.5,
          ),
          bodyMedium: TextStyle(
            fontFamily: 'Inter',
            color: Color(0xFF9CA3AF),
          ),
        ),
      ),
      home: Consumer<AuthProvider>(
        builder: (context, auth, _) {
          if (auth.isAuthenticated) {
            if (auth.user?['role'] == 'admin') {
              return const AdminDashboardScreen();
            }
            return const DashboardScreen();
          }
          return const OnboardingScreen();
        },
      ),
    );
  }
}
