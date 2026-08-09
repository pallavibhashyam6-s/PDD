import React, { useState } from 'react';

export default function LoginRegister({ onAuthSuccess, apiBaseUrl }) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [learningStyle, setLearningStyle] = useState('Interactive');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin 
      ? { email, password }
      : { username, email, password, learningStyle };

    try {
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok) {
        // If logged in as admin mode but user returned isn't an admin, reject access
        if (isAdminMode && data.user.role !== 'admin') {
          setError('Access denied: You do not have administrator permissions.');
        } else {
          onAuthSuccess(data.token, data.user);
        }
      } else {
        setError(data.message || 'Authentication failed. Please try again.');
      }
    } catch (err) {
      console.warn('Backend server connection failed. Triggering offline fallback simulation...', err);
      setTimeout(() => {
        const isMockAdmin = isAdminMode && (email.toLowerCase() === 'admin' && password === 'admin');
        if (isAdminMode && !isMockAdmin) {
          setError('Invalid administrator credentials (use admin / admin for demo).');
        } else {
          const mockUser = {
            id: isMockAdmin ? 'mock_admin_001' : 'mock_user_123',
            username: isMockAdmin ? 'admin' : (username || email.split('@')[0] || 'Demo Student'),
            email: isMockAdmin ? 'admin@smartlearning.edu' : (email || 'student@smartlearning.edu'),
            role: isMockAdmin ? 'admin' : 'user',
            preferences: {
              learningStyle: learningStyle,
              dailyTargetSeconds: 3600
            }
          };
          onAuthSuccess('mock_jwt_token_xyz', mockUser);
        }
      }, 800);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.backgroundDeco1}></div>
      <div style={styles.backgroundDeco2}></div>
      
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoContainer}>
            <span style={styles.logoIcon}>🧠</span>
            <h1 style={styles.title}>Smart Learning</h1>
          </div>
          <p style={styles.subtitle}>AI-Based Emotion & Attention Monitoring</p>
        </div>

        {/* Portal Switcher */}
        <div style={styles.portalToggleContainer}>
          <button 
            style={{
              ...styles.portalToggleBtn,
              backgroundColor: !isAdminMode ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              borderColor: !isAdminMode ? 'var(--primary-color)' : 'transparent',
              color: !isAdminMode ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setIsAdminMode(false); setIsLogin(true); setError(''); }}
          >
            🎓 Student Portal
          </button>
          <button 
            style={{
              ...styles.portalToggleBtn,
              backgroundColor: isAdminMode ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              borderColor: isAdminMode ? 'var(--primary-color)' : 'transparent',
              color: isAdminMode ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setIsAdminMode(true); setIsLogin(true); setError(''); }}
          >
            🛡️ Admin Console
          </button>
        </div>

        {/* Authentication Mode Tabs (only in student mode) */}
        {!isAdminMode && (
          <div style={styles.tabs}>
            <button 
              style={{
                ...styles.tab,
                color: isLogin ? '#fff' : 'var(--text-muted)',
                borderBottom: isLogin ? '2px solid var(--primary-color)' : '2px solid transparent'
              }}
              onClick={() => { setIsLogin(true); setError(''); }}
            >
              Sign In
            </button>
            <button 
              style={{
                ...styles.tab,
                color: !isLogin ? '#fff' : 'var(--text-muted)',
                borderBottom: !isLogin ? '2px solid var(--primary-color)' : '2px solid transparent'
              }}
              onClick={() => { setIsLogin(false); setError(''); }}
            >
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div style={styles.errorAlert}>
            <span style={{ fontSize: '1.1rem' }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && !isAdminMode && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Username</label>
              <input 
                type="text" 
                placeholder="e.g. ksarab" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={styles.input}
                required
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>
              {isAdminMode ? 'Admin Username or Email' : 'Email Address'}
            </label>
            <input 
              type={isAdminMode ? "text" : "email"} 
              placeholder={isAdminMode ? "e.g. admin" : "you@example.com"} 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          {!isLogin && !isAdminMode && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Preferred Learning Style</label>
              <select 
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                style={styles.select}
              >
                <option value="Interactive">Interactive (Quizzes + Breaks)</option>
                <option value="Visual">Visual (Simplified + Diagrams)</option>
                <option value="Textual">Textual (Comprehensive Readings)</option>
              </select>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={styles.submitBtn} 
            disabled={loading}
          >
            {loading ? (
              <span style={styles.spinner}></span>
            ) : (
              isAdminMode 
                ? 'Authenticate Admin' 
                : (isLogin ? 'Enter Learning Space' : 'Register Account')
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            Secured client-side face scanning. Webcam feed is processed locally and never stored on servers.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-primary)',
    position: 'relative',
    overflow: 'hidden',
    padding: '1.5rem',
  },
  backgroundDeco1: {
    position: 'absolute',
    width: '500px',
    height: '500px',
    background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
    top: '-10%',
    left: '-10%',
    zIndex: 0,
    animation: 'pulse-glow 8s ease-in-out infinite',
  },
  backgroundDeco2: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    background: 'radial-gradient(circle, var(--secondary-glow) 0%, transparent 70%)',
    bottom: '-15%',
    right: '-10%',
    zIndex: 0,
    animation: 'pulse-glow 12s ease-in-out infinite alternate',
  },
  card: {
    width: '100%',
    maxWidth: '480px',
    padding: '2.5rem 2rem',
    zIndex: 10,
    position: 'relative',
  },
  header: {
    textAlign: 'center',
    marginBottom: '1.5rem',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    marginBottom: '0.5rem',
  },
  logoIcon: {
    fontSize: '2.2rem',
    background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #fff 40%, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    letterSpacing: '0.02em',
  },
  portalToggleContainer: {
    display: 'flex',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '30px',
    padding: '4px',
    marginBottom: '1.5rem',
  },
  portalToggleBtn: {
    flex: 1,
    padding: '0.6rem 0.5rem',
    border: '1px solid transparent',
    borderRadius: '30px',
    fontSize: '0.85rem',
    fontWeight: '700',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'var(--transition-fast)',
    outline: 'none',
  },
  tabs: {
    display: 'flex',
    marginBottom: '1.5rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  tab: {
    flex: 1,
    padding: '0.75rem',
    background: 'none',
    border: 'none',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'var(--transition-fast)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    paddingLeft: '0.25rem',
  },
  input: {
    padding: '0.85rem 1rem',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'var(--transition-fast)',
    '::placeholder': {
      color: 'var(--text-muted)',
    }
  },
  select: {
    padding: '0.85rem 1rem',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'var(--transition-fast)',
  },
  submitBtn: {
    marginTop: '0.5rem',
    padding: '0.9rem',
    fontSize: '1rem',
  },
  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--danger-color)',
    fontSize: '0.85rem',
    marginBottom: '1.25rem',
  },
  spinner: {
    display: 'inline-block',
    width: '1.5rem',
    height: '1.5rem',
    border: '3px solid rgba(255,255,255,0.3)',
    borderRadius: '50%',
    borderTopColor: '#fff',
    animation: 'spin 1s ease-in-out infinite',
  },
  footer: {
    marginTop: '2rem',
    textAlign: 'center',
  },
  footerText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  }
};

// Add standard keyframe rules to header style injection if needed
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    input:focus, select:focus {
      border-color: var(--border-active) !important;
      box-shadow: 0 0 10px var(--primary-glow) !important;
      background-color: rgba(255, 255, 255, 0.05) !important;
    }
    select option {
      background-color: #13151c !important;
      color: #f3f4f6 !important;
    }
  `;
  document.head.appendChild(style);
}
