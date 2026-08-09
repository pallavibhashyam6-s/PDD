import React, { useState } from 'react';

export default function SettingsPanel({ user, token, onUpdateUser, apiBaseUrl, onClose }) {
  const [learningStyle, setLearningStyle] = useState(user?.preferences?.learningStyle || 'Interactive');
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(
    Math.round((user?.preferences?.dailyTargetSeconds || 3600) / 60)
  );
  
  // Calibration telemetry settings
  const [gazeSensitivity, setGazeSensitivity] = useState(
    parseFloat(localStorage.getItem('calib_gaze_sensitivity') || '0.6')
  );
  const [movementThreshold, setMovementThreshold] = useState(
    parseInt(localStorage.getItem('calib_movement_threshold') || '45')
  );
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    // Save calibration details locally in localStorage
    localStorage.setItem('calib_gaze_sensitivity', gazeSensitivity.toString());
    localStorage.setItem('calib_movement_threshold', movementThreshold.toString());

    // Save profile configurations to the Backend API
    const targetSeconds = dailyTargetMinutes * 60;
    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          learningStyle,
          dailyTargetSeconds: targetSeconds
        })
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess(true);
        // Sync profile locally in App state
        onUpdateUser({
          ...user,
          preferences: data.preferences
        });
      } else {
        setError(data.message || 'Failed to update settings.');
      }
    } catch (err) {
      console.warn('API update failed. Saving configurations in offline mode...', err);
      // Offline fallback success
      setTimeout(() => {
        setSuccess(true);
        const updatedUser = {
          ...user,
          preferences: {
            learningStyle,
            dailyTargetSeconds: targetSeconds
          }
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
          <h2 style={styles.title}>System Settings & Calibration</h2>
          <p style={styles.subtitle}>Calibrate the computer-vision sensitivity metrics and study profile targets.</p>
        </div>
        {onClose && (
          <button style={styles.closeX} onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      {success && (
        <div style={styles.successAlert}>
          <span>✔ Configurations saved and calibrated successfully!</span>
        </div>
      )}

      {error && (
        <div style={styles.errorAlert}>
          <span>⚠️ {error}</span>
        </div>
      )}

      <form onSubmit={handleSave} style={styles.form}>
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🎓 Pedagogical Settings</h3>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Preferred Learning Style</label>
            <select 
              value={learningStyle}
              onChange={(e) => setLearningStyle(e.target.value)}
              className="select-custom"
              style={styles.select}
            >
              <option value="Interactive">Interactive (Active Quizzes & Cognitive Breaks)</option>
              <option value="Visual">Visual (Simplified Readings & Graph Coordinates)</option>
              <option value="Textual">Textual (Full Readings & Standard Layouts)</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Daily Attention Target (Minutes)</label>
            <input 
              type="number" 
              value={dailyTargetMinutes}
              onChange={(e) => setDailyTargetMinutes(Math.max(1, parseInt(e.target.value) || 1))}
              style={styles.input}
              min="1"
              max="480"
              required
            />
          </div>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🔬 Biometric Tracker Calibration</h3>
          <p style={styles.sectionDesc}>Adjust the threshold parameters for AI distraction and gaze logging.</p>

          <div style={styles.inputGroup}>
            <div style={styles.sliderLabelRow}>
              <label style={styles.label}>Gaze Drift Sensitivity</label>
              <span style={styles.sliderValue}>{Math.round(gazeSensitivity * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0.1" 
              max="1.0" 
              step="0.05"
              value={gazeSensitivity}
              onChange={(e) => setGazeSensitivity(parseFloat(e.target.value))}
              style={styles.slider}
            />
            <span style={styles.helpText}>Lower values reduce sensitivity to gaze drift. Higher values penalize looking away faster.</span>
          </div>

          <div style={styles.inputGroup}>
            <div style={styles.sliderLabelRow}>
              <label style={styles.label}>Distraction Movement Limit</label>
              <span style={styles.sliderValue}>{movementThreshold} mA</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="80" 
              step="5"
              value={movementThreshold}
              onChange={(e) => setMovementThreshold(parseInt(e.target.value))}
              style={styles.slider}
            />
            <span style={styles.helpText}>Movement delta value above which attention tracker records the user as fidgeting or distracted.</span>
          </div>
        </div>

        <div style={styles.actions}>
          <button type="submit" className="btn btn-primary" style={styles.saveBtn} disabled={loading}>
            {loading ? 'Saving Calibration...' : 'Apply & Save Settings'}
          </button>
          {onClose && (
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Back to Hub
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    padding: '2.5rem 2rem',
    maxWidth: '720px',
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
    padding: '0.25rem',
    transition: 'var(--transition-fast)',
    ':hover': {
      color: '#fff',
    }
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    backgroundColor: 'rgba(255,255,255,0.01)',
    padding: '1.5rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid rgba(255,255,255,0.02)',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '0.25rem',
  },
  sectionDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginTop: '-0.75rem',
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
  select: {
    padding: '0.8rem 1rem',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
  },
  sliderLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderValue: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'var(--secondary-color)',
    fontFamily: 'var(--font-display)',
  },
  slider: {
    width: '100%',
    accentColor: 'var(--primary-color)',
    height: '6px',
    borderRadius: '999px',
    cursor: 'pointer',
  },
  helpText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    lineHeight: '1.3',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1.5rem',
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
