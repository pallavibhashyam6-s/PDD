import 'package:flutter/material';
import 'package:provider/provider';
import '../services/api_service.dart';

class AnalyticsScreen extends StatelessWidget {
  const AnalyticsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final courseProv = Provider.of<CourseProvider>(context);
    final analytics = courseProv.analytics;

    if (analytics == null) {
      return const Center(child: Text('No analytics records found. Start studying to log telemetry.'));
    }

    final summary = analytics['summary'] ?? {};
    final recent = analytics['recentSessionsForGraph'] as List? ?? [];
    final emotionPercentages = summary['emotionPercentages'] as Map? ?? {};
    
    final totalSessions = summary['totalSessions'] ?? 0;
    final totalSeconds = summary['totalDurationSeconds'] ?? 0;
    final avgFocus = summary['averageFocus'] ?? 0;
    final totalMinutes = (totalSeconds / 60).round();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Metrics Cards
          GridView.count(
            crossAxisCount: 2,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            shrinkWrap: true,
            childAspectRatio: 1.5,
            physics: const NeverScrollableScrollPhysics(),
            children: [
              _buildMetricCard(context, 'Study Time', '$totalMinutes Min', 'Across $totalSessions runs'),
              _buildMetricCard(context, 'Average Focus', '$avgFocus%', 'AI log average'),
            ],
          ),
          const SizedBox(height: 24),

          // Custom Timeline Chart (Vertical or Horizontal bar chart using containers)
          const Text('Focus Level per Session (Recent)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
          const SizedBox(height: 12),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: recent.isEmpty
                  ? const SizedBox(
                      height: 120,
                      child: Center(child: Text('Start classes to build timeline charts')),
                    )
                  : SizedBox(
                      height: 140,
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceAround,
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: recent.map<Widget>((sess) {
                          final double focusHeight = ((sess['focus'] as num).toDouble() / 100.0 * 100.0).clamp(10.0, 100.0);
                          return Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              Text(
                                '${sess['focus']}%',
                                style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.purpleAccent),
                              ),
                              const SizedBox(height: 4),
                              Container(
                                width: 24,
                                height: focusHeight,
                                decoration: BoxDecoration(
                                  gradient: const LinearGradient(
                                    begin: Alignment.topCenter,
                                    end: Alignment.bottomCenter,
                                    colors: [Color(0xFFA855F7), Color(0xFF06B6D4)],
                                  ),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                sess['date'] ?? '',
                                style: const TextStyle(fontSize: 9, color: Color(0xFF6B7280)),
                              ),
                            ],
                          );
                        }).toList(),
                      ),
                    ),
            ),
          ),
          const SizedBox(height: 24),

          // Emotion Profile
          const Text('Emotion Distribution Profile', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
          const SizedBox(height: 12),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                children: [
                  _buildEmotionRow(context, 'Focused', emotionPercentages['Focused'] ?? 0, const Color(0xFFA855F7)),
                  const SizedBox(height: 10),
                  _buildEmotionRow(context, 'Confused', emotionPercentages['Confused'] ?? 0, const Color(0xFF06B6D4)),
                  const SizedBox(height: 10),
                  _buildEmotionRow(context, 'Bored', emotionPercentages['Bored'] ?? 0, const Color(0xFFEAB308)),
                  const SizedBox(height: 10),
                  _buildEmotionRow(context, 'Sleepy', emotionPercentages['Sleepy'] ?? 0, const Color(0xFFEF4444)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
        ],
      ),
    );
  }

  Widget _buildMetricCard(BuildContext context, String label, String value, String sub) {
    return Card(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: Colors.white.withOpacity(0.05)),
      ),
      child: Padding(
        padding: const EdgeInsets.all(14.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF6B7280), fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text(value, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            const SizedBox(height: 2),
            Text(sub, style: const TextStyle(fontSize: 10, color: Color(0xFF6B7280))),
          ],
        ),
      ),
    );
  }

  Widget _buildEmotionRow(BuildContext context, String title, dynamic percent, Color color) {
    final double pct = (percent as num).toDouble() / 100.0;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
            Text('${percent.round()}%', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 4),
        ClipRRect(
          borderRadius: BorderRadius.circular(99),
          child: LinearProgressIndicator(
            value: pct,
            minHeight: 6,
            backgroundColor: Colors.white.withOpacity(0.02),
            valueColor: AlwaysStoppedAnimation<Color>(color),
          ),
        ),
      ],
    );
  }
}
