import 'package:flutter/material';

class AboutFaqScreen extends StatelessWidget {
  const AboutFaqScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final List<Map<String, String>> faqs = [
      {
        'q': 'Is my webcam video stream recorded or sent to a server?',
        'a': 'Absolutely not. All computer-vision analysis is performed 100% locally in your client device using temporary memory frames. No image data is saved, recorded, or transmitted over the network. Only numerical focus percentages and state classifications (e.g. Bored, Focused) are reported to save study logs.'
      },
      {
        'q': 'How does the Attention Monitor track my focus levels?',
        'a': 'The monitor utilizes three indicators: (1) Gaze vector tracking checks if your eyes are centered on the learning content, (2) Blink rate monitoring detects micro-sleeps or high eye fatigue, and (3) Frame difference comparisons evaluate if you are fidgeting excessively or absent from the screen.'
      },
      {
        'q': 'What happens when my Focus Level drops?',
        'a': 'The system triggers adaptive content changes. It will automatically convert complex texts into simplified, visual bullet points to reduce cognitive load. If fatigue persists, it suggests minor interventions like a 30-second breathing timer or a quick trivia logic reset to restore alertness.'
      },
      {
        'q': 'How does the daily attention progress goal calculate?',
        'a': 'It sums up the active duration of all study sessions logged within the last 24 hours and compares it against your daily target hours.'
      },
      {
        'q': 'Can I study if my webcam is blocked or disabled?',
        'a': 'Yes! The platform supports toggling the tracker camera off. When the camera is off, scanning is paused, focus remains at a neutral 100%, and backend logging is suspended so you can study without focus drops.'
      }
    ];

    return Scaffold(
      backgroundColor: const Color(0xFF0B0C10),
      appBar: AppBar(
        backgroundColor: const Color(0xFF131520),
        title: const Text('About & FAQs', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              '🔬 How it Works',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF131520),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0x1AFFFFFF)),
              ),
              child: const Text(
                'This smart learning environment leverages client-side computer-vision analytics to detect student attention and emotional states in real-time. By utilizing local camera frameworks, it models face bounds, tracks gaze deviation, and filters movement dynamics to calculate an active Focus Level Score.',
                style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 14, height: 1.5),
              ),
            ),
            const SizedBox(height: 25),
            const Text(
              '❓ Frequently Asked Questions',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            ListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: faqs.length,
              itemBuilder: (context, index) {
                final faq = faqs[index];
                return Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  decoration: BoxDecoration(
                    color: const Color(0xFF131520),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0x1AFFFFFF)),
                  ),
                  child: Theme(
                    data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                    child: ExpansionTile(
                      iconColor: const Color(0xFFA855F7),
                      collapsedIconColor: const Color(0xFF9CA3AF),
                      title: Text(
                        faq['q']!,
                        style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold),
                      ),
                      children: [
                        Padding(
                          padding: const EdgeInsets.only(left: 16.0, right: 16.0, bottom: 16.0),
                          child: Text(
                            faq['a']!,
                            style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 13, height: 1.4),
                          ),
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
