import React, { useState, useEffect } from 'react';

export default function LeaderboardHub({ user, token, apiBaseUrl, analyticsData, onClose }) {
  const currentStreak = parseInt(localStorage.getItem('user_streak') || '3');
  const userFocusScore = analyticsData?.summary?.averageFocus || 85;
  const userHours = Math.round((analyticsData?.summary?.totalDurationSeconds || 1800) / 3600 * 10) / 10;

  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        const res = await fetch(`${apiBaseUrl}/api/auth/leaderboard`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRankings(data);
        } else {
          throw new Error('Failed to load rankings');
        }
      } catch (err) {
        console.warn('Backend leaderboard offline, using fallback catalog list.', err);
        // Fallback local list of classmate rankings
        const localRankings = [
          { rank: 1, name: 'Srinivasa Ramanujan', streak: 12, avgFocus: 97, hours: 24.5, title: 'Infinite Flow Sage' },
          { rank: 2, name: 'Aryabhata', streak: 9, avgFocus: 94, hours: 18.2, title: 'Alpha Flow Master' },
          { rank: 3, name: 'A. P. J. Abdul Kalam', streak: 8, avgFocus: 95, hours: 15.6, title: 'Attention Sentinel' },
          { rank: 4, name: user?.username || 'You', streak: currentStreak, avgFocus: userFocusScore, hours: userHours, title: 'Focus Apprentice', isUser: true },
          { rank: 5, name: 'C. V. Raman', streak: 4, avgFocus: 88, hours: 8.4, title: 'Deep Work Seeker' },
          { rank: 6, name: 'Shakuntala Devi', streak: 3, avgFocus: 91, hours: 7.2, title: 'Study Sprinter' },
        ];
        localRankings.sort((a, b) => b.hours - a.hours);
        localRankings.forEach((item, idx) => {
          item.rank = idx + 1;
        });
        setRankings(localRankings);
      } finally {
        setLoading(false);
      }
    }

    loadLeaderboard();
  }, [apiBaseUrl, token, user, currentStreak, userFocusScore, userHours]);

  // Achievement Badges
  const badges = [
    { id: 'first', name: 'Focus Debut', desc: 'Successfully completed 1 study session.', icon: '🎯', unlocked: userHours > 0 },
    { id: 'streak', name: 'Consistency Catalyst', desc: 'Maintained a 3-day study streak.', icon: '🔥', unlocked: currentStreak >= 3 },
    { id: 'zen', name: 'Zen Master', desc: 'Achieved an average focus rating > 90% in a session.', icon: '🧘', unlocked: userFocusScore >= 90 },
    { id: 'marathon', name: 'Attention Marathon', desc: 'Completed over 5 hours of cumulative study.', icon: '🏆', unlocked: userHours >= 5 },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Leaderboard & Gamification Hub</h2>
          <p style={styles.subtitle}>Track your study streaks, earn badges, and compete with focus benchmarks.</p>
        </div>
        {onClose && (
          <button style={styles.closeBtn} className="btn btn-secondary" onClick={onClose}>
            Back to Dashboard
          </button>
        )}
      </div>

      <div style={styles.layout}>
        {/* Leaderboard Table Card */}
        <div className="glass-card" style={styles.leaderboardCard}>
          <h3 style={styles.cardTitle}>Global Focus Rankings</h3>
          
          {loading ? (
            <div style={styles.loadingBox}><span className="spinner"></span></div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.theadRow}>
                    <th style={styles.th}>Rank</th>
                    <th style={styles.th}>Student</th>
                    <th style={styles.th}>Streak</th>
                    <th style={styles.th}>Mean Attention</th>
                    <th style={styles.th}>Study Hours</th>
                    <th style={styles.th}>Ranks Class</th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((student, idx) => (
                    <tr 
                      key={idx} 
                      style={{
                        ...styles.tbodyRow,
                        backgroundColor: student.isUser ? 'rgba(168, 85, 247, 0.08)' : 'transparent',
                        borderLeft: student.isUser ? '3px solid var(--primary-color)' : 'none'
                      }}
                    >
                      <td style={{ ...styles.td, fontWeight: '800' }}>
                        {student.rank === 1 ? '🥇 1' : student.rank === 2 ? '🥈 2' : student.rank === 3 ? '🥉 3' : student.rank}
                      </td>
                      <td style={{ ...styles.td, fontWeight: student.isUser ? '700' : '500', color: student.isUser ? '#fff' : 'var(--text-secondary)' }}>
                        {student.name} {student.isUser && ' (You)'}
                      </td>
                      <td style={styles.td}>🔥 {student.streak} days</td>
                      <td style={{ ...styles.td, color: student.avgFocus > 90 ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: '700' }}>
                        {student.avgFocus}%
                      </td>
                      <td style={styles.td}>{student.hours} hrs</td>
                      <td style={styles.td}>
                        <span className="status-badge status-badge-focused" style={styles.badgeLabel}>
                          {student.title}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Badges and Streaks Sidebar */}
        <div style={styles.sidebar}>
          {/* Streaks Widget */}
          <div className="glass-card" style={styles.streakCard}>
            <span style={styles.streakLabel}>CURRENT STUDY STREAK</span>
            <div style={styles.streakNumberBox}>
              <span style={styles.streakFire}>🔥</span>
              <span style={styles.streakCount}>{currentStreak} <span style={styles.streakDays}>Days</span></span>
            </div>
            <p style={styles.streakSub}>Keep studying daily. Lapses of 24 hours resets the flame!</p>
          </div>

          {/* Achievements Card */}
          <div className="glass-card" style={styles.achievementsCard}>
            <h3 style={styles.cardTitle}>Mind Milestones</h3>
            <div style={styles.badgesList}>
              {badges.map((badge, idx) => (
                <div 
                  key={idx} 
                  style={{
                    ...styles.badgeItem,
                    opacity: badge.unlocked ? 1 : 0.45,
                    border: badge.unlocked ? '1px solid rgba(168, 85, 247, 0.15)' : '1px solid rgba(255,255,255,0.03)',
                    backgroundColor: badge.unlocked ? 'rgba(168, 85, 247, 0.02)' : 'transparent',
                  }}
                >
                  <span style={styles.badgeIcon}>{badge.icon}</span>
                  <div>
                    <h4 style={styles.badgeName}>{badge.name}</h4>
                    <p style={styles.badgeDesc}>{badge.desc}</p>
                    <span style={{
                      ...styles.badgeStatus,
                      color: badge.unlocked ? 'var(--primary-color)' : 'var(--text-muted)'
                    }}>
                      {badge.unlocked ? '✔ Achievement Unlocked' : '🔒 Locked'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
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
  closeBtn: {
    fontSize: '0.85rem',
    padding: '0.5rem 1rem',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1.6fr 1fr',
    gap: '1.5rem',
  },
  leaderboardCard: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    minHeight: '300px',
  },
  loadingBox: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    minHeight: '200px',
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    paddingBottom: '0.75rem',
  },
  tableWrapper: {
    overflowX: 'auto',
    width: '100%',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  theadRow: {
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  th: {
    padding: '0.75rem 1rem',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  tbodyRow: {
    borderBottom: '1px solid rgba(255,255,255,0.02)',
    transition: 'var(--transition-fast)',
  },
  td: {
    padding: '0.9rem 1rem',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  badgeLabel: {
    fontSize: '0.65rem',
    padding: '0.15rem 0.5rem',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  streakCard: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  streakLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    fontWeight: '700',
    letterSpacing: '0.05em',
  },
  streakNumberBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  streakFire: {
    fontSize: '2rem',
    filter: 'drop-shadow(0 0 8px orange)',
  },
  streakCount: {
    fontFamily: 'var(--font-display)',
    fontSize: '2.2rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2',
  },
  streakDays: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  streakSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  },
  achievementsCard: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  badgesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  badgeItem: {
    padding: '1rem',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'flex-start',
    transition: 'var(--transition-fast)',
  },
  badgeIcon: {
    fontSize: '1.75rem',
    lineHeight: '1',
  },
  badgeName: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '0.15rem',
  },
  badgeDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
    marginBottom: '0.35rem',
  },
  badgeStatus: {
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase',
  }
};
