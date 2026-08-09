import 'package:flutter/material';
import 'package:provider/provider.dart';
import '../services/api_service.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  String _learningStyle = 'Interactive';
  int _dailyTargetMinutes = 60;
  double _gazeSensitivity = 0.6;
  double _movementThreshold = 45.0;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    final auth = Provider.of<AuthProvider>(context, listen: false);
    if (auth.user != null) {
      final prefs = auth.user!['preferences'];
      if (prefs != null) {
        _learningStyle = prefs['learningStyle'] ?? 'Interactive';
        _dailyTargetMinutes = ((prefs['dailyTargetSeconds'] ?? 3600) / 60).round();
      }
    }
  }

  Future<void> _saveSettings() async {
    setState(() {
      _isSaving = true;
    });

    final auth = Provider.of<AuthProvider>(context, listen: false);
    final targetSeconds = _dailyTargetMinutes * 60;

    // Call update API
    try {
      final success = await auth.updateProfile(
        learningStyle: _learningStyle,
        dailyTargetSeconds: targetSeconds,
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(success 
              ? '✔ Settings and calibration calibrated successfully!' 
              : '⚠️ Failed to save settings offline.'),
            backgroundColor: success ? const Color(0xFF10B981) : const Color(0xFFEF4444),
          ),
        );
      }
    } catch (e) {
      debugPrint('Failed to save settings: $e');
    } finally {
      if (mounted) {
        setState(() {
          _isSaving = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B0C10),
      appBar: AppBar(
        backgroundColor: const Color(0xFF131520),
        title: const Text('System Settings & Calibration', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              '🎓 Study Preferences',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 15),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF131520),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0x1AFFFFFF)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Preferred Learning Style',
                    style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 14, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 8),
                  DropdownButtonFormField<String>(
                    dropdownColor: const Color(0xFF131520),
                    value: _learningStyle,
                    items: const [
                      DropdownMenuItem(
                        value: 'Interactive',
                        child: Text('Interactive (Active Quizzes)', style: TextStyle(color: Colors.white)),
                      ),
                      DropdownMenuItem(
                        value: 'Visual',
                        child: Text('Visual (Simplified summaries)', style: TextStyle(color: Colors.white)),
                      ),
                      DropdownMenuItem(
                        value: 'Textual',
                        child: Text('Textual (Standard text documents)', style: TextStyle(color: Colors.white)),
                      ),
                    ],
                    onChanged: (val) {
                      if (val != null) {
                        setState(() {
                          _learningStyle = val;
                        });
                      }
                    },
                    decoration: const InputDecoration(
                      border: InputBorder.none,
                    ),
                  ),
                  const Divider(color: Color(0x1AFFFFFF), height: 30),
                  const Text(
                    'Daily Focus Goal (Minutes)',
                    style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 14, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 8),
                  TextFormField(
                    initialValue: _dailyTargetMinutes.toString(),
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: Colors.white),
                    decoration: const InputDecoration(
                      hintText: 'Enter goal minutes',
                      hintStyle: TextStyle(color: Color(0xFF6B7280)),
                      border: InputBorder.none,
                    ),
                    onChanged: (val) {
                      setState(() {
                        _dailyTargetMinutes = int.tryParse(val) ?? 60;
                      });
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 30),
            const Text(
              '🔬 Biometric Calibration',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 15),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF131520),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0x1AFFFFFF)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Gaze Drift Sensitivity',
                        style: TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${(_gazeSensitivity * 100).round()}%',
                        style: const TextStyle(color: Color(0xFF06B6D4), fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  Slider(
                    value: _gazeSensitivity,
                    min: 0.1,
                    max: 1.0,
                    activeColor: const Color(0xFFA855F7),
                    inactiveColor: const Color(0xFF374151),
                    onChanged: (val) {
                      setState(() {
                        _gazeSensitivity = val;
                      });
                    },
                  ),
                  const Text(
                    'Lower values reduce sensitivity to gaze drift. Higher values penalize looking away faster.',
                    style: TextStyle(color: Color(0xFF6B7280), fontSize: 11),
                  ),
                  const Divider(color: Color(0x1AFFFFFF), height: 30),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Distraction Movement Limit',
                        style: TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${_movementThreshold.round()} mA',
                        style: const TextStyle(color: Color(0xFF06B6D4), fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  Slider(
                    value: _movementThreshold,
                    min: 20.0,
                    max: 80.0,
                    activeColor: const Color(0xFFA855F7),
                    inactiveColor: const Color(0xFF374151),
                    onChanged: (val) {
                      setState(() {
                        _movementThreshold = val;
                      });
                    },
                  ),
                  const Text(
                    'Movement delta above which tracker records the user as distracted.',
                    style: TextStyle(color: Color(0xFF6B7280), fontSize: 11),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 40),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                onPressed: _isSaving ? null : _saveSettings,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFA855F7),
                  disabledBackgroundColor: const Color(0x80A855F7),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: _isSaving
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text(
                        'Apply & Save Settings',
                        style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                      ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
