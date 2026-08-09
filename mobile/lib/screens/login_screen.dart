import 'package:flutter/material';
import 'package:provider/provider.dart';
import '../services/api_service.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _usernameController = TextEditingController();
  
  bool _isAdminMode = false;
  bool _isLogin = true;
  String _learningStyle = 'Interactive';

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);

    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment(-0.8, -0.8),
            radius: 1.2,
            colors: [
              Color(0x15A855F7),
              Color(0xFF0B0C10),
            ],
          ),
        ),
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24.0),
            child: Card(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
                side: BorderSide(color: Colors.white.withOpacity(0.05)),
              ),
              child: Padding(
                padding: const EdgeInsets.all(28.0),
                child: Form(
                  key: _formKey,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Center(
                        child: Text('🧠', style: TextStyle(fontSize: 48)),
                      ),
                      const SizedBox(height: 8),
                      Center(
                        child: Text(
                          'Smart Learning',
                          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontSize: 28),
                        ),
                      ),
                      const Center(
                        child: Text(
                          'AI-Based Attention Monitor',
                          style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 13),
                        ),
                      ),
                      const SizedBox(height: 24),

                      // Portal Switch
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: () => setState(() {
                                _isAdminMode = false;
                                _isLogin = true;
                              }),
                              style: OutlinedButton.styleFrom(
                                side: BorderSide(
                                  color: !_isAdminMode ? const Color(0xFFA855F7) : Colors.transparent,
                                ),
                                backgroundColor: !_isAdminMode ? const Color(0x26A855F7) : Colors.transparent,
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(30)),
                              ),
                              child: const Text('🎓 Student', style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: OutlinedButton(
                              onPressed: () => setState(() {
                                _isAdminMode = true;
                                _isLogin = true;
                              }),
                              style: OutlinedButton.styleFrom(
                                side: BorderSide(
                                  color: _isAdminMode ? const Color(0xFFA855F7) : Colors.transparent,
                                ),
                                backgroundColor: _isAdminMode ? const Color(0x26A855F7) : Colors.transparent,
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(30)),
                              ),
                              child: const Text('🛡️ Admin', style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),
                      
                      // Tabs (only visible in student mode)
                      if (!_isAdminMode) ...[
                        Row(
                          children: [
                            Expanded(
                              child: TextButton(
                                onPressed: () => setState(() => _isLogin = true),
                                style: TextButton.styleFrom(
                                  foregroundColor: _isLogin ? Colors.white : const Color(0xFF6B7280),
                                ),
                                child: Column(
                                  children: [
                                    const Text('Sign In', style: TextStyle(fontWeight: FontWeight.bold)),
                                    if (_isLogin)
                                      Container(
                                        height: 2,
                                        color: Theme.of(context).colorScheme.primary,
                                        margin: const EdgeInsets.only(top: 4),
                                      )
                                  ],
                                ),
                              ),
                            ),
                            Expanded(
                              child: TextButton(
                                onPressed: () => setState(() => _isLogin = false),
                                style: TextButton.styleFrom(
                                  foregroundColor: !_isLogin ? Colors.white : const Color(0xFF6B7280),
                                ),
                                child: Column(
                                  children: [
                                    const Text('Register', style: TextStyle(fontWeight: FontWeight.bold)),
                                    if (!_isLogin)
                                      Container(
                                        height: 2,
                                        color: Theme.of(context).colorScheme.primary,
                                        margin: const EdgeInsets.only(top: 4),
                                      )
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 20),
                      ],

                      if (!_isLogin && !_isAdminMode) ...[
                        TextFormField(
                          controller: _usernameController,
                          style: const TextStyle(color: Colors.white),
                          decoration: _inputDecoration('Username', Icons.person_outline),
                          validator: (v) => v!.isEmpty ? 'Enter username' : null,
                        ),
                        const SizedBox(height: 16),
                      ],
                      TextFormField(
                        controller: _emailController,
                        style: const TextStyle(color: Colors.white),
                        decoration: _inputDecoration(
                          _isAdminMode ? 'Admin Username or Email' : 'Email Address', 
                          Icons.mail_outline
                        ),
                        validator: (v) => v!.isEmpty ? 'Required field' : null,
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _passwordController,
                        style: const TextStyle(color: Colors.white),
                        decoration: _inputDecoration('Password', Icons.lock_outline),
                        obscureText: true,
                        validator: (v) => v!.length < 4 ? 'Enter password (min 4 chars)' : null,
                      ),
                      const SizedBox(height: 16),
                      if (!_isLogin && !_isAdminMode) ...[
                        DropdownButtonFormField<String>(
                          value: _learningStyle,
                          dropdownColor: const Color(0xFF131520),
                          decoration: _inputDecoration('Learning Style', Icons.psychology_outlined),
                          items: const [
                            DropdownMenuItem(value: 'Interactive', child: Text('Interactive', style: TextStyle(color: Colors.white))),
                            DropdownMenuItem(value: 'Visual', child: Text('Visual', style: TextStyle(color: Colors.white))),
                            DropdownMenuItem(value: 'Textual', child: Text('Textual', style: TextStyle(color: Colors.white))),
                          ],
                          onChanged: (v) => setState(() => _learningStyle = v!),
                        ),
                        const SizedBox(height: 24),
                      ],

                      ElevatedButton(
                        onPressed: auth.isLoading
                            ? null
                            : () async {
                                if (_formKey.currentState!.validate()) {
                                  bool success;
                                  if (_isLogin) {
                                    success = await auth.login(
                                      _emailController.text.trim(),
                                      _passwordController.text.trim(),
                                    );
                                    if (success && _isAdminMode && auth.user?['role'] != 'admin') {
                                      auth.logout(); // log out since not an admin
                                      if (mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          const SnackBar(
                                            content: Text('Access denied: You do not have administrator permissions.'),
                                            backgroundColor: Colors.redAccent,
                                          ),
                                        );
                                      }
                                      return;
                                    }
                                  } else {
                                    success = await auth.register(
                                      _usernameController.text.trim(),
                                      _emailController.text.trim(),
                                      _passwordController.text.trim(),
                                      _learningStyle,
                                    );
                                  }
                                  if (success && mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text(_isLogin 
                                          ? 'Successfully authenticated!' 
                                          : 'Profile registered successfully!'
                                        ),
                                        backgroundColor: Colors.purple,
                                      ),
                                    );
                                  }
                                }
                              },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Theme.of(context).colorScheme.primary,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        child: auth.isLoading
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                              )
                            : Text(
                                _isAdminMode 
                                  ? 'Authenticate Admin' 
                                  : (_isLogin ? 'Enter Workspace' : 'Create Profile')
                              ),
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'Webcam attention analysis takes place locally on this device.',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: Color(0xFF6B7280), fontSize: 11),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String label, IconData icon) {
    return InputDecoration(
      labelText: label,
      prefixIcon: Icon(icon, color: const Color(0xFF9CA3AF)),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: BorderSide(color: Colors.white.withOpacity(0.05)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: BorderSide(color: Colors.white.withOpacity(0.05)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: BorderSide(color: Theme.of(context).colorScheme.primary.withOpacity(0.5)),
      ),
      filled: true,
      fillColor: Colors.white.withOpacity(0.02),
      labelStyle: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 14),
    );
  }
}
