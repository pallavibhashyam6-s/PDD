import 'package:flutter/material';
import 'package:provider/provider.dart';
import '../services/api_service.dart';

class LeaderboardScreen extends StatelessWidget {
  const LeaderboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final courseProv = Provider.of<CourseProvider>(context);
    final user = auth.user;

    final rankings = courseProv.leaderboard;

    final userRankInfo = rankings.firstWhere(
      (r) => r['isUser'] == true || r['name'] == user?['username'],
      orElse: () => {'streak': 3, 'avgFocus': 85, 'hours': 0.0},
    );

    final currentStreak = userRankInfo['streak'] ?? 3;
    final avgFocus = userRankInfo['avgFocus'] ?? 85;
    final studyHours = (userRankInfo['hours'] as num?)?.toDouble() ?? 0.0;

    // Achievement models
    final List<Map<String, dynamic>> achievements = [
      {
        'title': 'Focus Debut',
        'desc': 'Successfully completed 1 study session.',
        'icon': '🎯',
        'unlocked': studyHours > 0,
      },
      {
        'title': 'Consistency Catalyst',
        'desc': 'Maintained a 3-day study streak.',
        'icon': '🔥',
        'unlocked': currentStreak >= 3,
      },
      {
        'title': 'Zen Master',
        'desc': 'Achieved an average focus rating > 90% in a session.',
        'icon': '🧘',
        'unlocked': avgFocus >= 90,
      },
      {
        'title': 'Attention Marathon',
        'desc': 'Completed over 5 hours of cumulative study.',
        'icon': '🏆',
        'unlocked': studyHours >= 5,
      }
    ];

    return Scaffold(
      backgroundColor: const Color(0xFF0B0C10),
      appBar: AppBar(
        backgroundColor: const Color(0xFF131520),
        title: const Text('Leaderboard & Streaks Hub', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Streak Header Widget
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0x33A855F7), Color(0x3306B6D4)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0x33A855F7), width: 1.5),
              ),
              child: Row(
                children: [
                  const Text('🔥', style: TextStyle(fontSize: 40)),
                  const SizedBox(width: 15),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'CURRENT STUDY STREAK',
                        style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 11, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '$currentStreak Days Study',
                        style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.extrabold),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 25),
            const Text(
              '🥇 Global Focus Rankings',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            courseProv.isLoading
                ? const Padding(
                    padding: EdgeInsets.symmetric(vertical: 40.0),
                    child: Center(child: CircularProgressIndicator(color: Color(0xFFA855F7))),
                  )
                : ListView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: rankings.length,
                    itemBuilder: (context, index) {
                      final student = rankings[index];
                final isUser = student['isUser'] == true;
                return Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: isUser ? const Color(0x26A855F7) : const Color(0xFF131520),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: isUser ? const Color(0xFFA855F7) : const Color(0x1AFFFFFF),
                    ),
                  ),
                  child: Row(
                    children: [
                      SizedBox(
                        width: 35,
                        child: Text(
                          student['rank'] == 1 ? '🥇' : student['rank'] == 2 ? '🥈' : student['rank'] == 3 ? '🥉' : '${student['rank']}',
                          style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                        ),
                      ),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              student['name'],
                              style: TextStyle(
                                color: Colors.white,
                                fontWeight: isUser ? FontWeight.bold : FontWeight.w500,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              student['title'],
                              style: const TextStyle(color: Color(0xFF06B6D4), fontSize: 11),
                            ),
                          ],
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            '${student['hours']} hrs',
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                          ),
                          Text(
                            '🔥 ${student['streak']}d | ${student['avgFocus']}%',
                            style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 11),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
            const SizedBox(height: 30),
            const Text(
              '🏆 Mind Milestones',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 10,
                mainAxisSpacing: 10,
                childAspectRatio: 1.1,
              ),
              itemCount: achievements.length,
              itemBuilder: (context, index) {
                final badge = achievements[index];
                final unlocked = badge['unlocked'] == true;
                return Opacity(
                  opacity: unlocked ? 1 : 0.45,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: unlocked ? const Color(0x0DA855F7) : const Color(0xFF131520),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: unlocked ? const Color(0x33A855F7) : const Color(0x1AFFFFFF),
                      ),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(badge['icon'], style: const TextStyle(fontSize: 28)),
                        const SizedBox(height: 8),
                        Text(
                          badge['title'],
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          badge['desc'],
                          textAlign: TextAlign.center,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 10),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
