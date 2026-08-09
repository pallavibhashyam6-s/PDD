import 'dart:async';
import 'dart:math';
import 'package:flutter/material';
import 'package:provider/provider';
import '../services/api_service.dart';

class StudyScreen extends StatefulWidget {
  const StudyScreen({super.key});

  @override
  State<StudyScreen> createState() => _StudyScreenState();
}

class _StudyScreenState extends State<StudyScreen> {
  int _activeSectionIdx = 0;
  int? _selectedOption;
  bool _quizSubmitted = false;
  bool _quizSuccess = false;
  
  // Simulated telemetry controllers
  double _simulatedFocus = 90.0;
  String _simulatedEmotion = 'Focused';
  Timer? _telemetryTimer;

  // Intervention variables
  bool _showIntervention = false;
  String _interventionType = 'breathe';
  int _breatheSeconds = 15;
  Timer? _breatheTimer;
  int _triviaAnswer = 0;
  int _triviaNum1 = 0;
  int _triviaNum2 = 0;
  bool? _triviaSuccess;

  @override
  void initState() {
    super.initState();
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final courseProv = Provider.of<CourseProvider>(context, listen: false);

    // Call start session on API
    courseProv.startSession(courseProv.activeCourse['_id'], auth.token);

    // Setup periodic logging (every 5 seconds)
    _telemetryTimer = Timer.periodic(const Duration(seconds: 5), (timer) {
      if (!_showIntervention) {
        courseProv.logTelemetry(
          _simulatedFocus.round(),
          _simulatedEmotion,
          (10.0 + Random().nextInt(10)),
          auth.token,
        );
      }
    });
  }

  @override
  void dispose() {
    _telemetryTimer?.cancel();
    _breatheTimer?.cancel();
    super.dispose();
  }

  void _updateFocusState(double val) {
    setState(() {
      _simulatedFocus = val;
      if (val < 45) {
        _simulatedEmotion = 'Sleepy';
        _triggerIntervention();
      } else if (val < 65) {
        _simulatedEmotion = 'Bored';
      } else if (val < 82) {
        _simulatedEmotion = 'Confused';
      } else {
        _simulatedEmotion = 'Focused';
      }
    });
  }

  void _triggerIntervention() {
    if (_showIntervention) return;
    final types = ['breathe', 'trivia', 'hint'];
    final chosen = types[Random().nextInt(types.length)];

    setState(() {
      _showIntervention = true;
      _interventionType = chosen;
      if (chosen == 'breathe') {
        _breatheSeconds = 15;
        _startBreatheTimer();
      } else if (chosen == 'trivia') {
        _triviaNum1 = Random().nextInt(7) + 2;
        _triviaNum2 = Random().nextInt(6) + 3;
        _triviaSuccess = null;
      }
    });
  }

  void _startBreatheTimer() {
    _breatheTimer?.cancel();
    _breatheTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      setState(() {
        if (_breatheSeconds > 0) {
          _breatheSeconds--;
        } else {
          _breatheTimer?.cancel();
        }
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    final courseProv = Provider.of<CourseProvider>(context);
    final auth = Provider.of<AuthProvider>(context);
    final course = courseProv.activeCourse;
    
    if (course == null) return const Scaffold(body: Center(child: Text('No active course')));
    
    final sections = course['sections'] as List;
    final activeSection = sections[_activeSectionIdx];
    final quiz = activeSection['interactiveQuiz'];
    final isLast = _activeSectionIdx == sections.length - 1;

    // Adapt layout
    final isSimplified = _simulatedFocus < 80;

    return Stack(
      children: [
        Scaffold(
          appBar: AppBar(
            title: Text(course['title'] ?? 'Study Space', style: const TextStyle(fontSize: 16)),
            backgroundColor: Colors.transparent,
            actions: [
              TextButton(
                onPressed: () => _exitSession(courseProv, auth.token),
                child: const Text('Exit Class', style: TextStyle(color: Colors.redAccent)),
              )
            ],
          ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Live tracking PIP widget overlay simulator
                _buildPipTracker(),
                const SizedBox(height: 16),

                // Course progress gauge
                LinearProgressIndicator(
                  value: (_activeSectionIdx + (_quizSubmitted && _quizSuccess ? 1.0 : 0.5)) / sections.length,
                  minHeight: 4,
                  backgroundColor: Colors.white.withOpacity(0.02),
                  valueColor: AlwaysStoppedAnimation<Color>(Theme.of(context).colorScheme.primary),
                ),
                const SizedBox(height: 12),
                Text(
                  'Module ${_activeSectionIdx + 1} of ${sections.length} • ${activeSection['title']}',
                  style: TextStyle(color: Theme.of(context).colorScheme.primary, fontWeight: FontWeight.bold, fontSize: 13),
                ),
                const SizedBox(height: 16),

                // Adaptive Content Display
                Card(
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: BorderSide(color: isSimplified ? Theme.of(context).colorScheme.secondary.withOpacity(0.2) : Colors.white.withOpacity(0.05)),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(20.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (isSimplified) ...[
                          Row(
                            children: [
                              Container(
                                width: 8,
                                height: 8,
                                decoration: const BoxDecoration(color: Color(0xFF06B6D4), shape: BoxShape.circle),
                              ),
                              const SizedBox(width: 8),
                              const Expanded(
                                child: Text(
                                  'Attention Assist Active: Simplified summary displayed.',
                                  style: TextStyle(color: Color(0xFF06B6D4), fontWeight: FontWeight.bold, fontSize: 12),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          Text(
                            activeSection['content']['simplified'] ?? activeSection['content']['standard'] ?? '',
                            style: const TextStyle(fontSize: 15, height: 1.6),
                          ),
                        ] else ...[
                          Text(
                            activeSection['content']['standard'] ?? '',
                            style: const TextStyle(fontSize: 15, height: 1.6),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 24),

                // Quiz Segment
                Card(
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: BorderSide(color: Colors.white.withOpacity(0.05)),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(20.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Topic Verification',
                          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          quiz['question'] ?? '',
                          style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 14),
                        ),
                        const SizedBox(height: 16),

                        // Options list
                        ...List.generate(
                          (quiz['options'] as List).length,
                          (idx) => Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: InkWell(
                              onTap: _quizSubmitted 
                                  ? null 
                                  : () => setState(() => _selectedOption = idx),
                              child: Container(
                                padding: const EdgeInsets.all(14),
                                decoration: BoxDecoration(
                                  border: Border.all(
                                    color: _selectedOption == idx
                                        ? Theme.of(context).colorScheme.primary
                                        : Colors.white.withOpacity(0.05),
                                  ),
                                  color: _selectedOption == idx
                                      ? Theme.of(context).colorScheme.primary.withOpacity(0.05)
                                      : Colors.transparent,
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Row(
                                  children: [
                                    Radio<int>(
                                      value: idx,
                                      groupValue: _selectedOption,
                                      activeColor: Theme.of(context).colorScheme.primary,
                                      onChanged: _quizSubmitted 
                                          ? null 
                                          : (val) => setState(() => _selectedOption = val),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: Text(
                                        quiz['options'][idx],
                                        style: const TextStyle(fontSize: 14, color: Colors.white),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ),

                        if (_quizSubmitted) ...[
                          const SizedBox(height: 12),
                          Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              color: _quizSuccess 
                                  ? Colors.green.withOpacity(0.1) 
                                  : Colors.red.withOpacity(0.1),
                              border: Border.all(
                                color: _quizSuccess 
                                    ? Colors.green.withOpacity(0.3) 
                                    : Colors.red.withOpacity(0.3)
                              ),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: _quizSuccess 
                                ? const Text('🎉 Correct Response! Proceed to next section.', style: TextStyle(color: Colors.green))
                                : Text('❌ Incorrect. Hint: ${quiz['hint']}', style: const TextStyle(color: Colors.redAccent)),
                          ),
                        ],
                        const SizedBox(height: 20),

                        // Action button
                        ElevatedButton(
                          onPressed: _selectedOption == null 
                              ? null 
                              : () {
                                  if (!_quizSubmitted) {
                                    setState(() {
                                      _quizSubmitted = true;
                                      _quizSuccess = _selectedOption == quiz['answerIndex'];
                                    });
                                  } else {
                                    if (isLast) {
                                      _exitSession(courseProv, auth.token);
                                    } else {
                                      setState(() {
                                        _activeSectionIdx++;
                                        _selectedOption = null;
                                        _quizSubmitted = false;
                                        _quizSuccess = false;
                                      });
                                    }
                                  }
                                },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: _quizSubmitted ? Theme.of(context).colorScheme.primary : Theme.of(context).colorScheme.secondary,
                            foregroundColor: _quizSubmitted ? Colors.white : const Color(0xFF0B0C10),
                            minimumSize: const Size.fromHeight(48),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                          ),
                          child: Text(
                            !_quizSubmitted 
                                ? 'Verify Response' 
                                : (isLast ? 'Complete Class' : 'Next Module'),
                            style: const TextStyle(fontWeight: FontWeight.bold),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 28),

                // Manual simulator slider for grading evaluation testing
                _buildTestingSlider(),
              ],
            ),
          ),
        ),

        // Focus lapse intervention overlays
        if (_showIntervention) _buildInterventionOverlay(quiz['hint'] ?? ''),
      ],
    );
  }

  Widget _buildPipTracker() {
    return Card(
      color: Colors.black,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Row(
          children: [
            // Mock Webcam visual grid
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: const Color(0xFF13151C),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.white.withOpacity(0.05)),
              ),
              child: Stack(
                children: [
                  const Center(child: Text('🤖', style: TextStyle(fontSize: 28))),
                  Container(
                    decoration: BoxDecoration(
                      border: Border.all(color: Theme.of(context).colorScheme.primary.withOpacity(0.2), width: 1.5),
                      borderRadius: BorderRadius.circular(8),
                    ),
                  )
                ],
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 6,
                        height: 6,
                        decoration: BoxDecoration(
                          color: _simulatedFocus > 50 ? Colors.green : Colors.red,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 6),
                      const Text(
                        'CAMERA FEED ACTIVE',
                        style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.green),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Attention State: $_simulatedEmotion',
                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
                  ),
                  Text(
                    'Focus Level: ${_simulatedFocus.round()}%',
                    style: TextStyle(
                      fontSize: 12, 
                      color: _simulatedFocus > 70 
                          ? Theme.of(context).colorScheme.primary 
                          : _simulatedFocus > 50 ? Theme.of(context).colorScheme.secondary : Colors.redAccent
                    ),
                  ),
                ],
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildTestingSlider() {
    return Card(
      color: const Color(0xFF1B1E28),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const Text(
              '🔬 Focus Level Simulator (Testing HUD)',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF06B6D4)),
            ),
            Slider(
              value: _simulatedFocus,
              min: 0,
              max: 100,
              divisions: 20,
              activeColor: Theme.of(context).colorScheme.secondary,
              label: '${_simulatedFocus.round()}%',
              onChanged: _updateFocusState,
            ),
            const Text(
              'Drag focus slider below 45% to trigger intervention breaks, or 50-80% to see content simplify.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Color(0xFF6B7280), fontSize: 11),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildInterventionOverlay(String hint) {
    return Container(
      color: Colors.black.withOpacity(0.9),
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(28),
          child: Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('⚠️', style: TextStyle(fontSize: 40)),
                  const SizedBox(height: 8),
                  const Text(
                    'Focus Lapse Detected',
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.orange),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'We noticed your concentration dropped. Let\'s recover focus!',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12),
                  ),
                  const SizedBox(height: 24),

                  // Breathe Break
                  if (_interventionType == 'breathe') ...[
                    const Text('15-Second Breathing Reset', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    const SizedBox(height: 16),
                    CircleAvatar(
                      radius: 50,
                      backgroundColor: Colors.cyan.withOpacity(0.1),
                      child: Text(
                        _breatheSeconds > 0 ? '${_breatheSeconds}s' : 'Ready',
                        style: const TextStyle(fontSize: 22, color: Colors.cyan, fontWeight: FontWeight.bold),
                      ),
                    ),
                    const SizedBox(height: 24),
                    if (_breatheSeconds == 0)
                      ElevatedButton(
                        onPressed: () {
                          setState(() {
                            _showIntervention = false;
                            _updateFocusState(90.0);
                          });
                        },
                        style: ElevatedButton.styleFrom(minimumSize: const Size.fromHeight(44)),
                        child: const Text('Resume Lesson'),
                      ),
                  ],

                  // Trivia Break
                  if (_interventionType == 'trivia') ...[
                    const Text('Quick Mind Reset Puzzle', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    const SizedBox(height: 8),
                    Text('What is $_triviaNum1 x $_triviaNum2?', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 16),
                    TextField(
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(border: OutlineInputBorder(), labelText: 'Answer'),
                      onChanged: (val) {
                        _triviaAnswer = int.tryParse(val) ?? 0;
                      },
                    ),
                    if (_triviaSuccess == false)
                      const Padding(
                        padding: EdgeInsets.only(top: 8.0),
                        child: Text('❌ Try again!', style: TextStyle(color: Colors.redAccent)),
                      ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () {
                        if (_triviaAnswer == _triviaNum1 * _triviaNum2) {
                          setState(() {
                            _triviaSuccess = true;
                            _showIntervention = false;
                            _updateFocusState(90.0);
                          });
                        } else {
                          setState(() => _triviaSuccess = false);
                        }
                      },
                      style: ElevatedButton.styleFrom(minimumSize: const Size.fromHeight(44)),
                      child: const Text('Submit & Resume'),
                    ),
                  ],

                  // Study Hint Break
                  if (_interventionType == 'hint') ...[
                    const Text('Adaptive Study Hint', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.purple.withOpacity(0.05),
                        border: Border(left: BorderSide(color: Theme.of(context).colorScheme.primary, width: 4)),
                      ),
                      child: Text(
                        '"$hint"',
                        style: const TextStyle(fontSize: 14, fontStyle: FontStyle.italic),
                      ),
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: () {
                        setState(() {
                          _showIntervention = false;
                          _updateFocusState(90.0);
                        });
                      },
                      style: ElevatedButton.styleFrom(minimumSize: const Size.fromHeight(44)),
                      child: const Text('Got it, Resume Lesson'),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _exitSession(CourseProvider courseProv, String? token) {
    courseProv.endSession(token);
    Navigator.pop(context);
  }
}
