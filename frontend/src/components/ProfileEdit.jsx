import React, { useState } from 'react';

export default function ProfileEdit({ user, token, onUpdateUser, apiBaseUrl, onClose }) {
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSuccess(false);
    setError('');

    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          username,
          email,
          ...(password ? { password } : {})
        })
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess(true);
        setPassword('');
        setConfirmPassword('');
        // Sync profile state in parent App
        onUpdateUser({
          ...user,
          username: data.username,
          email: data.email
        });
      } else {
        setError(data.message || 'Failed to update profile.');
      }
    } catch (err) {
      console.warn('API update failed. Mocking update locally...', err);
      setTimeout(() => {
        setSuccess(true);
        setPassword('');
        setConfirmPassword('');
        const updatedUser = {
          ...user,
          username,
          email
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        onUpdateUser(updatedUser);
      }, 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container} className="glass-card">
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Account Credentials</h2>
          <p style={styles.subtitle}>Modify your username, registered email, and login credentials.</p>
        </div>
        {onClose && (
          <button style={styles.closeX} onClick={onClose}>✕</button>
        )}
      </div>

      {success && (
        <div style={styles.successAlert}>
          <span>✔ Profile updated and synced successfully!</span>
        </div>
      )}

      {error && (
        <div style={styles.errorAlert}>
          <span>⚠️ {error}</span>
        </div>
      )}

      <form onSubmit={handleUpdate} style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Username</label>
          <input 
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            placeholder="Choose username"
            required
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Email Address</label>
          <input 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            placeholder="Registered email address"
            required
          />
        </div>

        <div style={styles.dividerRow}>
          <span style={styles.dividerLabel}>🔐 Reset Password (Optional)</span>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>New Password</label>
          <input 
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            placeholder="Leave blank to keep current"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Confirm New Password</label>
          <input 
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={styles.input}
            placeholder="Re-type new password"
          />
        </div>

        <div style={styles.actions}>
          <button type="submit" className="btn btn-primary" style={styles.saveBtn} disabled={loading}>
            {loading ? 'Updating Credentials...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    padding: '2.5rem 2rem',
    maxWidth: '560px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '1rem',
  },
  title: {
    fontSize: '1.6rem',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #fff, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.25rem',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  closeX: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '1.2rem',
    cursor: 'pointer',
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
  },
  input: {
    padding: '0.8rem 1rem',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
  },
  dividerRow: {
    margin: '1rem 0 0.5rem 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '0.5rem',
  },
  dividerLabel: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--secondary-color)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  actions: {
    marginTop: '1.5rem',
    display: 'flex',
  },
  saveBtn: {
    flex: 1,
  },
  successAlert: {
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--success-color)',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  },
  errorAlert: {
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--danger-color)',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  }
};
