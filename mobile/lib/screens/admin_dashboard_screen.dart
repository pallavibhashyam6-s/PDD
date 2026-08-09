import 'dart:convert';
import 'package:flutter/material';
import 'package:provider/provider.dart';
import 'package:http/http.dart' as http;
import '../services/api_service.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  int _currentTab = 0; // 0: Courses, 1: Users
  List<dynamic> _usersList = [];
  bool _isLoadingUsers = false;

  @override
  void initState() {
    super.initState();
    Future.microtask(() {
      Provider.of<CourseProvider>(context, listen: false).fetchCourses();
      _fetchAdminUsers();
    });
  }

  Future<void> _fetchAdminUsers() async {
    setState(() => _isLoadingUsers = true);
    final auth = Provider.of<AuthProvider>(context, listen: false);
    try {
      final response = await http.get(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/users'),
        headers: {
          'Content-Type': 'application/json',
          if (auth.token != null) 'Authorization': 'Bearer ${auth.token}',
        },
      );
      if (response.statusCode == 200) {
        setState(() {
          _usersList = jsonDecode(response.body);
        });
      }
    } catch (e) {
      debugPrint('Connection failed to load admin users, running mocks...');
      // Fallback mocks
      setState(() {
        _usersList = [
          {'id': 'u1', 'username': 'ram', 'email': 'ram@gmail.com', 'role': 'user', 'studyHours': 4.2, 'avgFocus': 86, 'streak': 3},
          {'id': 'u2', 'username': 'admin', 'email': 'admin@gmail.com', 'role': 'admin', 'studyHours': 0.0, 'avgFocus': 100, 'streak': 0}
        ];
      });
    } finally {
      setState(() => _isLoadingUsers = false);
    }
  }

  Future<void> _deleteCourse(String courseId) async {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final courseProv = Provider.of<CourseProvider>(context, listen: false);
    try {
      final res = await http.delete(
        Uri.parse('${ApiConfig.baseUrl}/api/courses/$courseId'),
        headers: {
          'Authorization': 'Bearer ${auth.token}',
        },
      );
      if (res.statusCode == 200) {
        courseProv.fetchCourses();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Course removed successfully!'), backgroundColor: Colors.purple),
        );
      }
    } catch (e) {
      // Offline fallback
      setState(() {
        courseProv.courses.removeWhere((c) => c['_id'] == courseId);
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Course removed (demo mode).'), backgroundColor: Colors.purple),
      );
    }
  }

  Future<void> _deleteUser(String userId) async {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    try {
      final res = await http.delete(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/users/$userId'),
        headers: {
          'Authorization': 'Bearer ${auth.token}',
        },
      );
      if (res.statusCode == 200) {
        _fetchAdminUsers();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('User deleted successfully!'), backgroundColor: Colors.redAccent),
        );
      }
    } catch (e) {
      setState(() {
        _usersList.removeWhere((u) => u['id'] == userId || u['_id'] == userId);
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('User deleted (demo mode).'), backgroundColor: Colors.redAccent),
      );
    }
  }

  void _showAddCourseDialog() {
    final titleController = TextEditingController();
    final descController = TextEditingController();
    String difficulty = 'Beginner';

    showDialog(
      context: context,
      builder: (context) {
        return AlertDialog(
          backgroundColor: const Color(0xFF131520),
          title: const Text('Add Course Curriculum', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: titleController,
                  style: const TextStyle(color: Colors.white),
                  decoration: const InputDecoration(labelText: 'Course Title', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: descController,
                  maxLines: 2,
                  style: const TextStyle(color: Colors.white),
                  decoration: const InputDecoration(labelText: 'Description', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                ),
                const SizedBox(height: 15),
                DropdownButtonFormField<String>(
                  value: difficulty,
                  dropdownColor: const Color(0xFF131520),
                  decoration: const InputDecoration(labelText: 'Difficulty', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                  items: const [
                    DropdownMenuItem(value: 'Beginner', child: Text('Beginner', style: TextStyle(color: Colors.white))),
                    DropdownMenuItem(value: 'Intermediate', child: Text('Intermediate', style: TextStyle(color: Colors.white))),
                    DropdownMenuItem(value: 'Advanced', child: Text('Advanced', style: TextStyle(color: Colors.white))),
                  ],
                  onChanged: (v) => difficulty = v!,
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel', style: TextStyle(color: Color(0xFF9CA3AF))),
            ),
            ElevatedButton(
              onPressed: () async {
                if (titleController.text.isEmpty || descController.text.isEmpty) return;
                final auth = Provider.of<AuthProvider>(context, listen: false);
                final courseProv = Provider.of<CourseProvider>(context, listen: false);
                try {
                  final res = await http.post(
                    Uri.parse('${ApiConfig.baseUrl}/api/courses'),
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': 'Bearer ${auth.token}',
                    },
                    body: jsonEncode({
                      'title': titleController.text,
                      'description': descController.text,
                      'difficulty': difficulty,
                      'sections': [
                        {'title': 'Module 1: Introduction', 'durationSeconds': 600, 'complexity': 'Standard', 'content': 'Reading contents.'}
                      ]
                    }),
                  );
                  if (res.statusCode == 200 || res.statusCode == 201) {
                    courseProv.fetchCourses();
                    Navigator.pop(context);
                  }
                } catch (e) {
                  // Local Mock
                  setState(() {
                    courseProv.courses.add({
                      '_id': 'mock_${Date.now()}',
                      'title': titleController.text,
                      'description': descController.text,
                      'difficulty': difficulty,
                      'sections': [{'title': 'Module 1: Introduction'}]
                    });
                  });
                  Navigator.pop(context);
                }
              },
              child: const Text('Save'),
            ),
          ],
        );
      },
    );
  }

  void _showAddUserDialog() {
    final userController = TextEditingController();
    final emailController = TextEditingController();
    final passController = TextEditingController();
    String role = 'user';

    showDialog(
      context: context,
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: const Color(0xFF131520),
              title: const Text('Add User Account', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    TextField(
                      controller: userController,
                      style: const TextStyle(color: Colors.white),
                      decoration: const InputDecoration(labelText: 'Username', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: emailController,
                      keyboardType: TextInputType.emailAddress,
                      style: const TextStyle(color: Colors.white),
                      decoration: const InputDecoration(labelText: 'Email Address', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: passController,
                      obscureText: true,
                      style: const TextStyle(color: Colors.white),
                      decoration: const InputDecoration(labelText: 'Password', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                    ),
                    const SizedBox(height: 15),
                    DropdownButtonFormField<String>(
                      value: role,
                      dropdownColor: const Color(0xFF131520),
                      decoration: const InputDecoration(labelText: 'Role', labelStyle: TextStyle(color: Color(0xFF9CA3AF))),
                      items: const [
                        DropdownMenuItem(value: 'user', child: Text('Student User', style: TextStyle(color: Colors.white))),
                        DropdownMenuItem(value: 'admin', child: Text('Administrator', style: TextStyle(color: Colors.white))),
                      ],
                      onChanged: (v) => setDialogState(() => role = v!),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Cancel', style: TextStyle(color: Color(0xFF9CA3AF))),
                ),
                ElevatedButton(
                  onPressed: () async {
                    if (userController.text.isEmpty || emailController.text.isEmpty || passController.text.isEmpty) return;
                    final auth = Provider.of<AuthProvider>(context, listen: false);
                    try {
                      final res = await http.post(
                        Uri.parse('${ApiConfig.baseUrl}/api/auth/users'),
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': 'Bearer ${auth.token}',
                        },
                        body: jsonEncode({
                          'username': userController.text,
                          'email': emailController.text,
                          'password': passController.text,
                          'role': role,
                        }),
                      );
                      if (res.statusCode == 200) {
                        _fetchAdminUsers();
                        Navigator.pop(context);
                      }
                    } catch (e) {
                      // Offline Mock
                      setState(() {
                        _usersList.add({
                          'id': 'mock_${Date.now()}',
                          'username': userController.text,
                          'email': emailController.text,
                          'role': role,
                          'studyHours': 0.0,
                          'avgFocus': 85,
                          'streak': 1
                        });
                      });
                      Navigator.pop(context);
                    }
                  },
                  child: const Text('Register'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final courseProv = Provider.of<CourseProvider>(context);

    return Scaffold(
      backgroundColor: const Color(0xFF0B0C10),
      appBar: AppBar(
        backgroundColor: const Color(0xFF131520),
        title: const Text('Admin Console', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout_outlined, color: Colors.redAccent),
            onPressed: () => auth.logout(),
          ),
        ],
        elevation: 0,
      ),
      body: Column(
        children: [
          Container(
            color: const Color(0xFF131520),
            child: Row(
              children: [
                Expanded(
                  child: TextButton(
                    onPressed: () => setState(() => _currentTab = 0),
                    child: Text(
                      'Manage Courses',
                      style: TextStyle(
                        color: _currentTab == 0 ? const Color(0xFFA855F7) : Colors.white70,
                        fontWeight: _currentTab == 0 ? FontWeight.bold : FontWeight.normal,
                      ),
                    ),
                  ),
                ),
                Expanded(
                  child: TextButton(
                    onPressed: () => setState(() => _currentTab = 1),
                    child: Text(
                      'Manage Users',
                      style: TextStyle(
                        color: _currentTab == 1 ? const Color(0xFFA855F7) : Colors.white70,
                        fontWeight: _currentTab == 1 ? FontWeight.bold : FontWeight.normal,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: _currentTab == 0
                ? ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: courseProv.courses.length,
                    itemBuilder: (context, idx) {
                      final c = courseProv.courses[idx];
                      return Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        child: ListTile(
                          title: Text(c['title'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                          subtitle: Text(c['description'] ?? '', maxLines: 2, style: const TextStyle(color: Color(0xFF9CA3AF))),
                          trailing: IconButton(
                            icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
                            onPressed: () => _deleteCourse(c['_id'] ?? c['id']),
                          ),
                        ),
                      );
                    },
                  )
                : _isLoadingUsers
                    ? const Center(child: CircularProgressIndicator())
                    : ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: _usersList.length,
                        itemBuilder: (context, idx) {
                          final u = _usersList[idx];
                          return Card(
                            margin: const EdgeInsets.only(bottom: 12),
                            child: ListTile(
                              title: Row(
                                children: [
                                  Text(u['username'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: u['role'] == 'admin' ? Colors.redAccent.withOpacity(0.15) : Colors.purple.withOpacity(0.15),
                                      borderRadius: BorderRadius.circular(4),
                                    ),
                                    child: Text(
                                      u['role']?.toString().toUpperCase() ?? '',
                                      style: TextStyle(
                                        fontSize: 10,
                                        color: u['role'] == 'admin' ? Colors.redAccent : const Color(0xFFA855F7),
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              subtitle: Text(
                                '${u['email']}\nStreak: ${u['streak'] ?? 0} days | Focus: ${u['avgFocus'] ?? 85}% | Hours: ${u['studyHours'] ?? 0} hrs',
                                style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 12),
                              ),
                              trailing: IconButton(
                                icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
                                onPressed: u['username'] == auth.user?['username']
                                    ? null // can't delete self
                                    : () => _deleteUser(u['id'] ?? u['_id']),
                              ),
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _currentTab == 0 ? _showAddCourseDialog : _showAddUserDialog,
        backgroundColor: const Color(0xFFA855F7),
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}
