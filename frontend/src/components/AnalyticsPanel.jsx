import React, { useState } from 'react';

export default function AnalyticsPanel({ analyticsData, onClose }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const { summary, recentSessionsForGraph, sessions } = analyticsData || {
    summary: { totalSessions: 0, totalDurationSeconds: 0, averageFocus: 0, emotionPercentages: { Focused: 0, Bored: 0, Confused: 0, Sleepy: 0 } },
    recentSessionsForGraph: [],
    sessions: []
  };

  // Convert duration
  const totalMins = Math.round((summary.totalDurationSeconds || 0) / 60);

  // Focus score SVG path coordinates calculation
  // Let's generate a beautiful glowing area curve from the points
  const points = recentSessionsForGraph && recentSessionsForGraph.length > 0
    ? recentSessionsForGraph
    : [
        { date: 'Session 1', focus: 85, durationMinutes: 10, courseName: 'Class A' },
        { date: 'Session 2', focus: 75, durationMinutes: 12, courseName: 'Class B' },
        { date: 'Session 3', focus: 92, durationMinutes: 15, courseName: 'Class C' }
      ];

  const chartWidth = 500;
  const chartHeight = 180;
  const paddingX = 40;
  const paddingY = 20;

  // Map values to coords
  const coords = points.map((p, idx) => {
    const x = paddingX + (idx / (points.length - 1 || 1)) * (chartWidth - paddingX * 2);
    // Invert Y axis for canvas mapping (100 is at top paddingY, 0 is at chartHeight - paddingY)
    const y = chartHeight - paddingY - (p.focus / 100) * (chartHeight - paddingY * 2);
    return { x, y, focus: p.focus, label: p.date, course: p.courseName, duration: p.durationMinutes };
  });

  // Generate cubic bezier smooth path string
  let linePath = '';
  let areaPath = '';
  if (coords.length > 0) {
    linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const current = coords[i];
      const next = coords[i + 1];
      const controlX1 = current.x + (next.x - current.x) / 2;
      const controlY1 = current.y;
      const controlX2 = current.x + (next.x - current.x) / 2;
      const controlY2 = next.y;
      linePath += ` C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${next.x} ${next.y}`;
    }
    
    // Closed shape for glowing area gradient
    areaPath = `${linePath} L ${coords[coords.length - 1].x} ${chartHeight - paddingY} L ${coords[0].x} ${chartHeight - paddingY} Z`;
  }

  // Emotion percentages for the donut chart
  const emotions = [
    { name: 'Focused', pct: summary.emotionPercentages.Focused || 0, color: 'var(--primary-color)' },
    { name: 'Confused', pct: summary.emotionPercentages.Confused || 0, color: 'var(--secondary-color)' },
    { name: 'Bored', pct: summary.emotionPercentages.Bored || 0, color: 'var(--warning-color)' },
    { name: 'Sleepy', pct: summary.emotionPercentages.Sleepy || 0, color: 'var(--danger-color)' }
  ];

  // Donut SVG arc helper calculation
  let accumulatedPercent = 0;
  const radius = 50;
  const strokeWidth = 14;
  const circ = 2 * Math.PI * radius; // 314.159

  return (
    <div style={styles.container}>
      {/* Stats Summary cards */}
      <div style={styles.metricsGrid}>
        <div className="glass-card" style={styles.metricCard}>
          <span style={styles.metricLabel}>Study Time</span>
          <span style={styles.metricVal}>{totalMins} <span style={styles.metricUnit}>Mins</span></span>
          <span style={styles.metricSub}>Across {summary.totalSessions} active sessions</span>
        </div>
        
        <div className="glass-card" style={styles.metricCard}>
          <span style={styles.metricLabel}>Mean Focus</span>
          <span style={{ ...styles.metricVal, color: 'var(--primary-color)' }}>{summary.averageFocus}%</span>
          <span style={styles.metricSub}>AI telemetry benchmark</span>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <span style={styles.metricLabel}>Productivity Score</span>
          <span style={{ ...styles.metricVal, color: 'var(--secondary-color)' }}>
            {Math.round(summary.averageFocus * (totalMins > 0 ? 1.1 : 0))}
          </span>
          <span style={styles.metricSub}>Focus hours * attention score</span>
        </div>
      </div>

      <div style={styles.chartsGrid}>
        {/* Line Chart: Focus history */}
        <div className="glass-card" style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Focus Score Timeline (Recent Sessions)</h3>
          
          <div style={styles.svgWrapper}>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.03)" />
              <line x1={paddingX} y1={chartHeight / 2} x2={chartWidth - paddingX} y2={chartHeight / 2} stroke="rgba(255,255,255,0.03)" />
              <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="rgba(255,255,255,0.06)" />

              {/* Y Axis Legend labels */}
              <text x={paddingX - 10} y={paddingY + 4} fill="var(--text-muted)" fontSize="9" textAnchor="end">100%</text>
              <text x={paddingX - 10} y={chartHeight / 2 + 4} fill="var(--text-muted)" fontSize="9" textAnchor="end">50%</text>
              <text x={paddingX - 10} y={chartHeight - paddingY + 4} fill="var(--text-muted)" fontSize="9" textAnchor="end">0%</text>

              {/* Area path */}
              {areaPath && <path d={areaPath} fill="url(#chartGlow)" />}

              {/* Line path */}
              {linePath && <path d={linePath} fill="none" stroke="var(--primary-color)" strokeWidth="3.5" strokeLinecap="round" />}

              {/* Data points */}
              {coords.map((coord, idx) => (
                <g key={idx} onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)}>
                  <circle 
                    cx={coord.x} 
                    cy={coord.y} 
                    r={hoveredIdx === idx ? 7 : 4} 
                    fill="var(--bg-primary)" 
                    stroke="var(--primary-color)" 
                    strokeWidth={hoveredIdx === idx ? 3.5 : 2.5}
                    style={{ transition: 'all 0.15s ease', cursor: 'pointer' }}
                  />
                  <text 
                    x={coord.x} 
                    y={chartHeight - 4} 
                    fill="var(--text-muted)" 
                    fontSize="9" 
                    textAnchor="middle"
                  >
                    {coord.label}
                  </text>
                </g>
              ))}

              {/* Tooltip Overlay */}
              {hoveredIdx !== null && coords[hoveredIdx] && (
                <g pointerEvents="none">
                  <rect 
                    x={Math.min(chartWidth - 140, Math.max(10, coords[hoveredIdx].x - 65))} 
                    y={coords[hoveredIdx].y - 48} 
                    width="130" 
                    height="38" 
                    rx="4" 
                    fill="var(--bg-secondary)" 
                    stroke="rgba(255,255,255,0.1)" 
                    strokeWidth="1" 
                  />
                  <text x={Math.min(chartWidth - 75, Math.max(75, coords[hoveredIdx].x))} y={coords[hoveredIdx].y - 36} fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">
                    {coords[hoveredIdx].course}
                  </text>
                  <text x={Math.min(chartWidth - 75, Math.max(75, coords[hoveredIdx].x))} y={coords[hoveredIdx].y - 24} fill="var(--secondary-color)" fontSize="9" fontWeight="600" textAnchor="middle">
                    Focus: {coords[hoveredIdx].focus}% | {coords[hoveredIdx].duration}m
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Donut Chart: Emotion percentages */}
        <div className="glass-card" style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Emotion Distribution Profile</h3>
          
          <div style={styles.donutContainer}>
            <svg width="120" height="120" viewBox="0 0 120 120" style={styles.donutSvg}>
              {/* Secondary circle track */}
              <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth={strokeWidth} />
              
              {/* Arc slices */}
              {emotions.map((emo, idx) => {
                if (emo.pct === 0) return null;
                const offset = circ - (accumulatedPercent / 100) * circ;
                const dash = (emo.pct / 100) * circ;
                accumulatedPercent += emo.pct;

                return (
                  <circle
                    key={idx}
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={emo.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${dash} ${circ - dash}`}
                    strokeDashoffset={offset}
                    transform="rotate(-90 60 60)"
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                  />
                );
              })}
            </svg>

            {/* Side Legend details */}
            <div style={styles.legendGrid}>
              {emotions.map((emo, idx) => (
                <div key={idx} style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, backgroundColor: emo.color }}></span>
                  <span style={styles.legendName}>{emo.name}</span>
                  <span style={styles.legendPct}>{emo.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Complete session history list */}
      <div className="glass-card" style={styles.historyCard}>
        <h3 style={styles.historyTitle}>Learning Log History</h3>
        {sessions.length === 0 ? (
          <p style={styles.noHistoryText}>No study sessions recorded yet. Start a lesson to log metrics!</p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>Date & Time</th>
                  <th style={styles.th}>Course Topic</th>
                  <th style={styles.th}>Duration</th>
                  <th style={styles.th}>Mean Attention</th>
                  <th style={styles.th}>Dominant Emotion</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((sess, idx) => {
                  const hasLogs = sess.logs && sess.logs.length > 0;
                  
                  // Calculate mock/real dominant emotion for log
                  const counts = { Focused: 0, Bored: 0, Confused: 0, Sleepy: 0 };
                  sess.logs.forEach(l => counts[l.detectedEmotion]++);
                  let dominant = 'Focused';
                  let max = 0;
                  Object.keys(counts).forEach(k => {
                    if (counts[k] > max) {
                      max = counts[k];
                      dominant = k;
                    }
                  });

                  return (
                    <tr key={idx} style={styles.tbodyRow}>
                      <td style={styles.td}>
                        {new Date(sess.startTime).toLocaleString(undefined, { 
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                        })}
                      </td>
                      <td style={{ ...styles.td, fontWeight: '600' }}>
                        {sess.courseId ? sess.courseId.title : 'Deleted Course'}
                      </td>
                      <td style={styles.td}>
                        {Math.round((sess.durationSeconds || 0) / 60)} mins
                      </td>
                      <td style={styles.td}>
                        <span style={{
                          color: sess.averageFocusScore > 75 ? 'var(--primary-color)' : 
                                 sess.averageFocusScore > 55 ? 'var(--secondary-color)' : 'var(--danger-color)',
                          fontWeight: '700'
                        }}>
                          {sess.averageFocusScore}%
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span className={`status-badge status-badge-${dominant.toLowerCase()}`}>
                          {dominant}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {onClose && (
        <button className="btn btn-secondary" onClick={onClose} style={styles.closeBtn}>
          Back to Dashboard
        </button>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  metricCard: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  metricLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: '0.05em',
  },
  metricVal: {
    fontSize: '2rem',
    fontWeight: '800',
    fontFamily: 'var(--font-display)',
    lineHeight: '1.2',
  },
  metricUnit: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  metricSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '0.25rem',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr',
    gap: '1.5rem',
  },
  chartCard: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  chartTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    paddingBottom: '0.75rem',
  },
  svgWrapper: {
    width: '100%',
    height: '180px',
  },
  donutContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1.5rem',
    padding: '0.5rem 0',
  },
  donutSvg: {
    flexShrink: 0,
    filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.15))',
  },
  legendGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.8rem',
  },
  legendDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  legendName: {
    color: 'var(--text-secondary)',
    flex: 1,
  },
  legendPct: {
    color: '#fff',
    fontWeight: '700',
  },
  historyCard: {
    padding: '1.5rem',
  },
  historyTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '1rem',
  },
  noHistoryText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    padding: '2rem',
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
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.01)',
    }
  },
  td: {
    padding: '0.9rem 1rem',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  closeBtn: {
    alignSelf: 'center',
    marginTop: '0.5rem',
    fontSize: '0.85rem',
    padding: '0.6rem 1.2rem',
  }
};
