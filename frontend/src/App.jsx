import React, { useState, useEffect, useCallback } from 'react';
import LoginRegister from './components/LoginRegister';
import AttentionTracker from './components/AttentionTracker';
import AdaptiveCoursePlayer from './components/AdaptiveCoursePlayer';
import AnalyticsPanel from './components/AnalyticsPanel';
import coursesData from './coursesData';
import LandingPage from './components/LandingPage';
import SettingsPanel from './components/SettingsPanel';
import LeaderboardHub from './components/LeaderboardHub';
import ProfileEdit from './components/ProfileEdit';
import AboutFaq from './components/AboutFaq';
import AdminDashboard from './components/AdminDashboard';

const API_BASE_URL = 'https://pdd-vvys.onrender.com';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [showLanding, setShowLanding] = useState(!token);
  const [courses, setCourses] = useState([]);
  const [activeCourse, setActiveCourse] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, analytics, leaderboard, settings
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Real-time attention state tracked globally
  const [currentFocus, setCurrentFocus] = useState(100);
  const [currentEmotion, setCurrentEmotion] = useState('Focused');

  // Sync token to API headers
  const getHeaders = useCallback(() => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }, [token]);

  // Fetch Courses list
  const fetchCourses = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`);
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback courses catalog list.', err);
      // Fallback local seed catalog
      setCourses(coursesData);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  // Fetch History Analytics
  const fetchAnalytics = useCallback(async () => {
    if (!token) return;
    setLoadingAnalytics(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/sessions/history`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAnalyticsData(data);
      }
    } catch (err) {
      console.warn('Backend offline, using fallback simulated history data.', err);
      // Fallback local session history
      const savedHistory = JSON.parse(localStorage.getItem('mock_sessions_history') || '[]');
      
      let totalDurationSeconds = savedHistory.reduce((acc, item) => acc + (item.durationSeconds || 0), 0);
      let sumFocus = savedHistory.reduce((acc, item) => acc + (item.averageFocusScore || 0), 0);
      let averageFocus = savedHistory.length > 0 ? Math.round(sumFocus / savedHistory.length) : 0;
      
      let emotionPercentages = { Focused: 55, Bored: 20, Confused: 15, Sleepy: 10 };
      if (savedHistory.length > 0) {
        // Calculate mock dominant logs counts
        const flatEmotions = savedHistory.flatMap(s => s.logs.map(l => l.detectedEmotion));
        if (flatEmotions.length > 0) {
          const counts = { Focused: 0, Bored: 0, Confused: 0, Sleepy: 0 };
          flatEmotions.forEach(e => counts[e]++);
          Object.keys(counts).forEach(k => {
            emotionPercentages[k] = Math.round((counts[k] / flatEmotions.length) * 100);
          });
        }
      }

      const recentSessionsForGraph = savedHistory.slice(0, 7).reverse().map(sess => ({
        date: new Date(sess.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        focus: sess.averageFocusScore,
        durationMinutes: Math.round((sess.durationSeconds || 0) / 60),
        courseName: sess.courseName || 'AI & Machine Learning Concepts'
      }));

      setAnalyticsData({
        summary: {
          totalSessions: savedHistory.length,
          totalDurationSeconds,
          averageFocus,
          emotionPercentages
        },
        recentSessionsForGraph,
        sessions: savedHistory
      });
    } finally {
      setLoadingAnalytics(false);
    }
  }, [token, getHeaders]);

  useEffect(() => {
    if (token) {
      fetchCourses();
      fetchAnalytics();
    }
  }, [token, fetchCourses, fetchAnalytics]);

  // Auth Callbacks
  const handleAuthSuccess = (newToken, authUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(authUser));
    setToken(newToken);
    setUser(authUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setActiveCourse(null);
    setActiveSession(null);
    setShowLanding(true);
  };

  // Start Class Study Session
  const handleStartCourse = async (course) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sessions/start`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ courseId: course._id })
      });
      const data = await res.json();
      if (res.ok) {
        setActiveSession(data);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.warn('API Start connection failed, running offline mock session.', err);
      setActiveSession({
        _id: 'mock_session_' + Date.now(),
        courseId: course._id,
        courseName: course.title,
        startTime: new Date().toISOString(),
        logs: []
      });
    }
    setActiveCourse(course);
  };

  // Callback from AttentionTracker to push logs
  const handleFocusLog = useCallback(async (focusScore, detectedEmotion, movementDelta) => {
    // Keep local states updated
    setCurrentFocus(focusScore);
    setCurrentEmotion(detectedEmotion);

    if (!activeSession) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/sessions/${activeSession._id}/log`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ focusScore, detectedEmotion, movementDelta })
      });
      const data = await res.json();
      if (res.ok && activeSession) {
        setActiveSession(prev => {
          if (!prev) return null;
          return {
            ...prev,
            averageFocusScore: data.averageFocusScore
          };
        });
      }
    } catch (err) {
      // Offline mock logging
      console.log(`[Offline Telemetry Log]: Focus ${focusScore}% | State ${detectedEmotion} | Activity ${movementDelta}`);
      setActiveSession(prev => {
        if (!prev) return null;
        const newLogs = [...(prev.logs || []), {
          focusScore,
          detectedEmotion,
          movementDelta,
          timestamp: new Date().toISOString()
        }];
        const sumFocus = newLogs.reduce((acc, item) => acc + item.focusScore, 0);
        const avgFocus = Math.round(sumFocus / newLogs.length);
        return {
          ...prev,
          averageFocusScore: avgFocus,
          logs: newLogs
        };
      });
    }
  }, [activeSession, getHeaders]);

  // End Class Study Session
  const handleEndCourse = async () => {
    if (!activeSession) return;

    try {
      await fetch(`${API_BASE_URL}/api/sessions/${activeSession._id}/end`, {
        method: 'POST',
        headers: getHeaders()
      });
    } catch (err) {
      console.warn('API End connection failed. Finalizing session logs locally...', err);
      // Save mockup details into localStorage for persistent simulation metrics
      const savedHistory = JSON.parse(localStorage.getItem('mock_sessions_history') || '[]');
      const endTime = new Date().toISOString();
      const durationSeconds = Math.round((new Date(endTime) - new Date(activeSession.startTime)) / 1000);
      
      const finishedMockSession = {
        ...activeSession,
        endTime,
        durationSeconds,
        averageFocusScore: activeSession.averageFocusScore || 85
      };

      savedHistory.unshift(finishedMockSession);
      localStorage.setItem('mock_sessions_history', JSON.stringify(savedHistory));
    }

    setActiveCourse(null);
    setActiveSession(null);
    fetchAnalytics(); // Refresh graphs
  };

  // Render Landing Page if not logged in and showLanding is true
  if (showLanding && !token) {
    return <LandingPage onEnterSpace={() => setShowLanding(false)} />;
  }

  // Render Login screen if token is empty
  if (!token) {
    return <LoginRegister onAuthSuccess={handleAuthSuccess} apiBaseUrl={API_BASE_URL} />;
  }

  // Intercept layout if logged in as administrator
  if (user && user.role === 'admin') {
    return (
      <AdminDashboard 
        admin={user} 
        token={token} 
        apiBaseUrl={API_BASE_URL} 
        onLogout={handleLogout} 
      />
    );
  }

  // Calculate daily focus target metrics
  const targetSec = user?.preferences?.dailyTargetSeconds || 3600;
  const loggedSec = analyticsData?.summary?.totalDurationSeconds || 0;
  const targetPct = Math.min(100, Math.round((loggedSec / targetSec) * 100));

  return (
    <div className="dashboard-grid">
      {/* Sidebar Navigation */}
      <aside style={styles.sidebar} className="glass-card">
        <div style={styles.profileBox}>
          <div style={styles.avatar}>
            <span style={styles.avatarIcon}>🎓</span>
          </div>
          <div style={styles.profileDetails}>
            <h4 style={styles.profileName}>{user?.username || 'Student User'}</h4>
            <span style={styles.profileMail}>{user?.email}</span>
          </div>
        </div>

        {/* Live Attention Webcam feed integrated into the sidebar */}
        <div style={styles.trackerWidget}>
          <AttentionTracker 
            onFocusLog={handleFocusLog} 
            isSessionActive={!!activeSession} 
          />
        </div>

        <nav style={styles.navMenu}>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'dashboard' && !activeCourse ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'dashboard' && !activeCourse ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'dashboard' && !activeCourse ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('dashboard'); setActiveCourse(null); }}
          >
            📚 Lessons Space
          </button>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'analytics' && !activeCourse ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'analytics' && !activeCourse ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'analytics' && !activeCourse ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('analytics'); setActiveCourse(null); }}
          >
            📊 Analytics Matrix
          </button>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'leaderboard' && !activeCourse ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'leaderboard' && !activeCourse ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'leaderboard' && !activeCourse ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('leaderboard'); setActiveCourse(null); }}
          >
            🏆 Leaderboard Streaks
          </button>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'settings' && !activeCourse ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'settings' && !activeCourse ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'settings' && !activeCourse ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('settings'); setActiveCourse(null); }}
          >
            ⚙ Settings & Calib
          </button>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'profile' && !activeCourse ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'profile' && !activeCourse ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'profile' && !activeCourse ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('profile'); setActiveCourse(null); }}
          >
            👤 Edit Credentials
          </button>
          <button 
            style={{
              ...styles.navItem,
              backgroundColor: activeTab === 'about' && !activeCourse ? 'var(--primary-glow)' : 'transparent',
              borderColor: activeTab === 'about' && !activeCourse ? 'var(--border-active)' : 'transparent',
              color: activeTab === 'about' && !activeCourse ? '#fff' : 'var(--text-secondary)'
            }}
            onClick={() => { setActiveTab('about'); setActiveCourse(null); }}
          >
            ℹ️ Platform Info & FAQs
          </button>
        </nav>

        <div style={styles.sidebarFooter}>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            🚪 Sign Out Space
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        {activeCourse ? (
          <AdaptiveCoursePlayer 
            course={activeCourse} 
            focusScore={currentFocus} 
            emotion={currentEmotion} 
            onSessionLog={handleFocusLog}
            onSessionEnd={handleEndCourse}
            activeSessionId={activeSession?._id}
          />
        ) : activeTab === 'analytics' ? (
          <div style={styles.contentWrapper}>
            <div style={styles.mainHeader}>
              <h1 style={styles.mainTitle}>Attention Analytics</h1>
              <p style={styles.mainDesc}>Biometric logs, focus scores, and learning performance tracking indicators.</p>
            </div>
            {loadingAnalytics ? (
              <div style={styles.loaderContainer}><span className="spinner"></span></div>
            ) : (
              <AnalyticsPanel analyticsData={analyticsData} onClose={() => setActiveTab('dashboard')} />
            )}
          </div>
        ) : activeTab === 'leaderboard' ? (
          <div style={styles.contentWrapper}>
            <LeaderboardHub 
              user={user} 
              token={token} 
              apiBaseUrl={API_BASE_URL} 
              analyticsData={analyticsData} 
              onClose={() => setActiveTab('dashboard')} 
            />
          </div>
        ) : activeTab === 'settings' ? (
          <div style={styles.contentWrapper}>
            <SettingsPanel 
              user={user} 
              token={token} 
              onUpdateUser={setUser} 
              apiBaseUrl={API_BASE_URL} 
              onClose={() => setActiveTab('dashboard')} 
            />
          </div>
        ) : activeTab === 'profile' ? (
          <div style={styles.contentWrapper}>
            <ProfileEdit 
              user={user} 
              token={token} 
              onUpdateUser={setUser} 
              apiBaseUrl={API_BASE_URL} 
              onClose={() => setActiveTab('dashboard')} 
            />
          </div>
        ) : activeTab === 'about' ? (
          <div style={styles.contentWrapper}>
            <AboutFaq onClose={() => setActiveTab('dashboard')} />
          </div>
        ) : (
          <div style={styles.contentWrapper}>
            {/* Dashboard Course Catalog */}
            <div style={styles.mainHeader}>
              <h1 style={styles.mainTitle}>Adaptive Learning Hub</h1>
              <p style={styles.mainDesc}>Choose a concept to study. The platform will automatically adjust structure based on your biometric tracking.</p>
            </div>

            {/* Daily study target goal progress gauge */}
            <div className="glass-card" style={styles.goalCard}>
              <div style={styles.goalInfo}>
                <div>
                  <h3 style={styles.goalTitle}>Daily Attention Goal Progress</h3>
                  <p style={styles.goalDesc}>Target: {Math.round(targetSec/60)} study minutes. Current: {Math.round(loggedSec/60)} minutes.</p>
                </div>
                <span style={styles.goalPctText}>{targetPct}%</span>
              </div>
              <div style={styles.goalTrack}>
                <div style={{ ...styles.goalBar, width: `${targetPct}%` }}></div>
              </div>
            </div>

            {loadingCourses ? (
              <div style={styles.loaderContainer}><span className="spinner"></span></div>
            ) : (
              <div style={styles.catalogGrid}>
                {courses.map((course) => (
                  <div key={course._id} className="glass-card glass-card-interactive" style={styles.courseCard}>
                    <div style={styles.courseHeader}>
                      <span style={{
                        ...styles.difficultyBadge,
                        backgroundColor: course.difficulty === 'Beginner' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)',
                        color: course.difficulty === 'Beginner' ? 'var(--success-color)' : 'var(--primary-color)'
                      }}>
                        {course.difficulty}
                      </span>
                      <span style={styles.segmentCount}>{course.sections.length} Modules</span>
                    </div>

                    <h3 style={styles.cardCourseTitle}>{course.title}</h3>
                    <p style={styles.cardCourseDesc}>{course.description}</p>

                    <button 
                      className="btn btn-accent" 
                      onClick={() => handleStartCourse(course)}
                      style={styles.studyBtn}
                    >
                      Initialize Session
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  sidebar: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.25rem 1.5rem',
    borderRadius: '0 var(--radius-lg) var(--radius-lg) 0',
    backgroundColor: 'var(--bg-secondary)',
    borderRight: '1px solid rgba(255, 255, 255, 0.05)',
    borderTop: 'none',
    borderBottom: 'none',
    borderLeft: 'none',
    overflowY: 'auto',
  },
  profileBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '1rem',
  },
  avatar: {
    width: '45px',
    height: '45px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--primary-glow) 0%, var(--secondary-glow) 100%)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: '1.3rem',
  },
  profileDetails: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  profileName: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  profileMail: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1.5rem',
  },
  navItem: {
    padding: '0.7rem 1.25rem',
    background: 'none',
    border: '1px solid transparent',
    borderRadius: '30px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'var(--transition-fast)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  trackerWidget: {
    marginBottom: '1rem',
  },
  sidebarFooter: {
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1.25rem',
  },
  logoutBtn: {
    width: '100%',
    padding: '0.75rem 1rem',
    backgroundColor: 'transparent',
    border: '1px solid rgba(239, 68, 68, 0.15)',
    borderRadius: '30px',
    color: 'var(--danger-color)',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'var(--transition-fast)',
    ':hover': {
      backgroundColor: 'rgba(239, 68, 68, 0.05)',
    }
  },
  contentWrapper: {
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  mainHeader: {
    marginBottom: '0.5rem',
  },
  mainTitle: {
    fontSize: '2rem',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #fff 40%, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.35rem',
  },
  mainDesc: {
    color: 'var(--text-secondary)',
    fontSize: '0.95rem',
  },
  goalCard: {
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  goalInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalTitle: {
    fontSize: '1rem',
    fontWeight: '700',
  },
  goalDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  goalPctText: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: '800',
    color: 'var(--secondary-color)',
  },
  goalTrack: {
    width: '100%',
    height: '6px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '999px',
    overflow: 'hidden',
  },
  goalBar: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))',
    borderRadius: '999px',
    transition: 'width 0.4s ease',
  },
  catalogGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  courseCard: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    minHeight: '260px',
  },
  courseHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  difficultyBadge: {
    fontSize: '0.7rem',
    fontWeight: '700',
    padding: '0.2rem 0.6rem',
    borderRadius: '999px',
    textTransform: 'uppercase',
  },
  segmentCount: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  cardCourseTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#fff',
    lineHeight: '1.4',
  },
  cardCourseDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
    flex: 1,
  },
  studyBtn: {
    marginTop: '0.5rem',
    width: '100%',
    fontSize: '0.9rem',
  },
  loaderContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '4rem',
  }
};
